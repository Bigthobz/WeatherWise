function getActivitySuggestions(weather) {
    const current = weather.current;
    const daily = weather.daily;
    const hourly = weather.hourly || {};

    const isToday = weather.isToday;
    const temperature = current.apparent_temperature ?? 28;
    const humidity = current.relative_humidity_2m ?? 50;
    const uvIndex = daily.uv_index_max?.[0] ?? 0;
    const rainChance =
        daily.precipitation_probability_max?.[0] ?? 0;
    const windSpeed = current.wind_speed_10m ?? 0;
    const weatherCode = current.weather_code ?? 0;

    const stormCodes = [95, 96, 99];

    const rainyCodes = [
        51, 53, 55, 61, 63, 65,
        80, 81, 82
    ];

    const isStormy = stormCodes.includes(weatherCode);
    const isRaining = rainyCodes.includes(weatherCode);

    // Activities that are suitable for different conditions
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

    // Convert forecast time into a readable time
    function formatTime(time) {
        if (!time) return "";

        const date = new Date(time);

        return date.toLocaleTimeString("en", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        });
    }

    // Check whether an hourly forecast is suitable for outdoor activities
    function assessHour(index) {
        const temp = hourly.apparent_temperature?.[index] ?? 28;
        const hourHumidity =
            hourly.relative_humidity_2m?.[index] ?? humidity;
        const hourUv = hourly.uv_index?.[index] ?? uvIndex;
        const hourWind =
            hourly.wind_speed_10m?.[index] ?? windSpeed;
        const hourCode = hourly.weather_code?.[index] ?? 0;

        const storm = stormCodes.includes(hourCode);
        const rain = rainyCodes.includes(hourCode);

        const safeForOutdoors =
            !storm &&
            !rain &&
            hourWind < 35;

        let comfortScore = 100;

        if (storm) comfortScore -= 100;
        if (rain) comfortScore -= 60;
        if (hourWind >= 35) comfortScore -= 50;
        if (hourWind >= 25) comfortScore -= 20;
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
            safeForOutdoors,
            comfortScore
        };
    }

    // Find the most comfortable forecast hour
    const hourlyTimes = hourly.time || [];

    const assessedHours = hourlyTimes.map((time, index) => ({
        time,
        index,
        ...assessHour(index)
    }));

    const suitableHours = assessedHours
        .filter(hour => hour.safeForOutdoors)
        .sort((a, b) => b.comfortScore - a.comfortScore);

    const bestHour = suitableHours[0];

    // Today's current conditions determine what is suitable right now.
    // For future dates, use the first available forecast hour.
    const startingConditions = isToday
        ? {
            temp: temperature,
            humidity,
            uv: uvIndex,
            wind: windSpeed,
            storm: isStormy,
            rain: isRaining,
            safeForOutdoors:
                !isStormy && !isRaining && windSpeed < 35
        }
        : assessedHours[0] || {
            temp: temperature,
            humidity,
            uv: uvIndex,
            wind: windSpeed,
            storm: isStormy,
            rain: isRaining,
            safeForOutdoors:
                !isStormy && !isRaining && windSpeed < 35
        };

    let message = "";
    let goodToGo = [];
    let betterLater = [];
    let bestTime = "";

    // Decide which activities fit the temperature
    function getActivitiesForTemperature(temp) {
        if (temp >= 32) {
            return outdoorActivities.hot;
        }

        if (temp >= 27) {
            return outdoorActivities.warm;
        }

        return outdoorActivities.comfortable;
    }

    // Current or selected forecast conditions are unsuitable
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

        // Check whether later hours become suitable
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

        // Recommend a later time if it is noticeably more comfortable
        if (
            bestHour &&
            bestHour.comfortScore >= 70 &&
            bestHour.comfortScore >=
                (assessHour(0).comfortScore + 15)
        ) {
            const bestHourIsLater =
                bestHour.time > (hourlyTimes[0] || "");

            if (bestHourIsLater) {
                betterLater = getActivitiesForTemperature(
                    bestHour.temp
                );

                bestTime =
                    `You may enjoy outdoor activities more around ${formatTime(bestHour.time)}.`;
            }
        }

        if (!bestTime && bestHour) {
            bestTime =
                `Outdoor conditions look suitable around ${formatTime(bestHour.time)}.`;
        }

        if (!bestTime) {
            bestTime =
                "Choose the cooler parts of the day for longer outdoor activities.";
        }
    }

    // Weather tips: rain probability is only a precaution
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

    // Keep the outdoor property for compatibility with the old dashboard.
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