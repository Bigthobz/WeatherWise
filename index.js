
import "dotenv/config";
import express from "express";
import axios from "axios";
import NodeCache from "node-cache";

import getFashionRecommendations from "./utils/fashion.js";
import getActivitySuggestions from "./utils/activities.js";
import getClothingProducts from "./utils/products.js";
import getWeatherBriefing from "./utils/weatherBriefing.js";

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// CACHE CONFIGURATION
// ==========================================

// Weather data: 10 minutes
const weatherCache = new NodeCache({
    stdTTL: 3600,
    checkperiod: 600
});

// City coordinates: 30 days
const locationCache = new NodeCache({
    stdTTL: 2592000,
    checkperiod: 600
});

// ==========================================
// EXPRESS CONFIGURATION
// ==========================================

app.set("view engine", "ejs");
app.use(express.static("public"));

// ==========================================
// WEATHER DESCRIPTIONS
// ==========================================

function getWeatherDescription(code) {
    const weatherCodes = {
        0: "Clear Sky ☀️",
        1: "Mainly Clear 🌤️",
        2: "Partly Cloudy ⛅",
        3: "Overcast ☁️",
        45: "Foggy 🌫️",
        48: "Depositing Rime Fog 🌫️",
        51: "Light Drizzle 🌦️",
        53: "Moderate Drizzle 🌦️",
        55: "Dense Drizzle 🌧️",
        61: "Slight Rain 🌧️",
        63: "Moderate Rain 🌧️",
        65: "Heavy Rain 🌧️",
        71: "Slight Snow ❄️",
        73: "Moderate Snow ❄️",
        75: "Heavy Snow ❄️",
        80: "Rain Showers 🌦️",
        81: "Moderate Rain Showers 🌧️",
        82: "Violent Rain Showers ⛈️",
        95: "Thunderstorm ⛈️",
        96: "Thunderstorm with Hail ⛈️",
        99: "Heavy Thunderstorm with Hail ⛈️"
    };

    return weatherCodes[code] || "Unknown Weather";
}

// ==========================================
// CITY GEOCODING WITH CACHE
// ==========================================

async function getCityLocation(city) {

    const cityKey = city.toLowerCase();

    // Check cache first
    let location = locationCache.get(cityKey);

    if (location) {
        console.log(`Location cache HIT: ${city}`);
        return location;
    }

    console.log(`Location cache MISS: ${city}`);

    const response = await axios.get(
        "https://geocoding-api.open-meteo.com/v1/search",
        {
            params: {
                name: city,
                count: 1,
                language: "en",
                format: "json"
            },
            timeout: 10000
        }
    );

    location = response.data.results?.[0];

    if (location) {
        locationCache.set(cityKey, location);
    }

    return location;
}

// ==========================================
// WEATHER DATA WITH CACHE
// ==========================================

async function getWeatherData(latitude, longitude) {

    const weatherKey = `${latitude}_${longitude}`;

    // Check cache first
    let weather = weatherCache.get(weatherKey);

    if (weather) {
        console.log(`Weather cache HIT: ${weatherKey}`);
        return weather;
    }

    console.log(`Weather cache MISS: ${weatherKey}`);

    const response = await axios.get(
        "https://api.open-meteo.com/v1/forecast",
        {
            params: {
                latitude,
                longitude,

                current: [
                    "temperature_2m",
                    "relative_humidity_2m",
                    "apparent_temperature",
                    "is_day",
                    "precipitation",
                    "weather_code",
                    "wind_speed_10m"
                ].join(","),

                hourly: [
                    "temperature_2m",
                    "relative_humidity_2m",
                    "apparent_temperature",
                    "precipitation_probability",
                    "precipitation",
                    "weather_code",
                    "wind_speed_10m",
                    "uv_index",
                    "is_day"
                ].join(","),

                daily: [
                    "weather_code",
                    "temperature_2m_max",
                    "temperature_2m_min",
                    "apparent_temperature_max",
                    "apparent_temperature_min",
                    "precipitation_probability_max",
                    "precipitation_sum",
                    "uv_index_max",
                    "wind_speed_10m_max"
                ].join(","),

                timezone: "auto",
                forecast_days: 7
            },

            timeout: 15000
        }
    );

    weather = response.data;

    // Store successful response
    weatherCache.set(weatherKey, weather);

    return weather;
}

// ==========================================
// HOMEPAGE
// ==========================================

app.get("/", (req, res) => {
    res.render("index");
});

// ==========================================
// WEATHER SEARCH
// ==========================================

