
function getActivitySuggestions(weather) {
    const current = weather.current || {};
    const daily = weather.daily || {};
    const hourly = weather.hourly || {};

    const isToday = weather.isToday === true;

    const temperature = current.apparent_temperature ?? 28;
    const humidity = current.relative_humidity_2m ?? 50;
    const uvIndex = daily.uv_index_max?.[0] ?? 0;
    const rainChance = daily.precipitation_probability_max?.[0] ?? 0;
    const windSpeed = current.wind_speed_10m ?? 0;
    const weatherCode = current.weather_code ?? daily.weather_code?.[0] ?? 0;

    const stormCodes = [95, 96, 99];

    const rainyCodes = [
        51, 53, 55, 56, 57,
        61, 63, 65, 66, 67,
        80, 81, 82
    ];

    const isStormy = stormCodes.includes(weatherCode);
    const isRaining = rainyCodes.includes(weatherCode);

    // Activities suitable for different temperature conditions.
    const outdoorActivities = {
        hot: [
            "Enjoy a relaxed beach or resort visit",
            "Go swimming at a safe swimming facility",
            "Enjoy an evening outdoor meal",
            "Take a relaxed walk in a shaded area"
        ],

        warm: [
            "Visit a beach or resort",
            "Go swimming",
            "Explore a local attraction",
            "Enjoy outdoor dining",
            "Take an evening walk"
        ],

        comfortable: [
            "Visit a beach or resort",
            "Go swimming",
            "Explore local attractions",
            "Enjoy a picnic",
            "Play football or other outdoor sports",
            "Take a walk around the city"
        ]
    };

    const indoor = [
        "Watch a movie at the cinema",
        "Visit a shopping mall",
        "Enjoy a café or restaurant outing",
        "Play indoor games",
        "Visit an indoor entertainment centre"
    ];

    // Format forecast time without relying on the server's timezone.
    function formatTime(time) {
        if (!time) return "";

        const timePart = time.split("T")[1];

        if (!timePart) return "";

        const [hourString, minute] = timePart.split(":");
        const hour = Number(hourString);

        if (Number.isNaN(hour)) return "";

        const period = hour >= 12 ? "PM" : "AM";
        const formattedHour = hour % 12 || 12;

        return `${formattedHour}:${minute} ${period}`;
    }

    // Calculate comfort and outdoor suitability.
    function assessConditions(
        temp,
        hourHumidity,
        hourUv,
        hourWind,
        storm,
        rain
    ) {
        let comfortScore = 100;

        if (storm) comfortScore -= 100;
        if (rain) comfortScore -= 60;

        if (hourWind >= 35) comfortScore -= 50;
        else if (hourWind >= 25) comfortScore -= 20;

        if (temp >= 35) comfortScore -= 35;
        else if (temp >= 32) comfortScore -= 20;
        else if (temp >= 30) comfortScore -= 10;

        if (hourHumidity >= 85) comfortScore -= 20;
        else if (hourHumidity >= 75) comfortScore -= 10;

        if (hourUv >= 8) comfortScore -= 20;
        else if (hourUv >= 6) comfortScore -= 10;

        return {
            temp,
            humidity: hourHumidity,
            uv: hourUv,
            wind: hourWind,
            storm,
            rain,
            safeForOutdoors:
                !storm && !rain && hourWind < 35,
            comfortScore
        };
    }

    // Assess an individual hourly forecast.
    function assessHour(index) {
        const temp =
            hourly.apparent_temperature?.[index] ?? 28;

        const hourHumidity =
            hourly.relative_humidity_2m?.[index] ?? humidity;

        const hourUv =
            hourly.uv_index?.[index] ?? uvIndex;

        const hourWind =
            hourly.wind_speed_10m?.[index] ?? windSpeed;

        const hourCode =
            hourly.weather_code?.[index] ?? 0;

        const storm = stormCodes.includes(hourCode);
        const rain = rainyCodes.includes(hourCode);

        return assessConditions(
            temp,
            hourHumidity,
            hourUv,
            hourWind,
            storm,
            rain
        );
    }

    // Assess the actual current conditions.
    const currentConditions = assessConditions(
        temperature,
        humidity,
        uvIndex,
        windSpeed,
        isStormy,
        isRaining
    );

    // Assess all available forecast hours.
    const hourlyTimes = hourly.time || [];

    const assessedHours = hourlyTimes.map((time, index) => ({
        time,
        index,
        ...assessHour(index)
    }));

    // Find the most comfortable hours suitable for outdoor activities.
    const suitableHours = assessedHours
        .filter(hour => hour.safeForOutdoors)
        .sort((a, b) => b.comfortScore - a.comfortScore);

    const bestHour = suitableHours[0];

    // Today's actual conditions determine suitability now.
    // For future dates, use the first available forecast hour.
    const startingConditions = isToday
        ? currentConditions
        : assessedHours[0] || currentConditions;

    const startingComfortScore =
        startingConditions.comfortScore;

    // Select activities based on temperature.
    function getActivitiesForTemperature(temp) {
        if (temp >= 32) {
            return outdoorActivities.hot;
        }

        if (temp >= 27) {
            return outdoorActivities.warm;
        }

        return outdoorActivities.comfortable;
    }

    let message = "";
    let goodToGo = [];
    let betterLater = [];
    let bestTime = "";

    // Determine whether outdoor activities are suitable now.
    if (!startingConditions.safeForOutdoors) {

        if (startingConditions.storm) {
            message =
                "Thunderstorms are indicated. Avoid outdoor activities while storms are occurring.";

        } else if (startingConditions.rain) {
            message =
                "Rainy conditions are indicated. Consider indoor activities until the rain clears.";

        } else {
            message =
                "Outdoor conditions may be uncomfortable. Consider indoor activities or wait for calmer weather.";
        }

        // Check whether conditions improve later.
        if (bestHour) {
            betterLater = getActivitiesForTemperature(bestHour.temp);

            bestTime =
                `Conditions look more suitable around ${formatTime(bestHour.time)}.`;

        } else {
            bestTime =
                "No clearly suitable outdoor period was found in the available hourly forecast.";
        }

    } else {

        message =
            "Outdoor activities are possible. Choose something enjoyable and remember to stay comfortable.";

        goodToGo = getActivitiesForTemperature(
            startingConditions.temp
        );

        // Only recommend a later time when conditions are
        // meaningfully better than the starting conditions.
        const referenceTime = isToday
            ? (current.time || hourlyTimes[0] || "")
            : (hourlyTimes[0] || "");

        if (
            bestHour &&
            bestHour.time > referenceTime &&
            bestHour.comfortScore >= 70 &&
            bestHour.comfortScore >= startingComfortScore + 15
        ) {
            betterLater = getActivitiesForTemperature(
                bestHour.temp
            );

            bestTime =
                `You may enjoy outdoor activities more around ${formatTime(bestHour.time)}.`;
        }
    }

    // Weather precautions.
    // Rain probability alone does not automatically prevent outdoor activities.
    const tips = [];

    if (rainChance >= 40) {
        tips.push(
            "Rain is possible today. Take your umbrella along."
        );
    }

    if (uvIndex >= 6) {
        tips.push(
            "UV levels may be high. Use sunscreen and protect yourself from strong sunlight."
        );
    }

    if (windSpeed >= 25) {
        tips.push(
            "Strong winds are possible. Take care during outdoor activities."
        );
    }

    if (isStormy) {
        tips.push(
            "Avoid exposed outdoor areas during thunderstorms."
        );
    }

    // Keep the outdoor property for compatibility with the dashboard.
    const outdoor = [
        ...goodToGo,
        ...betterLater
    ];

    return {
        message,
        goodToGo,
        betterLater,
        outdoor,
        indoor,
        bestTime,
        tips
    };
}

export default getActivitySuggestions;
