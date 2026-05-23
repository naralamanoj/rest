/**
 * js/utils.js - Core helper utilities and mappings (no ES modules)
 */

const weatherCodes = {
  0:  { description: 'Clear sky',                    category: 'clear',  icon: 'clear-day' },
  1:  { description: 'Mainly clear',                 category: 'cloudy', icon: 'partly-cloudy' },
  2:  { description: 'Partly cloudy',                category: 'cloudy', icon: 'partly-cloudy' },
  3:  { description: 'Overcast',                     category: 'cloudy', icon: 'cloudy' },
  45: { description: 'Fog',                          category: 'cloudy', icon: 'fog' },
  48: { description: 'Depositing rime fog',          category: 'cloudy', icon: 'fog' },
  51: { description: 'Light drizzle',                category: 'rainy',  icon: 'drizzle' },
  53: { description: 'Moderate drizzle',             category: 'rainy',  icon: 'drizzle' },
  55: { description: 'Dense drizzle',                category: 'rainy',  icon: 'drizzle' },
  56: { description: 'Light freezing drizzle',       category: 'snowy',  icon: 'sleet' },
  57: { description: 'Dense freezing drizzle',       category: 'snowy',  icon: 'sleet' },
  61: { description: 'Slight rain',                  category: 'rainy',  icon: 'rain' },
  63: { description: 'Moderate rain',                category: 'rainy',  icon: 'rain' },
  65: { description: 'Heavy rain',                   category: 'rainy',  icon: 'rain' },
  66: { description: 'Light freezing rain',          category: 'snowy',  icon: 'sleet' },
  67: { description: 'Heavy freezing rain',          category: 'snowy',  icon: 'sleet' },
  71: { description: 'Slight snowfall',              category: 'snowy',  icon: 'snow' },
  73: { description: 'Moderate snowfall',            category: 'snowy',  icon: 'snow' },
  75: { description: 'Heavy snowfall',               category: 'snowy',  icon: 'snow' },
  77: { description: 'Snow grains',                  category: 'snowy',  icon: 'snow' },
  80: { description: 'Slight rain showers',          category: 'rainy',  icon: 'showers' },
  81: { description: 'Moderate rain showers',        category: 'rainy',  icon: 'showers' },
  82: { description: 'Violent rain showers',         category: 'rainy',  icon: 'showers' },
  85: { description: 'Slight snow showers',          category: 'snowy',  icon: 'snow' },
  86: { description: 'Heavy snow showers',           category: 'snowy',  icon: 'snow' },
  95: { description: 'Thunderstorm',                 category: 'stormy', icon: 'thunderstorm' },
  96: { description: 'Thunderstorm with slight hail',category: 'stormy', icon: 'thunderstorm-hail' },
  99: { description: 'Thunderstorm with heavy hail', category: 'stormy', icon: 'thunderstorm-hail' },
};

function getWeatherMeta(code, isDay) {
  if (isDay === undefined) isDay = true;
  const meta = weatherCodes[code] || { description: 'Unknown weather', category: 'clear', icon: 'clear-day' };
  if (!isDay) {
    let icon = meta.icon;
    let category = meta.category;
    if (icon === 'clear-day')     icon = 'clear-night';
    if (icon === 'partly-cloudy') icon = 'partly-cloudy-night';
    if (category === 'clear')     category = 'night';
    return Object.assign({}, meta, { icon: icon, category: category });
  }
  return meta;
}

function cToF(celsius) { return (celsius * 9) / 5 + 32; }

function formatTemp(temp, unit) {
  if (unit === undefined) unit = 'C';
  if (temp === undefined || temp === null || isNaN(temp)) return '--';
  var val = unit === 'F' ? cToF(temp) : temp;
  return Math.round(val) + '\u00b0' + unit;
}

function windDegreeToDirection(degrees) {
  var dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round(((degrees % 360) / 22.5)) % 16];
}

function getHumidityDescription(h) {
  if (h < 30)  return 'Dry air, comfortable for some';
  if (h <= 60) return 'Ideal levels, healthy indoor air';
  if (h <= 75) return 'Sticky, moderate moisture';
  return 'Very humid, damp air conditions';
}

function getPressureDescription(hPa) {
  if (hPa < 1009)  return 'Low pressure (Stormy/Wet)';
  if (hPa <= 1020) return 'Normal pressure (Steady)';
  return 'High pressure (Clear/Stable)';
}

function getUVDescription(uv) {
  if (uv <= 2)  return 'Low risk. No protection needed.';
  if (uv <= 5)  return 'Moderate risk. Wear sunscreen.';
  if (uv <= 7)  return 'High risk. Cover up and seek shade.';
  if (uv <= 10) return 'Very high risk. Take extra precautions.';
  return 'Extreme risk. Avoid direct sunlight.';
}

function formatVisibility(meters) {
  if (!meters) return '--';
  return (meters / 1000).toFixed(1) + ' km';
}

function getVisibilityDescription(meters) {
  if (meters < 1000)  return 'Very poor (Fog/Dense precipitation)';
  if (meters < 4000)  return 'Poor (Mist/Light precipitation)';
  if (meters < 10000) return 'Moderate visibility';
  return 'Excellent visibility';
}

function formatLocalTime(dateVal, timeZone) {
  var date = new Date(dateVal);
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone, hour: 'numeric', minute: 'numeric', hour12: false
    }).format(date);
  } catch(e) {
    return date.toTimeString().split(' ')[0].substring(0, 5);
  }
}

function formatLocalDate(dateVal, timeZone) {
  var date = new Date(dateVal);
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone, weekday: 'long', month: 'short', day: 'numeric'
    }).format(date);
  } catch(e) {
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  }
}

function formatLocalDayName(dateVal, timeZone) {
  var date = new Date(dateVal);
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone, weekday: 'short'
    }).format(date);
  } catch(e) {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  }
}

function debounce(func, delay) {
  if (delay === undefined) delay = 300;
  var timeoutId;
  return function() {
    var args = arguments;
    var ctx = this;
    clearTimeout(timeoutId);
    timeoutId = setTimeout(function() { func.apply(ctx, args); }, delay);
  };
}

function getDaylightDuration(sunrise, sunset) {
  var diff = new Date(sunset) - new Date(sunrise);
  if (isNaN(diff) || diff <= 0) return '--';
  var mins = Math.floor(diff / 60000);
  return Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm';
}
