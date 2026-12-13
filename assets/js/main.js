/* LATIF SYSTEMS – site scripts: mobile menu, smooth scroll, dialogs, copy address */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Mobile menu ---------- */
  var toggle = doc.getElementById('menu-toggle');
  var menu = doc.getElementById('mobile-menu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Lukk meny' : 'Åpne meny');
    menu.classList.toggle('hidden', !open);
    var iconOpen = toggle.querySelector('.icon-open');
    var iconClose = toggle.querySelector('.icon-close');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    var desktop = window.matchMedia('(min-width: 768px)');
    var onDesktop = function (mq) { if (mq.matches) setMenu(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onDesktop);
    else if (desktop.addListener) desktop.addListener(onDesktop);
  }

  /* ---------- Smooth scroll for in-page links ---------- */
  doc.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var hash = link.getAttribute('href');
    if (!hash || hash.length < 2) return;
    var target = doc.getElementById(hash.slice(1));
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    if (window.history && history.pushState) history.pushState(null, '', hash);

    // Move focus to the target for keyboard and screen reader users
    if (target !== doc.body && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
  });

  /* ---------- Dialogs (Juridisk informasjon / Personvernerklæring) ---------- */
  var lastTrigger = null;

  function openDialog(dlg) {
    if (typeof dlg.showModal === 'function') {
      dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
    root.classList.add('dialog-open');
  }

  function closeDialog(dlg) {
    if (typeof dlg.close === 'function') {
      dlg.close();
    } else {
      dlg.removeAttribute('open');
      onDialogClosed();
    }
  }

  function onDialogClosed() {
    root.classList.remove('dialog-open');
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  Array.prototype.forEach.call(doc.querySelectorAll('[data-open]'), function (btn) {
    btn.addEventListener('click', function () {
      var dlg = doc.getElementById(btn.getAttribute('data-open'));
      if (!dlg) return;
      lastTrigger = btn;
      openDialog(dlg);
    });
  });

  Array.prototype.forEach.call(doc.querySelectorAll('dialog'), function (dlg) {
    dlg.addEventListener('click', function (e) {
      // Click on the backdrop (outside the content) or on a close button
      if (e.target === dlg || e.target.closest('[data-close]')) closeDialog(dlg);
    });
    // Esc closes natively and fires "close"
    dlg.addEventListener('close', onDialogClosed);
  });

  /* ---------- Copy postal address ---------- */
  var copyBtn = doc.getElementById('copy-address');
  var copyStatus = doc.getElementById('copy-status');
  var addressEl = doc.getElementById('postal-address');
  var statusTimer = null;

  function showStatus(message) {
    if (!copyStatus) return;
    copyStatus.textContent = message;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { copyStatus.textContent = ''; }, 6000);
  }

  function fallbackCopy(text) {
    var area = doc.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    doc.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = doc.execCommand('copy'); } catch (err) { ok = false; }
    doc.body.removeChild(area);
    return ok;
  }

  if (copyBtn && addressEl) {
    copyBtn.addEventListener('click', function () {
      var text = addressEl.innerText.replace(/\n{2,}/g, '\n').trim();
      var success = 'Adressen er kopiert.';
      var failure = 'Kunne ikke kopiere automatisk. Marker adressen og kopier den selv.';
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () { showStatus(success); },
          function () { showStatus(fallbackCopy(text) ? success : failure); }
        );
      } else {
        showStatus(fallbackCopy(text) ? success : failure);
      }
    });
  }

  /* ---------- Header shadow on scroll ---------- */
  var header = doc.getElementById('site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Current year ---------- */
  var year = doc.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
