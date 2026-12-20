/* syukoc.net 計測イベント（見た目には影響しません） */
(function () {
  function send(name, params) {
    if (typeof gtag === 'function') {
      params = params || {};
      params.page_path = location.pathname;
      gtag('event', name, params);
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('lin.ee') !== -1) {
      send('line_click', { link_url: a.href });
    } else if (/(^|\/)contact\/?($|[?#])/.test(href) || a.classList.contains('consult-fixed')) {
      send('contact_click', { link_url: a.href });
    }
  }, true);
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (form && form.tagName === 'FORM') {
      send('form_submit', { form_action: form.action || '' });
    }
  }, true);
})();
