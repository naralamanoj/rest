/**
 * script.js - Main application entry point (no ES modules)
 * All dependencies loaded via plain <script> tags before this file.
 */

(function() {

  var DEFAULT_CITY = { name: 'London', country: 'United Kingdom', countryCode: 'GB', lat: 51.5085, lon: -0.1257 };

  var searchForm          = document.getElementById('search-form');
  var searchInput         = document.getElementById('search-input');
  var searchSuggestions   = document.getElementById('search-suggestions');
  var locationBtn         = document.getElementById('location-btn');
  var initialLocateBtn    = document.getElementById('initial-locate-btn');
  var unitCBtn            = document.getElementById('unit-c-btn');
  var unitFBtn            = document.getElementById('unit-f-btn');
  var themeBtn            = document.getElementById('theme-btn');
  var tabHourly           = document.getElementById('tab-hourly');
  var tabDaily            = document.getElementById('tab-daily');
  var hourlyPanel         = document.getElementById('hourly-panel');
  var dailyPanel          = document.getElementById('daily-panel');
  var clearHistoryBtn     = document.getElementById('clear-history-btn');
  var errorRetryBtn       = document.getElementById('error-retry-btn');
  var autoRefreshCheckbox = document.getElementById('auto-refresh-checkbox');

  var focusedSuggestionIndex = -1;
  var refreshTimer = null;

  // ---- Core load function ----
  function loadWeatherForCity(city) {
    appState.setLoading(true);
    API.fetchWeatherData(city.lat, city.lon)
      .then(function(data) {
        appState.setCurrentWeather(city, data);
      })
      .catch(function(err) {
        console.error('Weather load error:', err);
        appState.setError(err.message || 'REQUEST_FAILED');
        DOM.showStatusBanner('Failed to load weather data', 'error');
      });
  }

  // ---- Geolocation ----
  function handleGeolocation() {
    if (!navigator.geolocation) {
      DOM.showStatusBanner('Geolocation is not supported by your browser', 'error');
      return;
    }
    DOM.showStatusBanner('Detecting your location...', 'info');
    navigator.geolocation.getCurrentPosition(
      function(pos) {
        var lat = pos.coords.latitude;
        var lon = pos.coords.longitude;
        appState.setLoading(true);
        DOM.showStatusBanner('Resolving city name...', 'info');
        API.reverseGeocode(lat, lon).then(function(resolved) {
          loadWeatherForCity({ name: resolved.name, country: resolved.country, countryCode: resolved.countryCode, lat: lat, lon: lon });
          DOM.showStatusBanner('Location loaded', 'success');
        });
      },
      function(err) {
        var msg = 'Could not resolve location';
        if (err.code === 1) msg = 'Location access denied. Please search manually.';
        else if (err.code === 2) msg = 'Coordinates unavailable. Try searching.';
        DOM.showStatusBanner(msg, 'error');
        if (!appState.state.currentWeather) loadWeatherForCity(DEFAULT_CITY);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  }

  // ---- Search ----
  function handleSearchSubmit(e) {
    if (e) e.preventDefault();
    var query = searchInput.value.trim();
    if (!query) { DOM.showStatusBanner('Please enter a city name.', 'error'); return; }
    appState.setLoading(true);
    searchSuggestions.hidden = true;
    API.searchCities(query)
      .then(function(results) {
        if (!results || results.length === 0) { appState.setError('HTTP_ERROR_404'); return; }
        var r = results[0];
        loadWeatherForCity({ name: r.name, country: r.country, countryCode: r.country_code || '', lat: r.latitude, lon: r.longitude });
      })
      .catch(function(err) { appState.setError(err.message || 'REQUEST_FAILED'); });
  }

  var handleTyping = debounce(function(e) {
    var query = e.target.value.trim();
    if (query.length < 2) { appState.setSuggestions([]); return; }
    API.searchCities(query)
      .then(function(results) { appState.setSuggestions(results); })
      .catch(function() {});
  }, 300);

  // ---- Keyboard navigation for suggestions ----
  function handleKeyboardSuggestions(e) {
    var items = searchSuggestions.querySelectorAll('li');
    if (searchSuggestions.hidden || items.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusedSuggestionIndex = (focusedSuggestionIndex + 1) % items.length;
      highlightSuggestion(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusedSuggestionIndex = (focusedSuggestionIndex - 1 + items.length) % items.length;
      highlightSuggestion(items);
    } else if (e.key === 'Enter' && focusedSuggestionIndex >= 0) {
      e.preventDefault();
      items[focusedSuggestionIndex].click();
    } else if (e.key === 'Escape') {
      searchSuggestions.hidden = true;
    }
  }

  function highlightSuggestion(items) {
    items.forEach(function(li, i) {
      if (i === focusedSuggestionIndex) { li.classList.add('focused'); li.focus(); }
      else li.classList.remove('focused');
    });
  }

  // ---- Forecast tabs ----
  function switchForecastTab(type) {
    if (type === 'hourly') {
      tabHourly.classList.add('active');    tabHourly.setAttribute('aria-selected', 'true');
      tabDaily.classList.remove('active');  tabDaily.setAttribute('aria-selected', 'false');
      hourlyPanel.hidden = false;           dailyPanel.hidden = true;
    } else {
      tabDaily.classList.add('active');     tabDaily.setAttribute('aria-selected', 'true');
      tabHourly.classList.remove('active'); tabHourly.setAttribute('aria-selected', 'false');
      dailyPanel.hidden = false;            hourlyPanel.hidden = true;
    }
  }

  // ---- Auto-refresh ----
  function setupAutoRefresh() {
    if (refreshTimer) clearInterval(refreshTimer);
    if (autoRefreshCheckbox.checked) {
      refreshTimer = setInterval(function() {
        var w = appState.state.currentWeather;
        if (w && w.city) loadWeatherForCity(w.city);
      }, 900000);
    }
  }

  // ---- State subscriptions ----
  function setupSubscriptions() {
    appState.subscribe('theme',          function(t)  { DOM.renderTheme(t); });
    appState.subscribe('unit',           function(u)  {
      unitCBtn.classList.toggle('active', u === 'C');
      unitCBtn.setAttribute('aria-pressed', u === 'C');
      unitFBtn.classList.toggle('active', u === 'F');
      unitFBtn.setAttribute('aria-pressed', u === 'F');
    });
    appState.subscribe('favorites',      function(f)  { DOM.renderFavorites(f); });
    appState.subscribe('history',        function(h)  { DOM.renderHistory(h); });
    appState.subscribe('isLoading',      function(l)  { DOM.renderLoadingState(l); });
    appState.subscribe('error',          function(e)  { DOM.renderErrorState(e); });
    appState.subscribe('suggestions',    function(s)  { DOM.renderSuggestions(s); focusedSuggestionIndex = -1; });
    appState.subscribe('currentWeather', function(cw) { DOM.renderWeatherData(cw); });

    // Persist last city
    appState.subscribe('currentWeather', function(cw) {
      if (cw && cw.city) localStorage.setItem('skyline_last_city', JSON.stringify(cw.city));
    });
  }

  // ---- Init ----
  function init() {
    setupSubscriptions();

    searchForm.addEventListener('submit', handleSearchSubmit);
    searchInput.addEventListener('input', handleTyping);
    searchInput.addEventListener('keydown', handleKeyboardSuggestions);

    DOM.onSuggestionSelected(function(city) {
      loadWeatherForCity({ name: city.name, country: city.country || '', countryCode: city.country_code || '', lat: city.latitude || city.lat, lon: city.longitude || city.lon });
    });

    DOM.onSidebarLocationClicked(function(city) { loadWeatherForCity(city); });

    clearHistoryBtn.addEventListener('click', function() {
      appState.clearHistory();
      DOM.showStatusBanner('Search history cleared', 'info');
    });

    locationBtn.addEventListener('click', handleGeolocation);
    initialLocateBtn.addEventListener('click', handleGeolocation);

    errorRetryBtn.addEventListener('click', function() {
      var w = appState.state.currentWeather;
      if (w && w.city) { loadWeatherForCity(w.city); return; }
      var q = searchInput.value.trim();
      if (q) handleSearchSubmit(); else loadWeatherForCity(DEFAULT_CITY);
    });

    unitCBtn.addEventListener('click', function() { appState.setUnit('C'); });
    unitFBtn.addEventListener('click', function() { appState.setUnit('F'); });
    themeBtn.addEventListener('click', function() { appState.toggleTheme(); });
    tabHourly.addEventListener('click', function() { switchForecastTab('hourly'); });
    tabDaily.addEventListener('click',  function() { switchForecastTab('daily'); });
    autoRefreshCheckbox.addEventListener('change', setupAutoRefresh);

    setupAutoRefresh();

    // Boot: restore last city or default
    var saved = localStorage.getItem('skyline_last_city');
    if (saved) {
      try { loadWeatherForCity(JSON.parse(saved)); return; } catch(e) { localStorage.removeItem('skyline_last_city'); }
    }
    loadWeatherForCity(DEFAULT_CITY);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
