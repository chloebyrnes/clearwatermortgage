(function () {
  var root = document.documentElement;
  var KEY = 'cm-accessibility';
  var SIZES = [100, 115, 130, 150];
  var OPTIONS = [
    ['contrast', 'High contrast'],
    ['links', 'Highlight links'],
    ['spacing', 'More text spacing'],
    ['font', 'Simpler font']
  ];
  var state = { size: 0 };

  try {
    state = Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {});
  } catch (e) {}
  if (!SIZES[state.size]) state.size = 0;

  var css = document.createElement('style');
  css.textContent = `
    html.am-contrast { --deep: #000; --blue: #00337a; --shallow: #fff; --ink: #000; }
    html.am-contrast footer { color: #fff; }
    html.am-links main a, html.am-links header a { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 3px; }
    html.am-links main a:not(.btn), html.am-links footer a { background: #ffe36e; color: #000; padding: 0 .2em; }
    html.am-spacing body { line-height: 1.9; letter-spacing: .06em; word-spacing: .14em; }
    html.am-font body, html.am-font h1, html.am-font h2 { font-family: Verdana, Arial, sans-serif; }
    a, p, li, h1, h2, h3 { overflow-wrap: anywhere; }
    html[style*="font-size"] .id, html.am-spacing .id, html.am-font .id { white-space: normal; }
    @media (max-width: 1420px) { footer { padding-bottom: 96px !important; } }
    .am { position: fixed; left: 16px; bottom: 16px; z-index: 1000; font: 700 16px/1.3 Arial, sans-serif; letter-spacing: normal; word-spacing: normal; }
    .am button { font: inherit; cursor: pointer; }
    .am button:focus-visible, .am a:focus-visible { outline: 3px solid #f6c453; outline-offset: 2px; box-shadow: 0 0 0 2px #0b3a53; }
    .am-open { display: block; width: 54px; height: 54px; padding: 0; border: 3px solid #fff; border-radius: 50%; background: #1b6ea8; box-shadow: 0 1px 6px rgba(11, 58, 83, .55); }
    .am-open svg { display: block; width: 30px; height: 30px; margin: auto; }
    .am-panel { position: absolute; left: 0; bottom: 66px; width: min(290px, calc(100vw - 32px)); max-height: calc(100vh - 110px); overflow: auto; padding: 16px; border: 2px solid #0b3a53; border-radius: 6px; background: #fff; color: #0b3a53; }
    .am-panel[hidden] { display: none; }
    .am-title { margin: 0 0 12px; font-size: 18px; }
    .am-size { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
    .am-size button { width: 44px; height: 44px; }
    .am-panel button { border: 2px solid #1b6ea8; border-radius: 4px; background: #fff; color: #0b3a53; }
    .am-panel button[aria-pressed="true"] { background: #0b3a53; border-color: #0b3a53; color: #fff; }
    .am-wide { display: block; width: 100%; min-height: 44px; margin-top: 8px; padding: 8px 12px; text-align: left; }
    .am-panel a { display: inline-block; margin-top: 14px; color: #1b6ea8; }
    @media print { .am { display: none; } }
  `;
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.className = 'am';
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', 'Accessibility menu');
  box.innerHTML =
    '<button type="button" class="am-open" aria-expanded="false" aria-controls="am-panel" aria-label="Accessibility menu">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4" r="1.6" fill="#fff"/><path d="M4.5 8.5 12 10l7.5-1.5M12 10v5M12 15l-3.5 6M12 15l3.5 6"/></svg></button>' +
    '<div class="am-panel" id="am-panel" hidden>' +
    '<p class="am-title">Accessibility menu</p>' +
    '<div class="am-size"><button type="button" data-step="-1" aria-label="A- smaller text">A-</button>' +
    '<span aria-live="polite">Text size <span class="am-value"></span></span>' +
    '<button type="button" data-step="1" aria-label="A+ larger text">A+</button></div>' +
    OPTIONS.map(function (o) {
      return '<button type="button" class="am-wide" data-option="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>';
    }).join('') +
    '<button type="button" class="am-wide" data-reset>Reset</button>' +
    '<a href="disclosures.html#accessibility">Accessibility statement</a></div>';
  document.body.appendChild(box);

  var toggle = box.querySelector('.am-open');
  var panel = box.querySelector('.am-panel');

  function apply() {
    root.style.fontSize = state.size ? SIZES[state.size] + '%' : '';
    box.querySelector('.am-value').textContent = SIZES[state.size] + '%';
    OPTIONS.forEach(function (o) {
      root.classList.toggle('am-' + o[0], !!state[o[0]]);
      box.querySelector('[data-option="' + o[0] + '"]').setAttribute('aria-pressed', String(!!state[o[0]]));
    });
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function show(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', function () {
    show(panel.hidden);
  });

  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.step) state.size = Math.min(SIZES.length - 1, Math.max(0, state.size + Number(b.dataset.step)));
    else if (b.dataset.option) state[b.dataset.option] = !state[b.dataset.option];
    else state = { size: 0 };
    apply();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) {
      show(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', function (e) {
    if (!box.contains(e.target)) show(false);
  });

  apply();
})();
