/* Consent banner + Meta pixel for the digital brain pages.
   Strict approach: the pixel script is not loaded at all until the visitor agrees.
   Choice is kept in localStorage for 180 days. Any element with data-consent-open reopens the banner. */
(function () {
  var PIXEL_ID = '40963282606651348';
  var KEY = 'mb_consent';
  var MAX_AGE = 180 * 24 * 3600 * 1000;
  var me = document.currentScript;
  var leadPage = me && me.getAttribute('data-lead') === '1';
  /* Lead: the landing page stamps localStorage 'mb_submitted' when the sign-up button is pressed with name and email filled.
     That survives a thank-you page that opens in another tab. The form data kept for this tab ('mb_signup') is a fallback.
     After Lead is sent the stamp is cleared and the tab is marked, so a reload or a second visit sends nothing. */
  var LEAD_WINDOW = 30 * 60 * 1000;
  var leadPending = false, leadStamp = 0;
  if (leadPage) {
    try {
      var sub = +localStorage.getItem('mb_submitted') || 0;
      if (sub && Date.now() - sub < LEAD_WINDOW) { leadPending = true; leadStamp = sub; }
      else if (sessionStorage.getItem('mb_signup') && !sessionStorage.getItem('mb_lead_done')) leadPending = true;
    } catch (e) {}
  }
  function sendLead() {
    if (!leadPending || !window.fbq) return;
    leadPending = false;
    window.fbq('track', 'Lead', {}, { eventID: 'lead-' + (leadStamp || Date.now()) });
    try { localStorage.removeItem('mb_submitted'); sessionStorage.setItem('mb_lead_done', '1'); } catch (e) {}
  }

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (c && (c.v === 'yes' || c.v === 'no') && Date.now() - c.t < MAX_AGE) return c.v;
    } catch (e) {}
    return null;
  }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {} }

  var loaded = false;
  function loadPixel() {
    if (loaded) return; loaded = true;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s)
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
    sendLead();
  }

  var css = '.cb{position:fixed;inset:auto 12px 12px 12px;z-index:9999;max-width:620px;margin:0 auto;background:#FBFAF6;color:#0A0B2E;border:1px solid #E7E1D4;border-radius:18px;box-shadow:0 10px 40px rgba(10,11,46,.18);padding:18px 20px;font-family:Assistant,Heebo,Arial,sans-serif;font-size:17px;line-height:1.5;text-align:right;direction:rtl}' +
    '.cb[hidden]{display:none}.cb p{margin:0 0 12px}.cb a{color:#5B3FE6}' +
    '.cb .cb-row{display:flex;gap:10px;flex-wrap:wrap}' +
    '.cb button{font:inherit;font-weight:700;border-radius:999px;padding:10px 22px;cursor:pointer;border:2px solid #0A0B2E;min-height:44px}' +
    '.cb .cb-yes{background:#0A0B2E;color:#fff}.cb .cb-no{background:transparent;color:#0A0B2E}' +
    '.cb button:focus-visible{outline:3px solid #7157FF;outline-offset:2px}';

  function banner() {
    var el = document.getElementById('cb');
    if (el) return el;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    el = document.createElement('div');
    el.id = 'cb'; el.className = 'cb'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'הסכמה לעוגיות');
    el.innerHTML =
      '<p>נשמח להשתמש בעוגיות המדידה והפרסום של מטא (פייסבוק ואינסטגרם), כדי לדעת מאיפה מגיעות הנרשמות ולהציג מודעות מתאימות. הן יופעלו רק אם תאשרי. <a href="privacy.html#cookies">פרטים במדיניות הפרטיות</a></p>' +
      '<div class="cb-row"><button type="button" class="cb-yes">מאשרת</button><button type="button" class="cb-no">לא, תודה</button></div>';
    document.body.appendChild(el);
    el.querySelector('.cb-yes').addEventListener('click', function () { save('yes'); el.hidden = true; loadPixel(); });
    el.querySelector('.cb-no').addEventListener('click', function () {
      var wasLoaded = loaded; save('no'); el.hidden = true;
      if (wasLoaded) location.reload(); /* unload the pixel by reloading without it */
    });
    return el;
  }

  function init() {
    var c = read();
    if (c === 'yes') loadPixel();
    else if (c === null) banner().hidden = false;
    document.addEventListener('click', function (ev) {
      var t = ev.target.closest && ev.target.closest('[data-consent-open]');
      if (!t) return; ev.preventDefault();
      var b = banner(); b.hidden = false; b.querySelector('.cb-yes').focus();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
