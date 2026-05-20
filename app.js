window.addEventListener("load", () => {
  const darkMode =
    localStorage.getItem("darkMode");

  if (darkMode === "true") {
    document.body.classList.add("dark-mode");
  }
});



const apiKey = "78f614e8556f4688fb227267462cc2dd";

async function getWeather(city) {
  const trimmedCity = city.trim();
  if (!trimmedCity) {
    document.getElementById("weatherResult").innerText = "Please enter a city name.";
    return;
  }

  const encodedCity = encodeURIComponent(trimmedCity);
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&appid=${apiKey}&units=metric`;

  try {
    document.getElementById("weatherResult").innerText = "Loading...";
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("Unauthorized: check your API key.");
      }
      if (response.status === 404) {
        throw new Error("City not found.");
      }
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    displayWeather(data);
    localStorage.setItem("lastCity", trimmedCity);
  } catch (error) {
    document.getElementById("weatherResult").innerText = error.message;
  }
}

function displayWeather(data) {
  const result = document.getElementById("weatherResult");
  result.innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>
    <p>Temperature: ${data.main.temp.toFixed(1)}°C</p>
    <p>Weather: ${data.weather[0].description}</p>
    <p>Humidity: ${data.main.humidity}%</p>
    <p>Wind: ${data.wind.speed} m/s</p>
  `;
}

async function getForecast(city) {
  const trimmedCity = city.trim();
  if (!trimmedCity) {
    document.getElementById("weatherResult").innerText = "Please enter a city name.";
    return;
  }

  const encodedCity = encodeURIComponent(trimmedCity);
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodedCity}&appid=${apiKey}&units=metric`;

  try {
    const weatherResult = document.getElementById("weatherResult");
    weatherResult.innerHTML = "<p>Loading forecast...</p>";
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Forecast not found");
    }

    const data = await response.json();
    displayForecast(data);
    localStorage.setItem("lastCity", trimmedCity);
  } catch (error) {
    document.getElementById("weatherResult").innerText = error.message;
  }
}

function displayForecast(data) {
  const dailyForecasts = {};

  data.list.forEach(item => {
    const date = item.dt_txt.split(" ")[0];

    if (!dailyForecasts[date]) {
      dailyForecasts[date] = item;
    }
  });

  let html = `<h2>5-Day Forecast for ${data.city.name}</h2>`;

  Object.keys(dailyForecasts).slice(0, 5).forEach(date => {
    const forecast = dailyForecasts[date];

    html += `
      <div class="forecast-card">
        <h3>${date}</h3>
        <p>Temp: ${forecast.main.temp}°C</p>
        <p>Weather: ${forecast.weather[0].description}</p>
        <p>Humidity: ${forecast.main.humidity}%</p>
        <p>Wind: ${forecast.wind.speed} m/s</p>
      </div>
    `;
  });

  document.getElementById("weatherResult").innerHTML = html;
}

document.getElementById("searchBtn")
  .addEventListener("click", () => {
    const city = document.getElementById("cityInput").value.trim();

    if (city) {
      getForecast(city);
    }
  });


const lastCity = localStorage.getItem("lastCity");
if (lastCity) {
  document.getElementById("cityInput").value = lastCity;
  getForecast(lastCity);
} else {
  document.getElementById("weatherResult").innerText = "Enter a city and click Search.";
}

const themeToggle = document.getElementById("themeToggle");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDarkMode = document.body.classList.contains("dark-mode");
    localStorage.setItem("darkMode", isDarkMode);
    updateThemeButton();
  });

  function updateThemeButton() {
    const isDark = document.body.classList.contains("dark-mode");
    themeToggle.innerText = isDark ? "Light Mode ☀️" : "Dark Mode 🌙";
  }

  updateThemeButton();
}

