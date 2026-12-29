// Shared Floating Quick Navigation Bar (Main Courses, Back, Scroll-to-Top + Progress Line)
(function () {
  'use strict';
  if (window.__sdQuickNavInit) return;
  window.__sdQuickNavInit = true;

  var isHome = /(^|\/)(index\.html)?$/.test(location.pathname);

  var css = [
    'html:not(.sd-auth-ok) .sd-qnav,html:not(.sd-auth-ok) .sd-scroll-bar{display:none!important}',
    '.sd-scroll-bar{position:fixed;top:0;left:0;height:3px;width:0;z-index:9990;',
    'background:linear-gradient(90deg,#38bdf8,#a78bfa,#34d399);pointer-events:none;transition:width .08s linear}',
    '.sd-qnav{position:fixed;right:18px;bottom:18px;z-index:9991;display:flex;align-items:center;gap:6px;',
    'padding:6px 8px;border-radius:999px;border:1px solid rgba(56,189,248,.38);',
    'background:rgba(15,23,46,.88);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);',
    'box-shadow:0 10px 28px rgba(0,0,0,.42);font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}',
    'body.light .sd-qnav{background:rgba(255,255,255,.92);border-color:rgba(2,132,199,.32);',
    'box-shadow:0 10px 26px rgba(15,23,42,.16)}',
    '.sd-qbtn{appearance:none;border:1px solid rgba(148,163,184,.25);background:rgba(30,41,72,.78);',
    'color:#edf2ff;padding:8px 13px;border-radius:999px;font:700 12.5px/1 ui-sans-serif,system-ui,sans-serif;',
    'cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-decoration:none;',
    'transition:transform .15s ease,border-color .15s ease,background .15s ease,opacity .2s ease;white-space:nowrap}',
    'body.light .sd-qbtn{background:#f1f5fc;color:#131c36;border-color:rgba(15,23,42,.14)}',
    '.sd-qbtn:hover{transform:translateY(-2px);border-color:#38bdf8;background:rgba(56,189,248,.18)}',
    'body.light .sd-qbtn:hover{background:#e0f2fe;border-color:#0284c7}',
    '.sd-qbtn.home{background:linear-gradient(135deg,#38bdf8,#a78bfa);color:#081020;border-color:transparent}',
    '.sd-qbtn.home:hover{filter:brightness(1.06);background:linear-gradient(135deg,#38bdf8,#a78bfa)}',
    '.sd-qbtn.top{display:none}',
    '.sd-qbtn.top.show{display:inline-flex}',
    '@media(max-width:560px){',
    '.sd-qnav{right:10px;bottom:10px;padding:5px 6px;gap:4px}',
    '.sd-qbtn{padding:7px 10px;font-size:11.5px}',
    '}'
  ].join('');

  var style = document.createElement('style');
  style.id = 'sd-qnav-css';
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  function mount() {
    if (document.querySelector('.sd-qnav')) return;

    var bar = document.createElement('div');
    bar.className = 'sd-scroll-bar';
    document.body.appendChild(bar);

    var nav = document.createElement('nav');
    nav.className = 'sd-qnav';
    nav.setAttribute('aria-label', 'Quick Navigation');

    if (!isHome) {
      var back = document.createElement('button');
      back.type = 'button';
      back.className = 'sd-qbtn';
      back.title = 'Go back to previous screen';
      back.innerHTML = '← <span>Back</span>';
      back.addEventListener('click', function () {
        var sameOrigin = false;
        try {
          sameOrigin = document.referrer && new URL(document.referrer).origin === location.origin;
        } catch (e) { sameOrigin = false; }
        if (history.length > 1 && sameOrigin) {
          history.back();
        } else {
          location.href = 'index.html';
        }
      });
      nav.appendChild(back);

      var home = document.createElement('a');
      home.className = 'sd-qbtn home';
      home.href = 'index.html';
      home.title = 'Main Courses (Alt+H)';
      home.innerHTML = '🏠 <span>Courses</span>';
      nav.appendChild(home);
    }

    var topBtn = document.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'sd-qbtn top';
    topBtn.title = 'Scroll to top (Alt+T)';
    topBtn.innerHTML = '↑ <span class="sd-pct">Top</span>';
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    nav.appendChild(topBtn);

    document.body.appendChild(nav);

    var pctEl = topBtn.querySelector('.sd-pct');
    function onScroll() {
      var doc = document.documentElement;
      var y = window.scrollY || doc.scrollTop || 0;
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      var pct = Math.min(100, Math.max(0, Math.round((y / max) * 100)));
      bar.style.width = pct + '%';
      if (y > 160) {
        topBtn.classList.add('show');
        if (pctEl) pctEl.textContent = pct + '%';
      } else {
        topBtn.classList.remove('show');
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    document.addEventListener('keydown', function (e) {
      if (!e.altKey) return;
      var k = (e.key || '').toLowerCase();
      if (k === 't') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (k === 'h' && !isHome) {
        e.preventDefault();
        location.href = 'index.html';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
