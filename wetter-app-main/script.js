document.getElementById("searchBtn").addEventListener("click", getWeather);
document.getElementById("modeToggle").addEventListener("click", toggleMode);

const track = document.getElementById("apiTrack");
const boxes = document.querySelectorAll(".api-box");
let currentIndex = 0;

/* ============================
   ⭐ AUTO-STANDORT BEIM START ⭐
   ============================ */
window.addEventListener("load", () => {
  updateView();

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        loadWeatherByCoords(lat, lon);
      },
      () => {
        document.getElementById("result").innerText =
          "Standort blockiert – bitte oben Ort eingeben.";
      }
    );
  }
});

/* ============================
   🌍 Wetter per Koordinaten
   ============================ */
async function loadWeatherByCoords(lat, lon) {
  document.getElementById("result").innerText = "Lade Standort-Wetter...";

  try {
    const reverse = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
    );
    const loc = await reverse.json();

    document.getElementById("result").innerText = `📍 ${loc.display_name}`;

    getWeatherFromAPIs(lat, lon);

  } catch (err) {
    console.error(err);
    document.getElementById("result").innerText = "Fehler beim Standort-Wetter.";
  }
}

/* ============================
   🔍 Wetter per Stadt
   ============================ */
async function getWeather() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) return alert("Bitte gib einen Ort ein!");

  document.getElementById("result").innerText = `Suche nach ${city}...`;

  try {
    const geoRes = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${city}`
    );
    const geoData = await geoRes.json();

    if (!geoData[0]) {
      document.getElementById("result").innerText = "Ort nicht gefunden.";
      return;
    }

    const lat = geoData[0].lat;
    const lon = geoData[0].lon;

    document.getElementById("result").innerText = geoData[0].display_name;

    getWeatherFromAPIs(lat, lon);

  } catch {
    document.getElementById("result").innerText = "Fehler beim Laden.";
  }
}

/* ============================
   📦 APIs laden
   ============================ */
async function getWeatherFromAPIs(lat, lon) {
  /* -------- Open Meteo -------- */
  try {
    const meteoRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,weathercode&timezone=auto`
    );
    const meteoData = await meteoRes.json();

    const hours = meteoData.hourly.time.slice(0, 24);
    const temps = meteoData.hourly.temperature_2m.slice(0, 24);
    const codes = meteoData.hourly.weathercode.slice(0, 24);

    renderHourly("api1Result", hours, temps, codes);

  } catch {
    document.getElementById("api1Result").innerText = "Open Meteo Fehler.";
  }

  /* -------- BrightSky -------- */
  try {
    const brightUrl = `https://api.brightsky.dev/weather?lat=${lat}&lon=${lon}&date=${new Date()
      .toISOString()
      .split("T")[0]}`;
    const res = await fetch(brightUrl);
    const data = await res.json();

    const hours = data.weather.slice(0, 24);
    const times = hours.map((h) => h.timestamp);
    const temps = hours.map((h) => h.temperature);
    const icons = hours.map((h) => h.icon);

    renderHourly("api2Result", times, temps, icons, true);

  } catch {
    document.getElementById("api2Result").innerText = "BrightSky Fehler.";
  }
}

/* ============================
   🕒 Stunden Anzeige
   ============================ */
function renderHourly(containerId, times, temps, weatherCodes = [], useIcons = false) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  times.forEach((t, i) => {
    const d = new Date(t);
    const hour = d.getHours().toString().padStart(2, "0");

    let icon = "☀️";
    const code = weatherCodes[i];

    if (!useIcons) {
      if ([0].includes(code)) icon = "☀️";
      else if ([1, 2].includes(code)) icon = "🌤️";
      else if ([3].includes(code)) icon = "☁️";
      else if ([51, 61, 80].includes(code)) icon = "🌦️";
      else if ([63, 65, 81, 82].includes(code)) icon = "🌧️";
      else if ([71, 73, 75].includes(code)) icon = "❄️";
    } else {
      if (code.includes("cloud")) icon = "☁️";
      else if (code.includes("rain")) icon = "🌧️";
      else if (code.includes("clear")) icon = "☀️";
    }

    const div = document.createElement("div");
    div.className = "hour";

    div.innerHTML = `
      <div class="time">${hour}:00</div>
      <div class="icon" style="font-size: 45px;">${icon}</div>
      <div class="temp">${temps[i]}°C</div>
      <div class="rain">🌧️ 0mm</div>
    `;

    container.appendChild(div);
  });
}

/* ============================
   👉 Box Slide Buttons
   ============================ */
function updateView() {
  const boxWidth = boxes[0].offsetWidth + 30;
  track.style.transform = `translateX(${-currentIndex * boxWidth}px)`;
}

document.getElementById("nextBtn").addEventListener("click", () => {
  if (currentIndex < boxes.length - 1) currentIndex++;
  updateView();
});

document.getElementById("prevBtn").addEventListener("click", () => {
  if (currentIndex > 0) currentIndex--;
  updateView();
});

/* ============================
   🌗 Dark Mode
   ============================ */
function toggleMode() {
  document.body.classList.toggle("dark-mode");
  const isDark = document.body.classList.contains("dark-mode");
  document.getElementById("modeToggle").innerText = isDark
    ? " Light Mode"
    : " Dark Mode";
}
