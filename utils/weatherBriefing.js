
function getWeatherBriefing(weather) {
    const daily = weather.daily || {};
    const hourly = weather.hourly || {};

    const maxTemp = daily.temperature_2m_max?.[0] ?? 0;
    const minTemp = daily.temperature_2m_min?.[0] ?? 0;

    const maxFeelsLike =
        daily.apparent_temperature_max?.[0] ?? maxTemp;

    const minFeelsLike =
        daily.apparent_temperature_min?.[0] ?? minTemp;

    const rainChance =
        daily.precipitation_probability_max?.[0] ?? 0;

    const expectedRainfall =
        daily.precipitation_sum?.[0] ?? 0;

    const uvIndex =
        daily.uv_index_max?.[0] ?? 0;

    const windSpeed =
        daily.wind_speed_10m_max?.[0] ?? 0;

    const weatherCode =
        daily.weather_code?.[0] ?? 0;

    // Calculate average humidity across available forecast hours.
    const humidityValues = hourly.relative_humidity_2m ?? [];

    const averageHumidity = humidityValues.length
        ? Math.round(
            humidityValues.reduce(
                (sum, value) => sum + value,
                0
            ) / humidityValues.length
        )
        : null;

    // Identify the hottest available forecast hour using feels-like temperature.
    const feelsLikeValues =
        hourly.apparent_temperature ?? [];

    const timeValues = hourly.time ?? [];

    let hottestPeriod = null;

    if (feelsLikeValues.length && timeValues.length) {
        const hottestIndex = feelsLikeValues.indexOf(
            Math.max(...feelsLikeValues)
        );

        const time = timeValues[hottestIndex];

        if (time) {
            const timePart = time.split("T")[1];

            if (timePart) {
                const hour = Number(timePart.slice(0, 2));

                const period = hour >= 12 ? "PM" : "AM";
                const formattedHour = hour % 12 || 12;

                hottestPeriod =
                    `${formattedHour}:00 ${period}`;
            }
        }
    }

    const isStormy = [95, 96, 99].includes(weatherCode);

    const isRainy = [
        51, 53, 55, 56, 57,
        61, 63, 65, 66, 67,
        80, 81, 82
    ].includes(weatherCode);

    // 1. Weather summary.
    let summary;

    if (isStormy) {
        summary =
            "Thunderstorms are expected. Conditions may change quickly, so take care when planning outdoor activities.";

    } else if (isRainy || rainChance >= 60) {
        summary =
            "Rain is expected during the day. Keep changing conditions in mind when planning your activities.";

    } else if (maxFeelsLike >= 35) {
        summary =
            `Hot conditions are expected, with temperatures reaching ${Math.round(maxTemp)}°C and feeling as high as ${Math.round(maxFeelsLike)}°C.`;

    } else if (maxTemp >= 30) {
        summary =
            `Warm conditions are expected, with temperatures reaching ${Math.round(maxTemp)}°C.`;

    } else if (minTemp <= 18) {
        summary =
            "Mild conditions are expected, with cooler temperatures early and later in the day.";

    } else {
        summary =
            `Generally mild conditions are expected, with temperatures ranging from ${Math.round(minTemp)}°C to ${Math.round(maxTemp)}°C.`;
    }

    // 2. What this means: explain the weather factors.
    const insights = [];

    if (maxFeelsLike >= 35) {
        insights.push(
            "The feels-like temperature is very high. Your body may find it harder to lose heat, especially during physical activity."
        );

    } else if (maxFeelsLike >= 30) {
        insights.push(
            "It may feel warmer than the actual air temperature, particularly during the hottest part of the day."
        );
    }

    if (averageHumidity !== null && averageHumidity >= 80) {
        insights.push(
            "Humidity is high, which can make sweating less effective at cooling your body."
        );

    } else if (averageHumidity !== null && averageHumidity >= 65) {
        insights.push(
            "Moderately high humidity may add to the feeling of warmth."
        );
    }

    if (rainChance >= 60 || isRainy) {
        insights.push(
            `There is a significant chance of rain, with approximately ${Number(expectedRainfall).toFixed(1)} mm forecast.`
        );

    } else if (rainChance >= 30) {
        insights.push(
            "There is some possibility of rain, although rainfall is not certain."
        );
    }

    if (uvIndex >= 8) {
        insights.push(
            "UV levels are very high, increasing the risk of sun damage during prolonged exposure."
        );

    } else if (uvIndex >= 6) {
        insights.push(
            "UV levels are high, so prolonged exposure to direct sunlight is best limited."
        );
    }

    if (windSpeed >= 30) {
        insights.push(
            "Strong winds are possible and may affect comfort and outdoor activities."
        );
    }

    // 3. Practical recommendations.
    const recommendations = [];

    if (isStormy) {
        recommendations.push(
            "Avoid exposed outdoor areas during thunderstorms and seek shelter."
        );
    }

    if (maxFeelsLike >= 35) {
        recommendations.push(
            "Stay hydrated and limit strenuous outdoor activity during periods of intense heat."
        );

    } else if (maxFeelsLike >= 30) {
        recommendations.push(
            "Drink water regularly and take breaks if spending extended periods outdoors."
        );
    }

    if (uvIndex >= 6) {
        recommendations.push(
            "Use sunscreen, seek shade and consider sun protection when outdoors."
        );
    }

    if (rainChance >= 30 || isRainy) {
        recommendations.push(
            "Check the forecast before heading out and carry an umbrella if necessary."
        );
    }

    if (windSpeed >= 30) {
        recommendations.push(
            "Be cautious around exposed areas and unsecured outdoor objects."
        );
    }

    if (!recommendations.length) {
        recommendations.push(
            "Conditions look relatively comfortable. Continue to check the forecast if you will be outdoors for extended periods."
        );
    }

    return {
        maxTemp,
        minTemp,
        maxFeelsLike,
        minFeelsLike,
        averageHumidity,
        rainChance,
        expectedRainfall,
        windSpeed,
        uvIndex,
        hottestPeriod,
        summary,
        insights,
        recommendations
    };
}

export default getWeatherBriefing;
