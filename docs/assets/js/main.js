// Comportamiento del sitio (reemplaza a los componentes React originales)
(function () {
  'use strict';

  var PHONE = '595974317461';
  var LANGS = [
    { code: 'es', flag: '🇪🇸', label: 'Español' },
    { code: 'en', flag: '🇺🇸', label: 'English' },
    { code: 'pt', flag: '🇧🇷', label: 'Português' },
  ];
  var MOBILE_UA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;

  var I18N = window.I18N;
  var lang = 'es';
  var t = I18N.es;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var homeTemplate = $('#home-view').cloneNode(true); // copia limpia para volver al inicio
  var aboutTemplate = $('#tpl-about').content;

  // ---------- Animacion de entrada ----------
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });
  function observeFades(root) { $$('.fade-in:not(.visible)', root).forEach(function (el) { observer.observe(el); }); }

  // ---------- Idiomas ----------
  function applyLang(root) {
    $$('[data-t]', root).forEach(function (el) {
      var value = (el.getAttribute('data-tpl') || '{}').replace('{}', t[el.getAttribute('data-t')]);
      var node = Array.prototype.find.call(el.childNodes, function (n) { return n.nodeType === 3; });
      if (node) node.nodeValue = value; else el.appendChild(document.createTextNode(value));
    });
    $$('[data-th]', root).forEach(function (el) { el.innerHTML = t[el.getAttribute('data-th')]; });
    $$('[data-tp]', root).forEach(function (el) { el.placeholder = t[el.getAttribute('data-tp')]; });
    $$('[data-ta]', root).forEach(function (el) { el.setAttribute('aria-label', t[el.getAttribute('data-ta')]); });
    $$('[data-notes3]', root).forEach(function (el) {
      el.textContent = '• ' + t.req_notes_3_pre;
      var strong = document.createElement('strong');
      strong.textContent = t.req_notes_3_strong;
      el.appendChild(strong);
      el.appendChild(document.createTextNode(t.req_notes_3_post));
    });
  }

  function renderServiceSelect() {
    var select = $('select[name="service"]');
    var fresh = select.cloneNode(false);
    var first = new Option(t.form_service, '', true, true);
    first.disabled = true;
    fresh.appendChild(first);
    for (var i = 1; i <= 6; i++) { var v = t['form_service_opt' + i]; fresh.appendChild(new Option(v, v)); }
    select.replaceWith(fresh);
  }

  function setLang(code, initial) {
    if (!I18N[code]) return;
    lang = code;
    t = I18N[code];
    document.documentElement.lang = code;
    if (!initial) { try { localStorage.setItem('userLang', code); } catch (e) {} }
    applyLang(document);
    if (!initial || code !== 'es') renderServiceSelect();
    var current = LANGS.find(function (l) { return l.code === code; }) || LANGS[0];
    $('.lang-switcher-trigger span').textContent = current.flag + ' ' + current.code.toUpperCase();
  }

  // ---------- Selector de idioma ----------
  var switcher = $('.lang-switcher');
  var trigger = $('.lang-switcher-trigger');
  var chevron = $('.lang-switcher-chevron');
  function closeMenu() {
    var menu = $('.lang-switcher-menu', switcher);
    if (menu) menu.remove();
    trigger.setAttribute('aria-expanded', 'false');
    chevron.classList.remove('open');
    document.removeEventListener('mousedown', onOutside);
    document.removeEventListener('keydown', onEsc);
  }
  function onOutside(e) { if (!switcher.contains(e.target)) closeMenu(); }
  function onEsc(e) { if (e.key === 'Escape') closeMenu(); }
  function openMenu() {
    var ul = document.createElement('ul');
    ul.className = 'lang-switcher-menu';
    ul.setAttribute('role', 'listbox');
    LANGS.forEach(function (l) {
      var active = l.code === lang;
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lang-switcher-option' + (active ? ' active' : '');
      b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', String(active));
      b.innerHTML = '<span class="lang-switcher-flag"></span><span></span>' + (active ? '<i class="fa-solid fa-check" aria-hidden="true"></i>' : '');
      b.children[0].textContent = l.flag;
      b.children[1].textContent = l.label;
      b.addEventListener('click', function () { setLang(l.code); closeMenu(); });
      li.appendChild(b);
      ul.appendChild(li);
    });
    switcher.appendChild(ul);
    trigger.setAttribute('aria-expanded', 'true');
    chevron.classList.add('open');
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
  }
  trigger.addEventListener('click', function () { $('.lang-switcher-menu', switcher) ? closeMenu() : openMenu(); });

  // ---------- Menu movil ----------
  var navMenu = $('.nav-menu');
  var navToggleIcon = $('.nav-toggle i');
  function setMenu(open) {
    navMenu.classList.toggle('active', open);
    navToggleIcon.className = 'fa-solid ' + (open ? 'fa-xmark' : 'fa-bars');
  }
  $('.nav-toggle').addEventListener('click', function () { setMenu(!navMenu.classList.contains('active')); });

  // ---------- Vistas: inicio / sobre mi ----------
  var view = 'home';
  function showView(name) {
    var current = $('#home-view') || $('#about-view');
    var next = name === 'home' ? homeTemplate.cloneNode(true) : aboutTemplate.firstElementChild.cloneNode(true);
    applyLang(next);
    current.replaceWith(next);
    observeFades(next);
    view = name;
    window.scrollTo(0, 0);
  }
  function scrollToId(id) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); }

  // ---------- WhatsApp ----------
  var qrModal = $('.qr-modal');
  function openWhatsApp(text) {
    var link = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
    if (MOBILE_UA.test(navigator.userAgent) || window.innerWidth <= 768) { window.open(link, '_blank'); return; }
    var wrap = $('.qr-img-wrapper', qrModal);
    wrap.innerHTML = '<img alt="WhatsApp QR Code" width="200" height="200">';
    wrap.firstChild.src = 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=' + encodeURIComponent(link);
    $('.qr-alt-btn', qrModal).href = link;
    qrModal.classList.add('active');
  }
  function closeQr() { qrModal.classList.remove('active'); }
  qrModal.addEventListener('click', function (e) { if (e.target === qrModal) closeQr(); });
  $('.qr-close-btn', qrModal).addEventListener('click', closeQr);

  // ---------- Clicks (delegados, sirven para ambas vistas) ----------
  document.addEventListener('click', function (e) {
    var el;
    if ((el = e.target.closest('[data-scroll]'))) {
      e.preventDefault();
      setMenu(false);
      var id = el.getAttribute('data-scroll');
      if (view === 'about') { showView('home'); setTimeout(function () { scrollToId(id); }, 60); } else scrollToId(id);
    } else if ((el = e.target.closest('[data-action]'))) {
      e.preventDefault();
      setMenu(false);
      showView(el.getAttribute('data-action'));
    } else if ((el = e.target.closest('[data-wa]'))) {
      e.preventDefault();
      setMenu(false);
      openWhatsApp(t[el.getAttribute('data-wa')]);
    } else if ((el = e.target.closest('[data-wa-service]'))) {
      openWhatsApp(t.wa_prefix + t[el.getAttribute('data-wa-service')]);
    } else if ((el = e.target.closest('.mobile-toggle-btn'))) {
      el.classList.toggle('active');
      el.nextElementSibling.classList.toggle('active');
    } else if ((el = e.target.closest('.faq-question'))) {
      var item = el.parentElement;
      var wasOpen = item.classList.contains('active');
      $$('.faq-item.active').forEach(function (i) { i.classList.remove('active'); });
      if (!wasOpen) item.classList.add('active');
    }
  });

  // ---------- Formulario -> WhatsApp ----------
  $('.contact-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var form = e.currentTarget;
    var d = new FormData(form);
    var get = function (k) { return String(d.get(k) || '').trim(); };
    var msg = '*Nuevo Contacto Web*\n\n' +
      '*Nombre:* ' + get('name') + '\n' +
      '*Correo:* ' + get('email') + '\n' +
      '*Teléfono:* ' + get('phone') + '\n' +
      '*Interés:* ' + String(d.get('service') || '') + '\n';
    if (get('message')) msg += '*Mensaje:* ' + get('message') + '\n';
    msg = t.wa_lead_greeting + '\n\n' + msg;
    form.reset();
    openWhatsApp(msg);
    if (MOBILE_UA.test(navigator.userAgent) || window.innerWidth <= 768) window.alert(t.form_success_mobile);
  });

  // ---------- Inicio ----------
  var saved = null;
  try { saved = localStorage.getItem('userLang'); } catch (e) {}
  if (saved && I18N[saved]) setLang(saved, true);
  observeFades(document);
})();
