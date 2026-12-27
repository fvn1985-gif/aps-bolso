import { CONFIG } from './data/aps-data.js';

const STORAGE_KEY = 'aps_bolso_anon_metrics_v1';
const INSTALL_FLAG_KEY = 'aps_bolso_pwa_install_tracked_v1';

// Allowlist fechada: qualquer chave fora daqui é descartada por construção.
// Impossível enviar texto SOAP, sinais vitais, queixas, códigos digitados ou PII.
const EVENT_ALLOWLIST = {
  app_open: ['utm_source', 'utm_medium', 'utm_campaign', 'referrer_host', 'display_mode', 'ts_day'],
  care_line_open: ['care_line', 'ts_day'],
  soap_generated: ['care_line', 'profile', 'ts_day'],
  soap_copied: ['care_line', 'ts_day'],
  pwa_installed: ['method', 'ts_day']
};

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sanitizeToken(value, maxLen = 64) {
  if (typeof value !== 'string') return '';
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '_')
    .slice(0, maxLen);
}

function getDisplayMode() {
  try {
    if (typeof window === 'undefined') return 'browser';
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return 'standalone';
    if (window.navigator && window.navigator.standalone === true) return 'standalone';
  } catch {
    // ignore
  }
  return 'browser';
}

function getReferrerHost() {
  try {
    if (typeof document === 'undefined' || !document.referrer) return 'direct';
    const refUrl = new URL(document.referrer);
    if (typeof window !== 'undefined' && refUrl.origin === window.location.origin) return 'internal';
    return sanitizeToken(refUrl.hostname, 80) || 'direct';
  } catch {
    return 'direct';
  }
}

function getUtmParams() {
  try {
    if (typeof window === 'undefined') return { utm_source: '', utm_medium: '', utm_campaign: '' };
    const params = new URLSearchParams(window.location.search);
    return {
      utm_source: sanitizeToken(params.get('utm_source') || '', 48),
      utm_medium: sanitizeToken(params.get('utm_medium') || '', 48),
      utm_campaign: sanitizeToken(params.get('utm_campaign') || '', 64)
    };
  } catch {
    return { utm_source: '', utm_medium: '', utm_campaign: '' };
  }
}

export function buildSafePayload(eventName, rawProps = {}) {
  const allowedKeys = EVENT_ALLOWLIST[eventName];
  if (!allowedKeys) return null;

  const props = { ts_day: getTodayIso() };
  for (const key of allowedKeys) {
    if (key === 'ts_day') continue;
    const val = rawProps[key];
    if (typeof val === 'string' && val.trim() !== '') {
      props[key] = sanitizeToken(val, 80);
    }
  }

  return { event: eventName, props };
}

function loadLocalMetrics() {
  try {
    if (typeof localStorage === 'undefined') return { total: {}, byDay: {}, lastEvents: [] };
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { total: {}, byDay: {}, lastEvents: [] };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { total: {}, byDay: {}, lastEvents: [] };
    return {
      total: parsed.total && typeof parsed.total === 'object' ? parsed.total : {},
      byDay: parsed.byDay && typeof parsed.byDay === 'object' ? parsed.byDay : {},
      lastEvents: Array.isArray(parsed.lastEvents) ? parsed.lastEvents : []
    };
  } catch {
    return { total: {}, byDay: {}, lastEvents: [] };
  }
}

function saveLocalMetric(payload) {
  try {
    if (typeof localStorage === 'undefined') return;
    const data = loadLocalMetrics();
    const day = payload.props.ts_day;

    data.total[payload.event] = (data.total[payload.event] || 0) + 1;
    if (!data.byDay[day]) data.byDay[day] = {};
    data.byDay[day][payload.event] = (data.byDay[day][payload.event] || 0) + 1;
    data.lastEvents.push(payload);
    if (data.lastEvents.length > 50) {
      data.lastEvents = data.lastEvents.slice(-50);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

function sendRemote(payload) {
  const cfg = CONFIG.telemetry || {};
  if (!cfg.enabled) return;
  if (typeof window === 'undefined') return;

  // Endpoint próprio (JSON POST via sendBeacon ou fetch keepalive)
  if (cfg.endpoint) {
    try {
      const body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        const blob = new Blob([body], { type: 'application/json' });
        const queued = navigator.sendBeacon(cfg.endpoint, blob);
        if (queued) return;
      }
      fetch(cfg.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
        mode: 'cors'
      }).catch(() => {
        // falha silenciosa offline
      });
    } catch {
      // falha silenciosa offline
    }
  }

  // Coletor compatível com GoatCounter (pixel GET anônimo, sem cookies)
  if (cfg.goatcounterUrl) {
    try {
      const base = cfg.goatcounterUrl.replace(/\/+$/, '');
      const eventPath = `/event/${payload.event}${payload.props.care_line ? `/${payload.props.care_line}` : ''}`;
      const query = new URLSearchParams({
        p: eventPath,
        t: payload.event,
        e: 'true',
        rnd: String(Math.floor(Math.random() * 1e9))
      });
      if (payload.props.utm_source) query.set('r', `utm:${payload.props.utm_source}`);
      fetch(`${base}/count?${query.toString()}`, {
        method: 'GET',
        mode: 'no-cors',
        keepalive: true
      }).catch(() => {
        // falha silenciosa offline
      });
    } catch {
      // falha silenciosa offline
    }
  }
}

export function trackEvent(eventName, rawProps = {}) {
  const cfg = CONFIG.telemetry || {};
  if (cfg.enabled === false) return null;

  const payload = buildSafePayload(eventName, rawProps);
  if (!payload) return null;

  saveLocalMetric(payload);
  sendRemote(payload);
  return payload;
}

export function trackAppOpen() {
  const utm = getUtmParams();
  return trackEvent('app_open', {
    utm_source: utm.utm_source,
    utm_medium: utm.utm_medium,
    utm_campaign: utm.utm_campaign,
    referrer_host: getReferrerHost(),
    display_mode: getDisplayMode()
  });
}

export function trackCareLineOpen(careLineId) {
  return trackEvent('care_line_open', { care_line: careLineId });
}

export function trackSoapGenerated(careLineId, profileId) {
  return trackEvent('soap_generated', { care_line: careLineId, profile: profileId });
}

export function trackSoapCopied(careLineId) {
  return trackEvent('soap_copied', { care_line: careLineId });
}

export function trackPwaInstalled(method) {
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem(INSTALL_FLAG_KEY) === 'true') {
      return null;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(INSTALL_FLAG_KEY, 'true');
    }
  } catch {
    // ignore
  }
  return trackEvent('pwa_installed', { method });
}

export function getTelemetrySummary() {
  return loadLocalMetrics();
}

export function resetTelemetrySummary() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(INSTALL_FLAG_KEY);
    }
  } catch {
    // ignore
  }
}

export function initTelemetry() {
  if (typeof window === 'undefined') return;

  window.__apsTelemetry = {
    getSummary: getTelemetrySummary,
    reset: resetTelemetrySummary
  };

  trackAppOpen();

  window.addEventListener('appinstalled', () => {
    trackPwaInstalled('appinstalled_event');
  });

  if (getDisplayMode() === 'standalone') {
    trackPwaInstalled('standalone_detected');
  }
}
