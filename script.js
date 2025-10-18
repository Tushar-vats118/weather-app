// Get references to all necessary HTML elements
const apiKey = 'f2b4c95b97346b8fba0d31469341d752'; // Replace with your actual OpenWeatherMap API key

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');

const weatherDisplay = document.getElementById('weather-display');
const cityName = document.getElementById('city-name');
const temperature = document.getElementById('temperature');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('wind-speed');

const hourlyForecastDisplay = document.getElementById('hourly-forecast');
const hourlyContainer = document.getElementById('hourly-container');

const futureForecastDisplay = document.getElementById('future');
const dailyForecastContainer = document.getElementById('daily-forecast-container');

const errorMessage = document.getElementById('error-message');

// Add event listener for the search button
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
    }
});


// Get a reference to the new location button
const locationBtn = document.getElementById('location-btn');

// Add a click event listener to the new button
locationBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(getWeatherByCoords, showError);
    } else {
        alert("Geolocation is not supported by this browser.");
    }
});

// This is the success callback from the geolocation request
function getWeatherByCoords(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    
    // Use the coordinates to build the API URL
    const apiUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    
    // Call a new function to fetch and display the weather
    fetchAndDisplayWeather(apiUrl);
}

// This function handles the "User denied" or other errors
function showError(error) {
    errorMessage.textContent = "Unable to retrieve your location. Please enter a city manually.";
    errorMessage.classList.remove('hidden');
    console.error("Geolocation error:", error.message);
}

// !! IMPORTANT: Modify your existing 'getWeather' function !!
// It's good practice to separate the "fetch" logic so you can reuse it.

// This function now just gets the city name and builds the URL
function getWeather(city) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;
    fetchAndDisplayWeather(apiUrl);
}

// Create a NEW function that does the actual fetching and UI updating
// (This is just your original 'getWeather' function, renamed and slightly modified)
async function fetchAndDisplayWeather(apiUrl) {
    // Hide all displays at the start of a new search
    weatherDisplay.classList.add('hidden');
    hourlyForecastDisplay.classList.add('hidden');
    futureForecastDisplay.classList.add('hidden');
    errorMessage.classList.add('hidden');
    errorMessage.textContent = "City not found. Please try again."; // Reset error text

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error('City not found or API error');
        }

        const data = await response.json();
        
        // Update each section of the UI with the new data
        updateWeatherUI(data.list[0], data.city.name);
        updateHourlyForecastUI(data.list);
        updateDailyForecastUI(data.list);

    } catch (error) {
        errorMessage.classList.remove('hidden');
        console.error('Error fetching weather data:', error);
    }
}

// Main function to fetch weather data
async function getWeather(city) {
    // Hide all displays at the start of a new search
    weatherDisplay.classList.add('hidden');
    hourlyForecastDisplay.classList.add('hidden');
    futureForecastDisplay.classList.add('hidden');
    errorMessage.classList.add('hidden');

    const apiUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error('City not found');
        }

        const data = await response.json();
        
        // Update each section of the UI with the new data
        updateWeatherUI(data.list[0], data.city.name);
        updateHourlyForecastUI(data.list);
        updateDailyForecastUI(data.list);

    } catch (error) {
        errorMessage.classList.remove('hidden');
        console.error('Error fetching weather data:', error);
    }
}

// Function to update the current weather display
function updateWeatherUI(currentData, nameOfCity) {
    cityName.textContent = nameOfCity;
    temperature.textContent = `${Math.round(currentData.main.temp)}°C`;
    humidity.textContent = `${currentData.main.humidity}%`;
    windSpeed.textContent = `${currentData.wind.speed} m/s`;
    
    weatherDisplay.classList.remove('hidden');
}

// Function to update the hourly forecast display
function updateHourlyForecastUI(hourlyData) {
    hourlyContainer.innerHTML = '';
    const next24Hours = hourlyData.slice(0, 8); // API gives data in 3-hour intervals, so 8 items = 24 hours

    next24Hours.forEach(forecast => {
        const item = document.createElement('div');
        item.classList.add('hourly-item');
        
        const time = new Date(forecast.dt_txt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        const temp = `${Math.round(forecast.main.temp)}°C`;
        const iconCode = forecast.weather[0].icon;
        const iconUrl = `https://openweathermap.org/img/wn/${iconCode}.png`;
        
        item.innerHTML = `<p>${time}</p><img src="${iconUrl}" alt="Weather icon"><p>${temp}</p>`;
        hourlyContainer.appendChild(item);
    });

    hourlyForecastDisplay.classList.remove('hidden');
}

// Function to process and display the 5-day forecast
function updateDailyForecastUI(forecastList) {
    dailyForecastContainer.innerHTML = '';
    const dailyData = {};

    // Group 3-hour forecasts by day
    forecastList.forEach(forecast => {
        const date = forecast.dt_txt.split(' ')[0];
        if (!dailyData[date]) {
            dailyData[date] = { temps: [], icons: [], description: '' };
        }
        dailyData[date].temps.push(forecast.main.temp);
        // Use the icon from midday (12:00) as the representative icon for the day
        if (forecast.dt_txt.includes("12:00:00")) {
            dailyData[date].icon = forecast.weather[0].icon;
            dailyData[date].description = forecast.weather[0].description;
        }
    });

    // Create a card for each of the next 5 days
    Object.keys(dailyData).slice(0, 5).forEach(date => {
        const dayInfo = dailyData[date];
        
        const highTemp = Math.round(Math.max(...dayInfo.temps));
        const lowTemp = Math.round(Math.min(...dayInfo.temps));
        const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
        
        // Fallback in case there is no 12:00 icon (e.g., if the search is late at night)
        const iconCode = dayInfo.icon || dayInfo.icons[0]; 
        const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
        
        const card = document.createElement('div');
        card.classList.add('daily-card');
        card.innerHTML = `
            <p class="day-name">${dayName}</p>
            <img src="${iconUrl}" alt="${dayInfo.description}">
            <p><strong>${highTemp}°C</strong></p>
            <p>${lowTemp}°C</p>
        `;
        dailyForecastContainer.appendChild(card);
    });

    futureForecastDisplay.classList.remove('hidden');
    
}