/**
 * js/state.js - Centralized State Management (no ES modules)
 */

var appState = (function() {

  var state = {
    theme:          localStorage.getItem('skyline_theme') || 'dark',
    unit:           localStorage.getItem('skyline_unit')  || 'C',
    favorites:      JSON.parse(localStorage.getItem('skyline_favorites') || '[]'),
    history:        JSON.parse(localStorage.getItem('skyline_history')   || '[]'),
    currentWeather: null,
    isLoading:      false,
    error:          null,
    suggestions:    []
  };

  var subscribers = {};

  function subscribe(key, callback) {
    if (!subscribers[key]) subscribers[key] = [];
    subscribers[key].push(callback);
    callback(state[key]); // fire immediately with current value
  }

  function notify(key) {
    if (subscribers[key]) {
      subscribers[key].forEach(function(cb) { cb(state[key]); });
    }
  }

  function set(key, value) {
    state[key] = value;
    notify(key);
  }

  function toggleTheme() {
    var t = state.theme === 'dark' ? 'light' : 'dark';
    state.theme = t;
    localStorage.setItem('skyline_theme', t);
    notify('theme');
  }

  function setUnit(u) {
    if (u !== 'C' && u !== 'F') return;
    state.unit = u;
    localStorage.setItem('skyline_unit', u);
    notify('unit');
    if (state.currentWeather) notify('currentWeather');
  }

  function setLoading(val) {
    state.isLoading = val;
    notify('isLoading');
    if (val) { state.error = null; notify('error'); }
  }

  function setError(msg) {
    state.error = msg;
    notify('error');
    if (msg) { state.isLoading = false; notify('isLoading'); }
  }

  function setCurrentWeather(cityMeta, weatherData) {
    addToHistory(cityMeta);
    state.currentWeather = { city: cityMeta, data: weatherData };
    state.error = null;
    state.isLoading = false;
    notify('isLoading');
    notify('currentWeather');
    notify('favorites');
  }

  function setSuggestions(list) {
    state.suggestions = list;
    notify('suggestions');
  }

  function addToHistory(city) {
    var h = state.history.filter(function(i) {
      return !(i.lat === city.lat && i.lon === city.lon);
    });
    h.unshift(city);
    if (h.length > 5) h = h.slice(0, 5);
    state.history = h;
    localStorage.setItem('skyline_history', JSON.stringify(h));
    notify('history');
  }

  function clearHistory() {
    state.history = [];
    localStorage.removeItem('skyline_history');
    notify('history');
  }

  function toggleFavorite(city) {
    var idx = state.favorites.findIndex(function(i) {
      return i.lat === city.lat && i.lon === city.lon;
    });
    if (idx === -1) state.favorites.push(city);
    else state.favorites.splice(idx, 1);
    localStorage.setItem('skyline_favorites', JSON.stringify(state.favorites));
    notify('favorites');
    notify('currentWeather');
  }

  function isFavorite(lat, lon) {
    var t = 0.001;
    return state.favorites.some(function(i) {
      return Math.abs(i.lat - lat) < t && Math.abs(i.lon - lon) < t;
    });
  }

  return {
    state: state,
    subscribe: subscribe,
    notify: notify,
    toggleTheme: toggleTheme,
    setUnit: setUnit,
    setLoading: setLoading,
    setError: setError,
    setCurrentWeather: setCurrentWeather,
    setSuggestions: setSuggestions,
    clearHistory: clearHistory,
    toggleFavorite: toggleFavorite,
    isFavorite: isFavorite
  };

})();
