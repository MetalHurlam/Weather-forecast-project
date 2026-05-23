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
    <div class="col-12">
      <div class="card weather-card shadow-sm">
        <div class="card-body">
          <h2 class="card-title">${data.name}, ${data.sys.country}</h2>
          <p class="card-text mb-1">Temperature: <strong>${data.main.temp.toFixed(1)}°C</strong></p>
          <p class="card-text mb-1">Weather: <strong>${data.weather[0].description}</strong></p>
          <p class="card-text mb-1">Humidity: <strong>${data.main.humidity}%</strong></p>
          <p class="card-text mb-0">Wind: <strong>${data.wind.speed} m/s</strong></p>
        </div>
      </div>
    </div>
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

function celsiusToFahrenheit(celsius) {
  return (celsius * 9 / 5 + 32).toFixed(1);
}

function displayForecast(data) {
  const dailyForecasts = {};

  data.list.forEach(item => {
    const date = item.dt_txt.split(" ")[0];

    if (!dailyForecasts[date]) {
      dailyForecasts[date] = item;
    }
  });

  let html = `
    <div class="col-12 mb-3">
      <h2 class="h4">5-Day Forecast for ${data.city.name}</h2>
    </div>
    <div class="forecast-grid col-12">
  `;

  Object.keys(dailyForecasts).slice(0, 5).forEach(date => {
    const forecast = dailyForecasts[date];
    const tempF = celsiusToFahrenheit(forecast.main.temp);

    html += `
      <div class="card weather-card shadow-sm">
        <div class="card-body">
          <h3 class="h5">${date}</h3>
          <p class="mb-1">Temp: <strong>${tempF}°F</strong></p>
          <p class="mb-1">Weather: <strong>${forecast.weather[0].description}</strong></p>
          <p class="mb-1">Humidity: <strong>${forecast.main.humidity}%</strong></p>
          <p class="mb-0">Wind: <strong>${forecast.wind.speed} m/s</strong></p>
        </div>
      </div>
    `;
  });

  html += `</div>`;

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