app.get("/weather", async (req, res) => {

    try {

        const city = req.query.city?.trim();

        if (!city) {
            return res.status(400).send(
                "Please enter a city name."
            );
        }

        // Find city coordinates
        const location = await getCityLocation(city);

        if (!location) {
            return res.status(404).send(
                "Sorry, we could not find that city. Please try another one."
            );
        }

        const {
            latitude,
            longitude,
            name,
            country
        } = location;

        // Retrieve weather data
        const weather = await getWeatherData(
            latitude,
            longitude
        );

        const daily = weather.daily;
        const hourly = weather.hourly;

        // Available forecast dates
        const availableDates = daily.time;

        // Selected date or today
        const requestedDate = req.query.date;

        const selectedIndex = requestedDate
            ? availableDates.indexOf(requestedDate)
            : 0;

        if (selectedIndex === -1) {
            return res.status(400).send(
                "Please select a valid date within the seven-day forecast."
            );
        }

        const selectedDate = availableDates[selectedIndex];

        const isToday = selectedIndex === 0;

        // ==========================================
        // SELECTED DAY'S DAILY WEATHER
        // ==========================================

        const selectedDaily = {};

        Object.keys(daily).forEach(key => {

            selectedDaily[key] = [
                daily[key][selectedIndex]
            ];

        });

        // ==========================================
        // SELECTED DAY'S HOURLY WEATHER
        // ==========================================

        const hourlyIndices = hourly.time
            .map((time, index) => ({
                time,
                index
            }))
            .filter(item => {

                const belongsToDate =
                    item.time.startsWith(selectedDate);

                // For today, only show remaining hours
                if (isToday) {

                    return (
                        belongsToDate &&
                        item.time >= weather.current.time
                    );

                }

                return belongsToDate;

            })
            .map(item => item.index);

        const selectedHourly = {};

        Object.keys(hourly).forEach(key => {

            selectedHourly[key] = hourlyIndices.map(
                index => hourly[key][index]
            );

        });

       //Generate weatherbriefing
        const weatherBriefing = getWeatherBriefing({
        daily: selectedDaily,
        hourly: selectedHourly
     });

        // ==========================================
        // FASHION RECOMMENDATIONS
        // ==========================================

        const selectedWeather = {

            current: {

                temperature_2m:
                    daily.temperature_2m_max[selectedIndex],

                apparent_temperature:
                    daily.apparent_temperature_max[selectedIndex],

                relative_humidity_2m:
                    weather.current.relative_humidity_2m,

                wind_speed_10m:
                    daily.wind_speed_10m_max[selectedIndex],

                precipitation:
                    weather.current.precipitation,

                weather_code:
                    daily.weather_code[selectedIndex],

                is_day: 1

            },

            daily: selectedDaily

        };

        // ==========================================
        // ACTIVITY SUGGESTIONS
        // ==========================================

        const activityWeather = {

            current: weather.current,

            hourly: selectedHourly,

            daily: selectedDaily,

            selectedDate,

            isToday

        };

        // Generate recommendations
        const fashion =
            getFashionRecommendations(selectedWeather);

        const activities =
            getActivitySuggestions(activityWeather);

        // ==========================================
        // CLOTHING PRODUCT IMAGES
        // ==========================================

        let maleProducts = [];
        let femaleProducts = [];

        try {

            [maleProducts, femaleProducts] =
                await Promise.all([

                    getClothingProducts(
                        "men",
                        fashion.maleOutfit
                    ),

                    getClothingProducts(
                        "women",
                        fashion.femaleOutfit
                    )

                ]);

                console.log("Men's image:", maleProducts[0]?.image);
                console.log("Women's image:", femaleProducts[0]?.image);

        } catch (error) {

            console.error(
                "Clothing image error:",
                error.response?.data || error.message
            );

        }

        // ==========================================
        // DAILY FORECAST DESCRIPTIONS
        // ==========================================

        const dailyDescriptions = daily.weather_code.map(
            code => getWeatherDescription(code)
        );

        // ==========================================
        // RENDER WEATHER DASHBOARD
        // ==========================================

        res.render("dashboard", {

            city: name,

            country,

            current: selectedWeather.current,

            daily,

            weatherBriefing,


            description: getWeatherDescription(
                selectedWeather.current.weather_code
            ),

            dailyDescriptions,

            selectedDate,

            availableDates,

            fashion,

            activities,

            maleProducts,

            femaleProducts

        });

    } catch (error) {

        console.error(
            "Weather API Error:",
            error.response?.data || error.message
        );

        const status = error.response?.status;

        if (status === 429) {
            return res.status(503).send(
                "Weather service is temporarily busy. Please try again later."
            );
        }

        res.status(500).send(
            "Something went wrong while retrieving the weather. Please try again."
        );

    }

});

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {

    console.log(
        `WeatherWise server running on port ${PORT}`
    );

});
