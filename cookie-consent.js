(() => {
  const consentKey = 'lissysplace.analyticsConsent.v1';
  const containerId = 'GTM-KXJ7VPQH';
  const banner = document.querySelector('#cookie-consent');
  const settingsForm = document.querySelector('#cookie-consent-settings');
  const analyticsCheckbox = document.querySelector('#cookie-analytics');
  const status = document.querySelector('#cookie-consent-status');
  const settingsButton = document.querySelector('[data-cookie-configure]');
  let analyticsAllowed = false;
  let gtmRequested = false;

  if (
    !(banner instanceof HTMLElement) ||
    !(settingsForm instanceof HTMLFormElement) ||
    !(analyticsCheckbox instanceof HTMLInputElement) ||
    !(status instanceof HTMLElement) ||
    !(settingsButton instanceof HTMLButtonElement)
  ) {
    console.error('No se pudo inicializar el panel de consentimiento de cookies.');
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500
  });

  function loadTagManager() {
    if (gtmRequested) return;

    gtmRequested = true;
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(containerId)}`;
    script.onerror = () => {
      gtmRequested = false;
      console.error('No se pudo cargar Google Tag Manager.');
    };
    document.head.appendChild(script);
  }

  function setAnalyticsConsent(allowed) {
    analyticsAllowed = allowed;
    window.gtag('consent', 'update', {
      analytics_storage: allowed ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });

    if (allowed) loadTagManager();
  }

  function saveConsent(allowed) {
    let preferenceSaved = true;
    try {
      window.localStorage.setItem(consentKey, allowed ? 'granted' : 'denied');
      status.textContent = '';
    } catch (error) {
      preferenceSaved = false;
      console.error('No se pudo guardar la preferencia de cookies.', error);
      status.textContent = 'No se pudo guardar tu preferencia. Se aplicará solo durante esta visita.';
    }

    setAnalyticsConsent(allowed);
    banner.hidden = preferenceSaved;
  }

  function openBanner() {
    banner.hidden = false;
    analyticsCheckbox.checked = analyticsAllowed;
    settingsForm.hidden = true;
    settingsButton.setAttribute('aria-expanded', 'false');
  }

  banner.querySelector('[data-cookie-accept]')?.addEventListener('click', () => saveConsent(true));
  banner.querySelector('[data-cookie-reject]')?.addEventListener('click', () => saveConsent(false));
  banner.querySelector('[data-cookie-close]')?.addEventListener('click', () => {
    banner.hidden = true;
  });
  settingsButton.addEventListener('click', () => {
    settingsForm.hidden = !settingsForm.hidden;
    settingsButton.setAttribute('aria-expanded', String(!settingsForm.hidden));
    if (!settingsForm.hidden) analyticsCheckbox.focus();
  });

  settingsForm.addEventListener('submit', (event) => {
    event.preventDefault();
    saveConsent(analyticsCheckbox.checked);
  });

  document.querySelectorAll('[data-cookie-preferences]').forEach((button) => {
    button.addEventListener('click', () => {
      openBanner();
      banner.querySelector('[data-cookie-accept]')?.focus();
    });
  });

  document.addEventListener('click', (event) => {
    if (!analyticsAllowed || !(event.target instanceof Element)) return;

    const link = event.target.closest('a[href]');
    if (!(link instanceof HTMLAnchorElement)) return;

    const hostname = new URL(link.href, window.location.href).hostname;
    let eventName = null;
    if (hostname === 'wa.me') {
      eventName = 'whatsapp_click';
    } else if (
      hostname === 'maps.app.goo.gl' ||
      hostname === 'maps.google.com' ||
      (hostname === 'www.google.com' && link.pathname.startsWith('/maps'))
    ) {
      eventName = 'maps_click';
    } else if (hostname === 'www.instagram.com' || hostname === 'instagram.com') {
      eventName = 'instagram_click';
    }

    if (eventName) window.dataLayer.push({ event: eventName });
  });

  let savedConsent = null;
  try {
    savedConsent = window.localStorage.getItem(consentKey);
  } catch (error) {
    console.error('No se pudo leer la preferencia de cookies guardada.', error);
  }

  if (savedConsent === 'granted') {
    setAnalyticsConsent(true);
    banner.hidden = true;
  } else if (savedConsent === 'denied') {
    setAnalyticsConsent(false);
    banner.hidden = true;
  } else {
    banner.hidden = false;
  }
})();
