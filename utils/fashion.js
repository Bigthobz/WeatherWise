
function getFashionRecommendations(weather) {
    const current = weather.current;
    const daily = weather.daily;

    // Current weather conditions
    const temperature = current.temperature_2m ?? 25;
    const feelsLike = current.apparent_temperature ?? temperature;
    const humidity = current.relative_humidity_2m ?? 50;
    const windSpeed = current.wind_speed_10m ?? 0;
    const weatherCode = current.weather_code;

    // Selected day's forecast
    const rainChance = daily.precipitation_probability_max?.[0] ?? 0;
    const uvIndex = daily.uv_index_max?.[0] ?? 0;

    const rainyCodes = [
        51, 53, 55, 56, 57,
        61, 63, 65, 66, 67,
        80, 81, 82, 95, 96, 99
    ];

    const snowyCodes = [71, 73, 75, 77, 85, 86];
    const stormyCodes = [95, 96, 99];

    const isRainy = rainyCodes.includes(weatherCode);
    const isSnowy = snowyCodes.includes(weatherCode);
    const isStormy = stormyCodes.includes(weatherCode);

    const rainExpected = isRainy || rainChance >= 40;
    const humid = humidity >= 75;
    const feelsHot = feelsLike >= 32;

    let maleOutfit;
    let femaleOutfit;
    let reason;

    // 1. Stormy conditions
    if (isStormy) {
        maleOutfit =
            "A lightweight shirt, comfortable trousers " +
            "and practical closed shoes.";

        femaleOutfit =
            "A lightweight top, comfortable trousers " +
            "and practical closed shoes.";

        reason =
            "Thunderstorms are indicated. Prioritise practical clothing " +
            "and stay somewhere sheltered during storms.";

    // 2. Snow or very cold conditions
    } else if (isSnowy || feelsLike < 10) {
        maleOutfit =
            "A warm sweater, insulated jacket, " +
            "long trousers and closed boots.";

        femaleOutfit =
            "A warm sweater, winter coat, " +
            "comfortable trousers and closed boots.";

        reason =
            "Cold conditions are expected. Warm layers will help retain heat.";

    // 3. Rainy conditions
    } else if (rainExpected) {
        maleOutfit =
            "A breathable shirt, comfortable trousers " +
            "and water-resistant shoes. Carry an umbrella.";

        femaleOutfit =
            "A breathable top, comfortable trousers " +
            "and water-resistant shoes. Carry an umbrella.";

        reason =
            "Rain is indicated in the forecast. Choose practical footwear " +
            "and clothing that is comfortable in wet conditions.";

    // 4. Hot conditions
    } else if (feelsHot || temperature >= 30) {
        maleOutfit =
            "A lightweight breathable shirt, linen or cotton trousers " +
            "and comfortable sandals.";

        femaleOutfit =
            "A loose-fitting breathable dress or lightweight top " +
            "with a skirt and comfortable sandals.";

        reason = humid
            ? "The combination of heat and humidity may make conditions feel uncomfortable. " +
              "Choose loose-fitting, breathable fabrics."
            : "It's hot. Lightweight clothing will help you stay comfortable.";

    // 5. Warm conditions
    } else if (feelsLike >= 24) {
        maleOutfit =
            "A casual polo shirt, lightweight chinos " +
            "and comfortable sneakers.";

        femaleOutfit =
            "A casual lightweight dress " +
            "with comfortable flats or sandals.";

        reason =
            "Warm conditions are expected. A relaxed, lightweight outfit is suitable.";

    // 6. Mild conditions
    } else if (feelsLike >= 18) {
        maleOutfit =
            "A casual long-sleeved shirt, chinos " +
            "and comfortable sneakers.";

        femaleOutfit =
            "A stylish blouse, comfortable trousers " +
            "and flat shoes.";

        reason =
            "The temperature is mild. Comfortable everyday clothing should work well.";

    // 7. Cool conditions
    } else {
        maleOutfit =
            "A sweater, comfortable trousers " +
            "and closed shoes.";

        femaleOutfit =
            "A warm top, comfortable trousers " +
            "and a light jacket.";

        reason =
            "Cool conditions are expected. A light extra layer should help.";
    }

    // Contextual weather tips
    const tips = [];

    if (feelsLike >= 35) {
        tips.push(
            "It may feel very hot. Stay hydrated and reduce strenuous outdoor activity during the hottest hours."
        );
    } else if (feelsLike >= 32) {
        tips.push(
            "It may feel hotter than the actual temperature. Drink water regularly."
        );
    }

    if (humid && feelsLike >= 28) {
        tips.push(
            "High humidity can make it harder for sweat to evaporate. Choose breathable clothing."
        );
    }

    if (rainChance >= 60 && !isRainy) {
        tips.push(
            "There is a high chance of rain today. Carry an umbrella."
        );
    } else if (rainChance >= 30 && !isRainy) {
        tips.push(
            "Some rain is possible. Check conditions before heading out."
        );
    }

    if (windSpeed >= 30) {
        tips.push(
            "Strong winds are expected. Take care around exposed areas."
        );
    }

    if (uvIndex >= 8) {
        tips.push(
            "Very high UV levels are forecast. Seek shade and use sun protection."
        );
    } else if (uvIndex >= 6) {
        tips.push(
            "UV levels are high. Consider sunscreen and shade when outdoors."
        );
    }

    if (isStormy) {
        tips.push(
            "Avoid exposed outdoor areas during thunderstorms."
        );
    }

    return {
        temperature,
        feelsLike,
        humidity,
        windSpeed,
        rainChance,
        uvIndex,
        maleOutfit,
        femaleOutfit,
        reason,
        tips
    };
}

export default getFashionRecommendations;
