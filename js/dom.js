/**
 * js/dom.js - DOM rendering (no ES modules)
 */

var DOM = (function() {

  // ---- Element refs ----
  function el(id) { return document.getElementById(id); }

  var statusBanner        = el('status-banner');
  var weatherBackground   = el('weather-background');
  var initialState        = el('initial-state');
  var skeletonLoader      = el('skeleton-loader');
  var errorPanel          = el('error-panel');
  var weatherSection      = el('weather-details-section');
  var errorTitle          = el('error-title');
  var errorMessage        = el('error-message');
  var searchInput         = el('search-input');
  var searchSuggestions   = el('search-suggestions');

  // metric elements
  var coordLat            = el('coord-lat');
  var coordLon            = el('coord-lon');
  var localTimezone       = el('local-timezone');
  var localElevation      = el('local-elevation');
  var cacheStatusText     = el('cache-status-text');
  var feelsLikeVal        = el('metric-feels-like');
  var tempRangeVal        = el('metric-temp-range');
  var humidityVal         = el('metric-humidity');
  var humidityRingFill    = el('humidity-ring-fill');
  var humidityDesc        = el('metric-humidity-desc');
  var windSpeedVal        = el('metric-wind-speed');
  var windDirVal          = el('metric-wind-dir');
  var compassArrow        = el('compass-arrow');
  var windGustsVal        = el('metric-wind-gusts');
  var pressureVal         = el('metric-pressure');
  var pressureDesc        = el('metric-pressure-desc');
  var visibilityVal       = el('metric-visibility');
  var visibilityDesc      = el('metric-visibility-desc');
  var uvIndexVal          = el('metric-uv-index');
  var uvBarFill           = el('uv-bar-fill');
  var uvDesc              = el('metric-uv-desc');
  var sunSunrise          = el('sun-sunrise');
  var sunSunset           = el('sun-sunset');
  var sunClouds           = el('sun-clouds');
  var daylightDuration    = el('daylight-duration');
  var solarSunNode        = el('solar-sun-node');
  var solarArcProgress    = el('solar-arc-progress');
  var hourlyTrack         = el('hourly-forecast-track');
  var dailyGrid           = el('daily-forecast-grid');
  var favoritesList       = el('favorites-list');
  var historyList         = el('history-list');

  // ---- Callbacks ----
  var _onSuggestionSelected = null;
  var _onSidebarClick       = null;

  function onSuggestionSelected(cb) { _onSuggestionSelected = cb; }
  function onSidebarLocationClicked(cb) { _onSidebarClick = cb; }

  // ---- Status Banner ----
  function showStatusBanner(msg, type, duration) {
    if (!type)     type     = 'info';
    if (!duration) duration = 4000;
    statusBanner.textContent = msg;
    statusBanner.className   = 'status-banner show ' + type;
    if (statusBanner._timer) clearTimeout(statusBanner._timer);
    statusBanner._timer = setTimeout(function() {
      statusBanner.classList.remove('show');
    }, duration);
  }

  // ---- Theme ----
  function renderTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var btn = el('theme-btn');
    if (btn) btn.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme');
  }

  // ---- Suggestions ----
  function renderSuggestions(list) {
    if (!list || list.length === 0) {
      searchSuggestions.hidden = true;
      searchSuggestions.innerHTML = '';
      return;
    }
    searchSuggestions.innerHTML = '';
    list.forEach(function(city, i) {
      var li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.id = 'suggestion-option-' + i;
      li.tabIndex = -1;
      li.innerHTML =
        '<span class="suggestion-name">' + city.name + (city.admin1 ? ', ' + city.admin1 : '') + '</span>' +
        '<span class="suggestion-details">' + (city.country_code || '') +
        ' (' + city.latitude.toFixed(2) + '\u00b0, ' + city.longitude.toFixed(2) + '\u00b0)</span>';
      li.addEventListener('click', function() { selectSuggestion(city); });
      searchSuggestions.appendChild(li);
    });
    searchSuggestions.hidden = false;
  }

  function selectSuggestion(city) {
    searchSuggestions.hidden = true;
    searchInput.value = city.name + ', ' + (city.country || city.country_code || '');
    if (_onSuggestionSelected) _onSuggestionSelected(city);
  }

  // Close suggestions on outside click
  document.addEventListener('click', function(e) {
    if (!searchInput.contains(e.target) && !searchSuggestions.contains(e.target)) {
      searchSuggestions.hidden = true;
    }
  });

  // ---- Loading / Error states ----
  function renderLoadingState(isLoading) {
    if (isLoading) {
      initialState.hidden      = true;
      errorPanel.hidden        = true;
      weatherSection.hidden    = true;
      skeletonLoader.hidden    = false;
      el('dashboard-content').setAttribute('aria-busy', 'true');
    } else {
      skeletonLoader.hidden = true;
      el('dashboard-content').setAttribute('aria-busy', 'false');
    }
  }

  function renderErrorState(error) {
    if (!error) { errorPanel.hidden = true; return; }
    initialState.hidden   = true;
    skeletonLoader.hidden = true;
    weatherSection.hidden = true;
    errorPanel.hidden     = false;

    if (error === 'OFFLINE') {
      errorTitle.textContent   = 'Connection Offline';
      errorMessage.textContent = 'You appear to be offline. Please verify your internet connection and try again.';
    } else if (error === 'TIMEOUT') {
      errorTitle.textContent   = 'Connection Timeout';
      errorMessage.textContent = 'The API server took too long to respond. Please click retry below.';
    } else if (error === 'RATE_LIMIT') {
      errorTitle.textContent   = 'Too Many Requests';
      errorMessage.textContent = 'You are being rate-limited. Please wait a moment.';
    } else if (error.indexOf('HTTP_ERROR_404') !== -1) {
      errorTitle.textContent   = 'City Not Found';
      errorMessage.textContent = "We couldn't find coordinates matching that location.";
    } else {
      errorTitle.textContent   = 'Request Failed';
      errorMessage.textContent = 'An unexpected error occurred while retrieving weather data.';
    }
  }

  // ---- Background ----
  function updateWeatherBackground(category) {
    weatherBackground.className = 'weather-background ' + category;
  }

  // ---- Main Weather Render ----
  function renderWeatherData(payload) {
    if (!payload || !payload.data) {
      initialState.hidden  = false;
      weatherSection.hidden = true;
      return;
    }

    var city = payload.city;
    var data = payload.data;
    var unit = appState.state.unit;
    var current  = data.current;
    var hourly   = data.hourly;
    var daily    = data.daily;
    var timezone = data.timezone;

    var weatherMeta = getWeatherMeta(current.weather_code, current.is_day);
    updateWeatherBackground(weatherMeta.category);

    weatherSection.hidden = false;
    weatherSection.classList.remove('reveal-fade-in');
    void weatherSection.offsetWidth;
    weatherSection.classList.add('reveal-fade-in');

    // --- Hero card ---
    var mainCard = el('main-weather-card');
    var isFav    = appState.isFavorite(city.lat, city.lon);

    mainCard.innerHTML =
      '<div class="main-card-top">' +
        '<div class="main-card-meta">' +
          '<h2 class="location-title">' + city.name + ', <span class="country-abbr">' + (city.countryCode || city.country || '') + '</span></h2>' +
          '<span class="current-date">' + formatLocalDate(current.time, timezone) + ' | Local Time: ' + formatLocalTime(current.time, timezone) + '</span>' +
        '</div>' +
        '<button id="toggle-fav-btn" class="fav-btn ' + (isFav ? 'favorited' : '') + '" aria-pressed="' + isFav + '" aria-label="' + (isFav ? 'Remove from favorites' : 'Add to favorites') + '">' +
          '<svg viewBox="0 0 24 24" fill="' + (isFav ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2">' +
          '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="main-card-body">' +
        '<div class="main-temp-block">' +
          '<span class="current-temp-val">' + Math.round(unit === 'F' ? (current.temperature_2m * 9/5 + 32) : current.temperature_2m) + '</span>' +
          '<span class="current-temp-unit">\u00b0' + unit + '</span>' +
        '</div>' +
        '<div class="condition-block">' +
          Components.getWeatherIconSVG(weatherMeta.icon, 'main-weather-svg') +
          '<span class="condition-text">' + weatherMeta.description + '</span>' +
          '<span class="temp-limits-banner">Min: ' + formatTemp(daily.temperature_2m_min[0], unit) + ' / Max: ' + formatTemp(daily.temperature_2m_max[0], unit) + '</span>' +
        '</div>' +
      '</div>';

    el('toggle-fav-btn').addEventListener('click', function(e) {
      e.stopPropagation();
      appState.toggleFavorite(city);
      showStatusBanner(
        appState.isFavorite(city.lat, city.lon) ? city.name + ' added to favorites' : city.name + ' removed from favorites',
        'success'
      );
    });

    // --- Location details ---
    coordLat.textContent      = city.lat.toFixed(4) + '\u00b0';
    coordLon.textContent      = city.lon.toFixed(4) + '\u00b0';
    localTimezone.textContent = timezone;
    localElevation.textContent = (data.elevation || '--') + 'm';
    cacheStatusText.textContent = 'Updated: ' + new Date().toLocaleTimeString();

    // --- Metrics ---
    feelsLikeVal.textContent = formatTemp(current.apparent_temperature, unit);
    tempRangeVal.textContent = 'Min: ' + formatTemp(daily.temperature_2m_min[0], unit) + ' / Max: ' + formatTemp(daily.temperature_2m_max[0], unit);

    var humidity = current.relative_humidity_2m;
    humidityVal.textContent  = humidity + '%';
    humidityDesc.textContent = getHumidityDescription(humidity);
    humidityRingFill.style.strokeDasharray = humidity + ', 100';

    var windSpeed = current.wind_speed_10m;
    windSpeedVal.textContent = unit === 'F' ? Math.round(windSpeed * 0.621371) + ' mph' : Math.round(windSpeed) + ' km/h';
    var windDeg = current.wind_direction_10m;
    windDirVal.textContent   = 'Dir: ' + windDegreeToDirection(windDeg) + ' (' + windDeg + '\u00b0)';
    compassArrow.style.transform = 'rotate(' + windDeg + 'deg)';
    var maxWind = daily.wind_speed_10m_max[0];
    windGustsVal.textContent = 'Max today: ' + (unit === 'F' ? Math.round(maxWind * 0.621371) + ' mph' : Math.round(maxWind) + ' km/h');

    pressureVal.textContent  = Math.round(current.pressure_msl) + ' hPa';
    pressureDesc.textContent = getPressureDescription(current.pressure_msl);

    // Visibility — find matching hourly index
    var currentHourStr = current.time.substring(0, 13) + ':00';
    var hIdx = hourly.time.findIndex(function(t) { return t.startsWith(currentHourStr); });
    if (hIdx < 0) hIdx = 0;
    var visMet = hourly.visibility[hIdx];
    if (visMet !== undefined) {
      visibilityVal.textContent  = unit === 'F' ? (visMet * 0.000621371).toFixed(1) + ' miles' : formatVisibility(visMet);
      visibilityDesc.textContent = getVisibilityDescription(visMet);
    } else {
      visibilityVal.textContent  = '--';
      visibilityDesc.textContent = 'Data unavailable';
    }

    var uv = daily.uv_index_max[0];
    uvIndexVal.textContent = uv.toFixed(1);
    uvDesc.textContent     = getUVDescription(uv);
    uvBarFill.style.width  = Math.min((uv / 11) * 100, 100) + '%';

    // --- Solar ---
    var sunriseStr  = daily.sunrise[0];
    var sunsetStr   = daily.sunset[0];
    sunSunrise.textContent    = formatLocalTime(sunriseStr, timezone);
    sunSunset.textContent     = formatLocalTime(sunsetStr, timezone);
    sunClouds.textContent     = current.cloud_cover + '%';
    daylightDuration.textContent = 'Total daylight length: ' + getDaylightDuration(sunriseStr, sunsetStr);

    var now        = new Date(current.time);
    var sunriseD   = new Date(sunriseStr);
    var sunsetD    = new Date(sunsetStr);
    var t = 0;
    if (now > sunriseD && now < sunsetD) t = (now - sunriseD) / (sunsetD - sunriseD);
    else if (now >= sunsetD) t = 1;

    var x = (1-t)*(1-t)*20 + 2*(1-t)*t*150 + t*t*280;
    var y = (1-t)*(1-t)*90 + 2*(1-t)*t*10  + t*t*90;
    solarSunNode.setAttribute('transform', 'translate(' + (x-20) + ',' + (y-90) + ')');
    solarArcProgress.style.strokeDasharray  = '340';
    solarArcProgress.style.strokeDashoffset = 340 - (t * 340);
    solarSunNode.style.opacity = (now <= sunriseD || now >= sunsetD) ? '0.3' : '1';

    // --- Forecasts ---
    renderHourlyForecast(hourly, timezone, hIdx, unit);
    renderDailyForecast(daily, timezone, unit);
  }

  function renderHourlyForecast(hourly, timezone, startIdx, unit) {
    hourlyTrack.innerHTML = '';
    var end = Math.min(startIdx + 24, hourly.time.length);
    for (var i = startIdx; i < end; i++) {
      var hourLocal = formatLocalTime(hourly.time[i], timezone);
      var hourVal   = parseInt(hourLocal.split(':')[0]);
      var isDayH    = hourVal > 6 && hourVal < 19;
      var meta      = getWeatherMeta(hourly.weather_code[i], isDayH);
      var temp      = hourly.temperature_2m[i];
      var pop       = hourly.precipitation_probability[i];

      var div = document.createElement('div');
      div.className = 'hourly-item';
      div.innerHTML =
        '<span class="hourly-time">' + hourLocal + '</span>' +
        Components.getWeatherIconSVG(meta.icon, 'hourly-svg') +
        '<span class="hourly-temp">' + Math.round(unit === 'F' ? (temp*9/5+32) : temp) + '\u00b0</span>' +
        '<span class="hourly-pop">' + (pop > 0 ? '\u2614 ' + pop + '%' : '') + '</span>';
      hourlyTrack.appendChild(div);
    }
  }

  function renderDailyForecast(daily, timezone, unit) {
    dailyGrid.innerHTML = '';
    for (var i = 1; i <= 5; i++) {
      var meta    = getWeatherMeta(daily.weather_code[i], true);
      var maxTemp = daily.temperature_2m_max[i];
      var minTemp = daily.temperature_2m_min[i];
      var row = document.createElement('div');
      row.className = 'daily-row';
      row.innerHTML =
        '<span class="daily-day">' + formatLocalDayName(daily.sunrise[i], timezone) + '</span>' +
        Components.getWeatherIconSVG(meta.icon, 'daily-svg') +
        '<div class="daily-summary"><span class="daily-desc">' + meta.description + '</span></div>' +
        '<div class="daily-range">' +
          '<span class="daily-max">' + Math.round(unit === 'F' ? (maxTemp*9/5+32) : maxTemp) + '\u00b0</span>' +
          '<span class="daily-min">' + Math.round(unit === 'F' ? (minTemp*9/5+32) : minTemp) + '\u00b0</span>' +
        '</div>';
      dailyGrid.appendChild(row);
    }
  }

  // ---- Sidebar ----
  function renderFavorites(favorites) {
    favoritesList.innerHTML = '';
    if (!favorites || favorites.length === 0) {
      favoritesList.innerHTML = '<li class="empty-state-text">No favorites added yet.</li>';
      return;
    }
    favorites.forEach(function(city) {
      var li = document.createElement('li');
      li.className = 'location-item reveal-fade-in';
      li.innerHTML =
        '<div class="location-info">' +
          '<span class="location-name">' + city.name + '</span>' +
          '<span class="location-country">' + (city.country || city.countryCode || '') + '</span>' +
        '</div>' +
        '<button class="btn-delete" aria-label="Remove ' + city.name + ' from favorites">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
        '</button>';
      li.addEventListener('click', function(e) {
        if (e.target.closest('.btn-delete')) return;
        if (_onSidebarClick) _onSidebarClick(city);
      });
      li.querySelector('.btn-delete').addEventListener('click', function(e) {
        e.stopPropagation();
        appState.toggleFavorite(city);
        showStatusBanner(city.name + ' removed from favorites', 'info');
      });
      favoritesList.appendChild(li);
    });
  }

  function renderHistory(history) {
    historyList.innerHTML = '';
    if (!history || history.length === 0) {
      historyList.innerHTML = '<li class="empty-state-text">No search history yet.</li>';
      return;
    }
    history.forEach(function(city) {
      var li = document.createElement('li');
      li.className = 'location-item';
      li.innerHTML =
        '<div class="location-info">' +
          '<span class="location-name">' + city.name + '</span>' +
          '<span class="location-country">' + (city.country || city.countryCode || '') + '</span>' +
        '</div>';
      li.addEventListener('click', function() {
        if (_onSidebarClick) _onSidebarClick(city);
      });
      historyList.appendChild(li);
    });
  }

  return {
    showStatusBanner:        showStatusBanner,
    renderTheme:             renderTheme,
    renderSuggestions:       renderSuggestions,
    renderLoadingState:      renderLoadingState,
    renderErrorState:        renderErrorState,
    renderWeatherData:       renderWeatherData,
    renderFavorites:         renderFavorites,
    renderHistory:           renderHistory,
    onSuggestionSelected:    onSuggestionSelected,
    onSidebarLocationClicked:onSidebarLocationClicked
  };

})();
