/**
 * js/components.js - SVG weather icons (no ES modules)
 */

var Components = (function() {

  var styles = '<style>' +
    '.sun{transform-origin:12px 12px;animation:sun-spin 12s linear infinite}' +
    '.sun-rays{transform-origin:12px 12px;animation:sun-spin 24s linear infinite}' +
    '.cloud-main{animation:cloud-float 4s ease-in-out infinite}' +
    '.cloud-back{animation:cloud-float-back 6s ease-in-out infinite}' +
    '.rain-drop-1{animation:rain-fall 1.2s linear infinite;animation-delay:.1s}' +
    '.rain-drop-2{animation:rain-fall 1.2s linear infinite;animation-delay:.5s}' +
    '.rain-drop-3{animation:rain-fall 1.2s linear infinite;animation-delay:.9s}' +
    '.snow-flake-1{transform-origin:8px 16px;animation:snow-drift 2s linear infinite}' +
    '.snow-flake-2{transform-origin:12px 16px;animation:snow-drift 2s linear infinite;animation-delay:.7s}' +
    '.snow-flake-3{transform-origin:16px 16px;animation:snow-drift 2s linear infinite;animation-delay:1.4s}' +
    '.lightning{animation:light-flash 2.5s infinite ease-in-out}' +
    '.fog-line-1{animation:fog-shift 3s ease-in-out infinite}' +
    '.fog-line-2{animation:fog-shift 3s ease-in-out infinite;animation-delay:1s}' +
    '.moon{transform-origin:12px 12px;animation:moon-rock 5s ease-in-out infinite}' +
    '@keyframes sun-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}' +
    '@keyframes cloud-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.5px)}}' +
    '@keyframes cloud-float-back{0%,100%{transform:translate(0,0)}50%{transform:translate(1px,-1px)}}' +
    '@keyframes rain-fall{0%{transform:translateY(-4px);opacity:0}30%{opacity:1}90%{opacity:.8}100%{transform:translateY(6px);opacity:0}}' +
    '@keyframes snow-drift{0%{transform:translateY(-4px) rotate(0);opacity:0}30%{opacity:1}100%{transform:translateY(6px) rotate(360deg);opacity:0}}' +
    '@keyframes light-flash{0%,90%,94%,98%,100%{opacity:.1;fill:#64748b}92%,96%{opacity:1;fill:#fbbf24}}' +
    '@keyframes fog-shift{0%,100%{transform:translateX(0)}50%{transform:translateX(2px)}}' +
    '@keyframes moon-rock{0%,100%{transform:rotate(0)}50%{transform:rotate(8deg)}}' +
    '</style>';

  function getWeatherIconSVG(iconName, customClass) {
    if (!customClass) customClass = '';
    var wrap = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="' + customClass + '">' + styles;

    switch (iconName) {
      case 'clear-day':
        return wrap +
          '<circle cx="12" cy="12" r="5" fill="#f59e0b" stroke="#d97706" class="sun"/>' +
          '<g stroke="#d97706" class="sun-rays"><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>' +
          '<line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>' +
          '<line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>' +
          '<line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></g></svg>';

      case 'clear-night':
        return wrap +
          '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="#93c5fd" stroke="#60a5fa" class="moon"/></svg>';

      case 'partly-cloudy':
        return wrap +
          '<g class="sun-rays"><circle cx="16" cy="8" r="3" fill="#f59e0b" stroke="#d97706"/>' +
          '<line x1="16" y1="1" x2="16" y2="2" stroke="#d97706"/><line x1="16" y1="14" x2="16" y2="15" stroke="#d97706"/>' +
          '<line x1="9" y1="8" x2="10" y2="8" stroke="#d97706"/><line x1="22" y1="8" x2="23" y2="8" stroke="#d97706"/></g>' +
          '<path d="M20 17.58A3 3 0 0 0 19 12h-1.26a5 5 0 1 0-9.5 2.24A3 3 0 0 0 7.5 20H17a3 3 0 0 0 3-2.42z" fill="#cbd5e1" stroke="#475569" class="cloud-main"/></svg>';

      case 'partly-cloudy-night':
        return wrap +
          '<path d="M18 9.5a5 5 0 0 1-5.5-5.5 4 4 0 0 0 5.5 5.5z" fill="#93c5fd" stroke="#60a5fa" class="moon"/>' +
          '<path d="M20 17.58A3 3 0 0 0 19 12h-1.26a5 5 0 1 0-9.5 2.24A3 3 0 0 0 7.5 20H17a3 3 0 0 0 3-2.42z" fill="#94a3b8" stroke="#475569" class="cloud-main"/></svg>';

      case 'cloudy':
        return wrap +
          '<path d="M16 14a3 3 0 0 0 0-6h-.82a4.5 4.5 0 0 0-8.38 1.9A3 3 0 0 0 5 16h11a3 3 0 0 0 0-2z" fill="#94a3b8" stroke="#475569" class="cloud-back" opacity="0.7"/>' +
          '<path d="M19 16.5a2.5 2.5 0 0 0-1.85-2.4A4 4 0 0 0 9.5 12h-.8A3.5 3.5 0 0 0 5.5 19H16.5a2.5 2.5 0 0 0 2.5-2.5z" fill="#cbd5e1" stroke="#334155" class="cloud-main"/></svg>';

      case 'fog':
        return wrap +
          '<path d="M17 12a3 3 0 0 0 0-6h-.82a4.5 4.5 0 0 0-8.38 1.9A3 3 0 0 0 6 14h11a3 3 0 0 0 0-2z" fill="#cbd5e1" stroke="#64748b" opacity="0.6"/>' +
          '<line x1="4" y1="16" x2="20" y2="16" stroke="#94a3b8" stroke-width="2" class="fog-line-1"/>' +
          '<line x1="6" y1="19" x2="18" y2="19" stroke="#64748b" stroke-width="2" class="fog-line-2"/></svg>';

      case 'drizzle':
        return wrap +
          '<path d="M19 13.5a2.5 2.5 0 0 0-1.85-2.4A4 4 0 0 0 9.5 9h-.8A3.5 3.5 0 0 0 5.5 16H16.5a2.5 2.5 0 0 0 2.5-2.5z" fill="#94a3b8" stroke="#475569" class="cloud-main"/>' +
          '<line x1="8" y1="18" x2="8" y2="20" stroke="#60a5fa" stroke-width="1.5" class="rain-drop-1"/>' +
          '<line x1="12" y1="18" x2="12" y2="20" stroke="#60a5fa" stroke-width="1.5" class="rain-drop-2"/>' +
          '<line x1="16" y1="18" x2="16" y2="20" stroke="#60a5fa" stroke-width="1.5" class="rain-drop-3"/></svg>';

      case 'rain':
      case 'showers':
        return wrap +
          '<path d="M19 13.5a2.5 2.5 0 0 0-1.85-2.4A4 4 0 0 0 9.5 9h-.8A3.5 3.5 0 0 0 5.5 16H16.5a2.5 2.5 0 0 0 2.5-2.5z" fill="#475569" stroke="#334155" class="cloud-main"/>' +
          '<line x1="8" y1="18" x2="6" y2="22" stroke="#3b82f6" stroke-width="2.5" class="rain-drop-1"/>' +
          '<line x1="12" y1="18" x2="10" y2="22" stroke="#3b82f6" stroke-width="2.5" class="rain-drop-2"/>' +
          '<line x1="16" y1="18" x2="14" y2="22" stroke="#3b82f6" stroke-width="2.5" class="rain-drop-3"/></svg>';

      case 'snow':
      case 'sleet':
        return wrap +
          '<path d="M19 13.5a2.5 2.5 0 0 0-1.85-2.4A4 4 0 0 0 9.5 9h-.8A3.5 3.5 0 0 0 5.5 16H16.5a2.5 2.5 0 0 0 2.5-2.5z" fill="#e2e8f0" stroke="#94a3b8" class="cloud-main"/>' +
          '<g stroke="#38bdf8" stroke-width="1.5">' +
          '<path d="M8 17v2 M7 18h2" class="snow-flake-1"/>' +
          '<path d="M12 17v2 M11 18h2" class="snow-flake-2"/>' +
          '<path d="M16 17v2 M15 18h2" class="snow-flake-3"/></g></svg>';

      case 'thunderstorm':
        return wrap +
          '<path d="M19 13.5a2.5 2.5 0 0 0-1.85-2.4A4 4 0 0 0 9.5 9h-.8A3.5 3.5 0 0 0 5.5 16H16.5a2.5 2.5 0 0 0 2.5-2.5z" fill="#1e293b" stroke="#0f172a" class="cloud-main"/>' +
          '<polygon points="13 15 9 19 12 19 11 23 16 18 13 18" fill="#f59e0b" stroke="none" class="lightning"/></svg>';

      case 'thunderstorm-hail':
        return wrap +
          '<path d="M19 13.5a2.5 2.5 0 0 0-1.85-2.4A4 4 0 0 0 9.5 9h-.8A3.5 3.5 0 0 0 5.5 16H16.5a2.5 2.5 0 0 0 2.5-2.5z" fill="#1e293b" stroke="#0f172a" class="cloud-main"/>' +
          '<polygon points="12 14 9 18 11 18 10 21 14 17 12 17" fill="#f59e0b" stroke="none" class="lightning"/>' +
          '<circle cx="8" cy="22" r="1" fill="#e2e8f0" stroke="none" class="rain-drop-1"/>' +
          '<circle cx="15" cy="22" r="1" fill="#e2e8f0" stroke="none" class="rain-drop-3"/></svg>';

      default:
        return wrap +
          '<path d="M19 16.5A2.5 2.5 0 0 0 16.5 14H16c0-3.5-3.5-5-6-5a5 5 0 0 0-4.5 5h-.5A2.5 2.5 0 0 0 2.5 16.5" fill="#cbd5e1" stroke="#475569"/></svg>';
    }
  }

  return { getWeatherIconSVG: getWeatherIconSVG };

})();
