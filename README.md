# 🌤️ WeatherWise

### Smart Weather Forecasts, Outfit Recommendations & Activity Suggestions

WeatherWise is a weather-based web application that helps users make better everyday decisions based on weather conditions.

Instead of simply displaying weather forecasts, WeatherWise combines real-time weather information with personalized outfit recommendations and activity suggestions to help users plan their day.

🌐 **Live Demo:** [WeatherWise](https://weatherwise-nyyz.onrender.com/)

---

## ✨ Features

- **City-Based Weather Search:** Search for cities around the world and retrieve their weather information.
- **Current Weather Conditions:** View temperature, feels-like temperature, humidity, wind speed and precipitation.
- **7-Day Weather Forecast:** Explore upcoming weather conditions and plan ahead.
- **Hourly Forecasts:** View hourly weather information for selected forecast dates.
- **Date Selection:** Select a day within the seven-day forecast to explore its weather and recommendations.
- **Smart Outfit Recommendations:** Receive weather-based outfit suggestions for men and women.
- **Clothing Inspiration:** View clothing product images that complement the recommended outfits.
- **Activity Suggestions:** Discover suitable indoor and outdoor activities based on weather conditions.
- **Weather Caching:** Uses NodeCache to reduce repeated API requests and improve application efficiency.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application logic |
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| EJS | Dynamic server-side rendering |
| Axios | HTTP requests and API integration |
| Open-Meteo API | Weather forecasts and geocoding |
| NodeCache | Temporary data caching |
| dotenv | Environment configuration |

## ⚙️ How It Works

1. Users enter a city name.
2. The Open-Meteo Geocoding API retrieves the city's geographical coordinates.
3. The Open-Meteo Forecast API provides current, hourly and seven-day weather information.
4. Weather data is processed by the application.
5. The recommendation logic generates suitable clothing and activity suggestions.
6. The application dynamically displays the results using EJS templates.

Weather and location data are temporarily cached to reduce unnecessary API requests.

## 🚀 Getting Started

Follow these instructions to run WeatherWise locally.

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Bightobz/WeatherWise.git
```

### 2. Navigate into the project directory

```bash
cd WeatherWise
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file if your project requires environment variables.

Add the required API credentials for any external services configured in your application.

### 5. Start the application

```bash
npm start
```

### 6. Open in your browser

```text
http://localhost:3000
```

## 📁 Project Structure

```text
WeatherWise/
│
├── public/
│   ├── css/
│   ├── images/
│   └── js/
│
├── views/
│   ├── index.ejs
│   └── dashboard.ejs
│
├── utils/
│   ├── fashion.js
│   ├── activities.js
│   └── products.js
│
├── app.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

*Note: The structure above is illustrative. Adjust filenames to match the actual repository.*

## ☁️ Deployment

WeatherWise is deployed using **Render**.

The application is connected to GitHub for source code management and can be configured for automatic deployment whenever changes are pushed to the main branch.

**Live Application:** https://weatherwise-nyyz.onrender.com/

## 🔮 Future Improvements

- Persistent caching using Redis.
- Improved weather-based recommendation algorithms.
- More detailed weather visualizations.
- User preferences and saved locations.
- Enhanced mobile responsiveness.
- Improved API error handling and monitoring.

## 👨‍💻 Author

Developed as a practical full-stack web development project to explore backend development, third-party API integration, dynamic rendering, caching and cloud deployment.

---

**WeatherWise — Plan your day. Dress for the weather. Make the most of it.** 🌤️
