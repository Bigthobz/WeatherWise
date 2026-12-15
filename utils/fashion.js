
function getFashionRecommendations(weather) {
    const current = weather.current;
    const daily = weather.daily;

    // Weather values for the selected date
    const temperature = current.apparent_temperature;
    const humidity = current.relative_humidity_2m ?? 50;
    const windSpeed = current.wind_speed_10m ?? 0;

    const rainChance =
        daily.precipitation_probability_max[0] ?? 0;

    const uvIndex = daily.uv_index_max[0] ?? 0;
    const weatherCode = current.weather_code;

    const rainyCodes = [
        51, 53, 55, 61, 63, 65,
        80, 81, 82, 95, 96, 99
    ];

    const snowyCodes = [71, 73, 75, 77, 85, 86];

    const isRainy = rainyCodes.includes(weatherCode);
    const isSnowy = snowyCodes.includes(weatherCode);
    const isStormy = [95, 96, 99].includes(weatherCode);

    let maleOutfit;
    let femaleOutfit;
    let reason;

    // Cold or snowy weather
    if (isSnowy || temperature < 10) {
        maleOutfit =
            "A warm sweater, insulated jacket, " +
            "long trousers and closed winter boots.";

        femaleOutfit =
            "A warm sweater, winter coat, " +
            "comfortable trousers and closed boots.";

        reason =
            "It's cold. Warm layers will help keep you comfortable.";

    // Hot and humid weather
    } else if (
        temperature >= 30 ||
        (temperature >= 27 && humidity >= 80)
    ) {
        maleOutfit =
            "A breathable short-sleeved cotton shirt, " +
            "lightweight trousers and comfortable sandals.";

        femaleOutfit =
            "A loose-fitting breathable dress " +
            "with comfortable sandals.";

        reason =
            "It's hot or humid. Lightweight, breathable clothing is the best choice.";

    // Rainy weather
    } else if (isRainy) {
        maleOutfit =
            "A lightweight shirt, comfortable trousers " +
            "and water-resistant shoes. Carry a light rain jacket if needed.";

        femaleOutfit =
            "A breathable top, comfortable trousers " +
            "and water-resistant shoes. Carry a light rain jacket if needed.";

        reason =
            "Rain is indicated in the forecast. Choose practical clothing and footwear.";

    // Warm weather
    } else if (temperature >= 24) {
        maleOutfit =
            "A casual polo shirt, lightweight chinos " +
            "and comfortable sneakers.";

        femaleOutfit =
            "A casual lightweight dress " +
            "with comfortable flats or sandals.";

        reason =
            "The weather is warm. A relaxed, comfortable outfit is ideal.";

    // Mild weather
    } else if (temperature >= 18) {
        maleOutfit =
            "A casual long-sleeved shirt, chinos " +
            "and comfortable sneakers.";

        femaleOutfit =
            "A stylish blouse, comfortable trousers " +
            "and flat shoes.";

        reason =
            "The temperature is mild. Light everyday clothing should work well.";

    // Cool weather
    } else {
        maleOutfit =
            "A sweater, comfortable trousers " +
            "and closed shoes.";

        femaleOutfit =
            "A warm top, comfortable trousers " +
            "and a light jacket.";

        reason =
            "It's cool outside. A light extra layer will keep you comfortable.";
    }

    // Weather tips and precautions
    const tips = [];

    if (rainChance >= 40) {
        tips.push(
            "Rain is possible today. Take your umbrella along."
        );
    }

    if (windSpeed >= 25) {
        tips.push(
            "It's windy. Consider an extra light layer."
        );
    }

    if (uvIndex >= 6) {
        tips.push(
            "Protect yourself from strong sunlight."
        );
    }

    if (isStormy) {
        tips.push(
            "Thunderstorms are indicated. Avoid outdoor activities during storms."
        );
    }

    return {
        temperature,
        rainChance,
        maleOutfit,
        femaleOutfit,
        reason,
        tips
    };
}

export default getFashionRecommendations;
