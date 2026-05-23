/**
 * js/api.js - API service (no ES modules)
 */

var API = (function() {

  var GEO_BASE  = 'https://geocoding-api.open-meteo.com/v1';
  var FORE_BASE = 'https://api.open-meteo.com/v1';

  function fetchWithTimeout(url, options, timeout, retries) {
    if (timeout  === undefined) timeout  = 8000;
    if (retries  === undefined) retries  = 2;
    if (!options) options = {};

    if (navigator.onLine === false) {
      return Promise.reject(new Error('OFFLINE'));
    }

    function attempt(n) {
      var controller = new AbortController();
      var timer = setTimeout(function() { controller.abort(); }, timeout);

      return fetch(url, Object.assign({}, options, {
        signal: controller.signal,
        headers: Object.assign({ 'Accept': 'application/json' }, options.headers || {})
      })).then(function(res) {
        clearTimeout(timer);
        if (!res.ok) {
          if (res.status === 429) throw new Error('RATE_LIMIT');
          throw new Error('HTTP_ERROR_' + res.status);
        }
        return res;
      }).catch(function(err) {
        clearTimeout(timer);
        var isAbort = err.name === 'AbortError';
        var isRetryable = isAbort || (!err.message.startsWith('HTTP_ERROR') && err.message !== 'RATE_LIMIT');
        if (n >= retries || !isRetryable) {
          if (isAbort) throw new Error('TIMEOUT');
          throw err;
        }
        return new Promise(function(res) { setTimeout(res, Math.pow(2, n) * 1000); })
          .then(function() { return attempt(n + 1); });
      });
    }

    return attempt(0);
  }

  function searchCities(query) {
    if (!query || query.trim().length < 2) return Promise.resolve([]);
    var url = GEO_BASE + '/search?name=' + encodeURIComponent(query.trim()) + '&count=6&language=en&format=json';
    return fetchWithTimeout(url, {}, 5000, 1)
      .then(function(r) { return r.json(); })
      .then(function(d) { return d.results || []; });
  }

  function reverseGeocode(lat, lon) {
    var url = 'https://nominatim.openstreetmap.org/reverse?lat=' + lat + '&lon=' + lon + '&format=json&accept-language=en';
    return fetchWithTimeout(url, { headers: { 'User-Agent': 'SkylineWeatherDashboard/1.0' } }, 4000, 0)
      .then(function(r) { return r.json(); })
      .then(function(d) {
        if (d && d.address) {
          var name = d.address.city || d.address.town || d.address.village ||
                     d.address.suburb || d.address.county || 'Current Location';
          return {
            name: name,
            country: d.address.country || '',
            countryCode: d.address.country_code ? d.address.country_code.toUpperCase() : ''
          };
        }
        return { name: 'Current Location', country: '', countryCode: '' };
      })
      .catch(function() {
        return { name: 'Current Location', country: '', countryCode: '' };
      });
  }

  function fetchWeatherData(lat, lon) {
    var params = [
      'latitude=' + lat,
      'longitude=' + lon,
      'current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m',
      'hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,visibility,precipitation_probability',
      'daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,wind_speed_10m_max',
      'timezone=auto'
    ].join('&');

    return fetchWithTimeout(FORE_BASE + '/forecast?' + params, {}, 8000, 2)
      .then(function(r) { return r.json(); })
      .then(function(d) {
        if (!d || !d.current || !d.daily || !d.hourly) throw new Error('INVALID_API_RESPONSE');
        return d;
      });
  }

  return { searchCities: searchCities, reverseGeocode: reverseGeocode, fetchWeatherData: fetchWeatherData };

})();
