
function getWeatherBriefing(weather) {
    const daily = weather.daily;
    const hourly = weather.hourly;

    // Selected day's forecast
    const maxTemp = daily.temperature_2m_max?.[0] ?? 0;
    const minTemp = daily.temperature_2m_min?.[0] ?? 0;

    const maxFeelsLike =
        daily.apparent_temperature_max?.[0] ?? maxTemp;

    const minFeelsLike =
        daily.apparent_temperature_min?.[0] ?? minTemp;

    const rainChance =
        daily.precipitation_probability_max?.[0] ?? 0;

    const uvIndex = daily.uv_index_max?.[0] ?? 0;

    const windSpeed =
        daily.wind_speed_10m_max?.[0] ?? 0;

    const weatherCode = daily.weather_code?.[0] ?? 0;

    // Use the selected day's hourly humidity forecast
    const humidityValues = hourly.relative_humidity_2m ?? [];

    const averageHumidity = humidityValues.length
        ? Math.round(
            humidityValues.reduce((sum, value) => sum + value, 0) /
            humidityValues.length
        )
        : null;

    // Rainfall forecast
    const expectedRainfall =
    daily.precipitation_sum?.[0] ?? 0;

    const isStormy = [95, 96, 99].includes(weatherCode);

    const isRainy = [
        51, 53, 55, 56, 57,
        61, 63, 65, 66, 67,
        80, 81, 82
    ].includes(weatherCode);

    const tips = [];

    // Temperature advice
    if (maxFeelsLike >= 35) {
        tips.push(
            "It may feel very hot. Stay hydrated and limit strenuous outdoor activity during the hottest hours."
        );
    } else if (maxFeelsLike >= 30) {
        tips.push(
            "Warm conditions are expected. Lightweight clothing and regular hydration will help you stay comfortable."
        );
    } else if (minFeelsLike <= 12) {
        tips.push(
            "Temperatures may feel cool, especially during the early morning or night. Consider an extra layer."
        );
    }

    // Humidity advice
    if (averageHumidity !== null && averageHumidity >= 80) {
        tips.push(
            "Humidity is expected to be high. Breathable clothing may help you stay comfortable."
        );
    }

    // Rain advice
    if (rainChance >= 60 || isRainy) {
        tips.push(
            "Rain is indicated in the forecast. Carry an umbrella and consider water-resistant footwear."
        );
    } else if (rainChance >= 30) {
        tips.push(
            "There is a possibility of rain. Check conditions before heading out."
        );
    }

    // Wind advice
    if (windSpeed >= 30) {
        tips.push(
            "Wind speeds may be strong. Take care in exposed outdoor areas."
        );
    }

    // UV advice
    if (uvIndex >= 8) {
        tips.push(
            "Very high UV levels are forecast. Seek shade and use sun protection."
        );
    } else if (uvIndex >= 6) {
        tips.push(
            "UV levels are high. Consider sunscreen and shade when outdoors."
        );
    }

    // Thunderstorm advice
    if (isStormy) {
        tips.unshift(
            "Thunderstorms are forecast. Avoid exposed outdoor areas during storms."
        );
    }

    // Main briefing
    let summary;

    if (isStormy) {
        summary =
            "Thunderstorm conditions are forecast. Plan outdoor activities carefully and seek shelter during storms.";
    } else if (isRainy || rainChance >= 60) {
        summary =
            `Rain is expected, with a ${rainChance}% maximum probability. Plan for potentially wet conditions.`;
    } else if (maxFeelsLike >= 35) {
        summary =
            `Hot conditions are expected, with temperatures reaching ${maxTemp}°C and feeling as high as ${maxFeelsLike}°C.`;
    } else if (maxTemp >= 30) {
        summary =
            `Warm conditions are expected, with temperatures ranging from ${minTemp}°C to ${maxTemp}°C.`;
    } else {
        summary =
            `Temperatures are expected to range from ${minTemp}°C to ${maxTemp}°C.`;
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
        summary,
        tips
    };
}

export default getWeatherBriefing;
