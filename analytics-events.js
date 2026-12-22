/* Peakademy GA4 key events — 30-day growth plan, Days 1-3 (2026-12-22).
   Privacy: sends only event name, hostname, path, and a short UI label.
   Never sends typed answers, names, emails, or free-text input. */
(function () {
  'use strict';
  var seen = {};
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 80); }
  function track(name, label) {
    try {
      if (typeof window.gtag !== 'function') return;
      window.gtag('event', name, {
        site_host: location.hostname,
        page_path: location.pathname + location.hash,
        item_label: clean(label)
      });
    } catch (e) { /* analytics must never break a lesson */ }
  }
  window.pkTrack = track;

  function once(key, name, label) {
    if (seen[key]) return;
    seen[key] = 1;
    track(name, label);
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest
      ? ev.target.closest('a,button,[role="button"],[data-route],[data-nav]')
      : null;
    if (!el) return;
    var label = clean(el.getAttribute('aria-label') || el.textContent || el.id || '');
    var hay = (label + ' ' + (el.id || '') + ' ' + (el.className || '') + ' ' +
      (el.getAttribute('href') || '') + ' ' + (el.getAttribute('data-route') || '')).toLowerCase();
    var host = location.hostname;

    if (/share|copy result/.test(hay)) { track('share_click', label); return; }
    if (/waitlist|interested in pro|pro.*interest/.test(hay)) { track('pro_waitlist_click', label); return; }
    if (/\bpro\b/.test(hay)) { track('pro_view', label); return; }
    if (/reminder|notify me|remind me/.test(hay)) { track('reminder_optin', label); return; }

    if (host.indexOf('challenge.') === 0) {
      if (el.closest && el.closest('#home,#focus,#cats') || /nihongo|driving|eps|japan life/.test(hay) && el.tagName === 'BUTTON') {
        track('challenge_start', label);
      }
      return;
    }
    if (/lesson-\d+|start lesson|day 1|open the|module|karimen|honmen|sign quiz|timed mock|practice test/.test(hay)) {
      track('lesson_start', label);
      return;
    }
    if (/i said it|said it|done|complete|finish|check answers|see (my )?score|submit/.test(hay)) {
      track('lesson_complete', label);
    }
  }, true);

  /* Completion screens appear without a distinctive click (quiz/mock/challenge).
     Watch for them once per page view; text checked is our own UI copy only. */
  function scanCompletion() {
    var host = location.hostname;
    var text = clean(document.body ? document.body.innerText : '');
    if (host.indexOf('challenge.') === 0 && /Daily Challenge done!/.test(text)) {
      once('challenge_complete', 'challenge_complete', 'Daily Challenge done');
    }
    if (/Your score|Score: \d|You scored|Quiz complete|Mock complete/.test(text)) {
      once('lesson_complete_scan', 'lesson_complete', 'score screen');
    }
    if (/Daily Review done|Review complete/.test(text)) {
      once('review_complete', 'review_complete', 'Daily Review done');
    }
  }
  if (window.MutationObserver && document.body) {
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; scanCompletion(); }, 600);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
})();
