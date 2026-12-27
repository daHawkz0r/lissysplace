(() => {
  const scriptUrl = 'https://citaprevia.eskedula.es/bussines/widget.js';
  const fallbackUrl = 'https://wa.me/34614751245';
  let widgetPromise = null;
  let opening = false;

  function loadWidget() {
    if (window.EskedulaWidget) return Promise.resolve(window.EskedulaWidget);
    if (widgetPromise) return widgetPromise;

    widgetPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = scriptUrl;
      script.async = true;
      script.onload = () => {
        if (window.EskedulaWidget) {
          resolve(window.EskedulaWidget);
        } else {
          reject(new Error('El widget de citas no se inicializó.'));
        }
      };
      script.onerror = () => reject(new Error('No se pudo cargar el widget de citas.'));
      document.head.appendChild(script);
    });

    return widgetPromise;
  }

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    const trigger = event.target.closest('[data-eskedula-booking]');
    if (!(trigger instanceof HTMLAnchorElement)) return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    if (opening) return;
    opening = true;

    loadWidget()
      .then((widget) => {
        widget.configure({
          slug: 'P3RQHX',
          mode: 'drawer',
          position: 'right'
        });
        widget.open();
      })
      .catch((error) => {
        console.error('No se pudo abrir la agenda online; se abrirá la página de reserva.', error);
        window.location.assign(trigger.href || fallbackUrl);
      })
      .finally(() => {
        opening = false;
      });
  });
})();
