/* MINA Official • 2026-12-28. One explicitly opted-in stream, no automatic page views. */
(() => {
  'use strict';
  const host = 'https://djnaoyaman.github.io';
  const measurement = 'G-H8FLV1B8H1';
  const container = 'GTM-5C8NB8QH';
  const site = 'kpp', category = 'art_design';
  // Fixed public paths only. Keep this list in sync with the published edition.
  const pages = new Set(["/kpp/","/kpp/ponponpon/","/kpp/tsukematsukeru/","/kpp/candy-candy/","/kpp/fashion-monster/","/kpp/kimi-100/","/kpp/furisodation/","/kpp/ninjari-ban-ban/","/kpp/invader-invader/","/kpp/mottai-nightland/","/kpp/yume-no-hajima-ring-ring/","/kpp/family-party/","/kpp/kira-kira-killer/","/kpp/mondai-girl/","/kpp/crazy-party-night/","/kpp/sai-and-kou/","/kpp/harajuku-iyahoi/","/kpp/easta/","/kpp/kimi-no-mikata/","/kpp/kimi-ga-iine-kuretara/","/kpp/kamaitachi/","/kpp/ninjari-steve-aoki-remix/","/kpp/gum-gum-girl/","/kpp/genten-kaihi/","/kpp/maybe-baby/","/kpp/isshindoutai/","/kpp/oedoedo/","/kpp/kuru-kuru-harajuku/","/kpp/dreamin-dreamin/","/kpp/genjitsu-tohi/","/kpp/focus-focus/","/kpp/tsukihime/","/kpp/pang-pang-pang/","/kpp/ninjari-princess/","/kpp/mottai-pajamas/","/kpp/mottai-curls/","/kpp/family-sports/","/kpp/family-silver/","/kpp/oto-princess/","/kpp/oto-daimyo/","/kpp/oto-ikki/","/kpp/budokan-patchwork/","/kpp/budokan-fairy/","/kpp/budokan-pierrot/","/kpp/cherry-gown/","/kpp/tokyo-highway/","/kpp/kyoto-trains/","/kpp/coachella-stars/","/kpp/poppp-la/","/kpp/harajuku-ambassador/","/kpp/usj-hakama/","/kpp/best-dresser/","/kpp/shibuya-furisode/","/kpp/shibuya-stage/","/kpp/budokan-uma/","/kpp/london-nanda/","/kpp/kohaku-hime/","/kpp/icenomi-mi/","/kpp/collection/","/kpp/en/","/kpp/features/","/kpp/features/family-party/","/kpp/features/coming-of-age/","/kpp/features/budokan/","/kpp/features/kumiko-iijima/","/kpp/features/in-motion/","/kpp/features/harajuku-to-coachella/","/kpp/pamyu-fes-red-queen/","/kpp/kuru-kuru-harajuku-mv-2026/","/kpp/izumo-otohime-2019/","/kpp/midnight-sun-2023/","/kpp/dreamin-dreamin-apron-2025/","/kpp/izumo-oshaka-kawaii-2019/","/kpp/kabuki-bukkaeri-2019/","/kpp/kabuki-izumo-okuni-2019/","/kpp/icenomi-junihitoe-2015/","/kpp/full-control-tokyo-2013/","/kpp/seibu-kpp-train-2016/","/kpp/space-shower-awards-2016/","/kpp/crazy-party-night-birdcage-2015/","/kpp/aquos-kimono-ballroom-2015/","/kpp/coca-cola-halloween-pumpkin-2015/","/kpp/au-christmas-red-dress-2013/","/kpp/coca-cola-halloween-reporter-2015/","/kpp/nisshinbo-dog-theater-2016/","/kpp/candy-wave-rose-2022/","/kpp/cubic-2012-laforet/","/kpp/japan-expo-2012-paris/","/kpp/record-awards-2012-green-tuxedo/","/kpp/toybox-honeycomb-2014/","/kpp/aquos-ushiwakamaru-2016/","/kpp/toybox-strawberry-2014/","/kpp/pamyu-revo-pompon-2012/","/kpp/heavens-door-angel-2014/","/kpp/space-theater-earth-2013/","/kpp/space-theater-white-2013/","/kpp/magical-castle-light-pink-2014/","/kpp/rune-boutique-runway-2011/","/kpp/gu-fashion-invader-2013/","/kpp/lec-solar-flare-2024/","/kpp/luckyfes-orange-2026/","/kpp/countdown-japan-2526-pink/","/kpp/rock-in-japan-2025-cream/","/kpp/countdown-japan-2122-red/","/kpp/countdown-japan-2223-gingham/"]);
  const normalize = () => location.pathname.replace(/\/index\.html$/, '/');
  const path = normalize();
  if (location.origin !== host || !pages.has(path) || window.top !== window.self || window.__minaOfficial) return;
  const panel = document.querySelector('[data-mina-consent]');
  if (!panel || window.gtag || window.google_tag_manager ||
      document.querySelector('script[src*="googletagmanager.com/"]')) return;
  window.__minaOfficial = true;
  const consent = 'mina:consent:' + site + ':v1';
  const disable = 'ga-disable-' + measurement;
  const internal = ['mina:production','mina:preview','mina:opt-out','mina_internal','mina_analytics_disabled',
                    'mina.kpp.internal','kpp_internal','mina.kikizake.internal','buncho.analytics.qa'];
  const item = path.slice('/kpp/'.length).replace(/\/$/,'').replace(/\//g,'_') || 'index';
  const contentGroup = path.startsWith('/kpp/features/') ? 'feature' : (['/kpp/','/kpp/en/','/kpp/collection/'].includes(path) ? 'index' : 'costume');
  const page = Object.freeze({
    site_id: site, site_category: category, content_group: contentGroup, content_id: item,
    page_location: host + path, page_title: 'きゃりーぱみゅぱみゅ衣装研究' + ' | ' + item, page_referrer: ''
  });
  let started = false, stopped = false, failed = false, locked = false;
  const on = value => /^(?:1|true|yes|on)$/i.test(String(value ?? '').trim());
  const productionKeys = ['mina:production','mina:preview','mina_internal','mina.kpp.internal',
                          'kpp_internal','mina.kikizake.internal','buncho.analytics.qa'];
  const marker = k => /^(?:(?:qa|debug|preview|test|analytics|release|mina_preview|mina_internal)(?:$|[_-])|gtm_)/i.test(k);
  const key = raw => { try { return decodeURIComponent(raw); } catch { return raw; } };
  const explicitProduction = params => [...params].some(([k,v]) =>
    (marker(k) && !(/^mina_internal$/i.test(k) && v === '0')) || (/^via$/i.test(k) && /^test$/i.test(v)));
  function shareProduction() {
    locked = true;
    sessionStorage.setItem('mina:preview','1');
    sessionStorage.setItem('mina:production','1');
  }
  function observeProduction(query) {
    // Inspect structural markers, not an ordinary decoded parameter value.
    const raw = location.hash.slice(1).replace(/^\/+/, '');
    let fragment = raw;
    if (!/[?=&]/.test(raw)) fragment = key(raw).replace(/^\/+/, '');
    const q = fragment.indexOf('?'), sep = fragment.search(/[=&]/);
    const fragmentParams = q >= 0 && (sep < 0 || q < sep) ? fragment.slice(q + 1) : fragment;
    const first = key(fragment.split(/[?=&]/,1)[0]);
    if (window.__MINA_INTERNAL__ || explicitProduction(query) ||
        explicitProduction(new URLSearchParams(fragmentParams)) ||
        (marker(first) && first.toLowerCase() !== 'mina_internal')) shareProduction();
  }
  function observeStoredProduction() {
    if (productionKeys.some(k => on(localStorage.getItem(k)) || on(sessionStorage.getItem(k))) ||
        /(?:^|;\s*)(?:mina_internal|kpp_internal|mina:production|mina:preview)=(?:1|true|yes|on)(?:;|$)/i.test(document.cookie)) shareProduction();
  }
  function choice() {
    try {
      const query = new URLSearchParams(location.search);
      if (query.get('mina_no_track') === '1' || query.get('mina_internal') === '1') {
        localStorage.setItem('mina:production','1');
        shareProduction();
        return 'blocked';
      }
      observeProduction(query);
      if (query.get('mina_internal') === '0') {
        // Keep the old explicit KPP-only reset without changing the global refusal.
        localStorage.removeItem('mina.kpp.internal');
        document.cookie = 'kpp_internal=1; Path=/kpp/; Max-Age=0; Secure; SameSite=Lax';
        return 'blocked';
      }
      observeStoredProduction();
      if (locked || query.has('q') || query.has('search')) return 'blocked';
      if (location.origin !== host || normalize() !== path || navigator.webdriver || /CodexBrowser|HeadlessChrome/i.test(navigator.userAgent || '') ||
          navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1' ||
          window.minaOptOut || window.__MINA_INTERNAL__ || window['ga-disable-G-PT03XG7KQR'] ||
          (window[disable] && !stopped) ||
          Object.keys(window).some(k => k.startsWith('ga-disable-') && k !== disable && window[k]) ||
          internal.some(k => on(localStorage.getItem(k)) || on(sessionStorage.getItem(k))) ||
          localStorage.getItem('analytics_consent') === 'denied' ||
          /(?:^|;\s*)(?:(?:mina_internal|mina_analytics_disabled|kpp_internal|mina:production|mina:preview|mina:opt-out)=(?:1|true)|analytics_consent=denied)(?:;|$)/.test(document.cookie) ||
          [...query.keys()].some(k => /^(?:(?:qa|debug|preview|test|analytics|release|mina_preview|mina_internal|mina_no_track)(?:$|[_-])|gtm_)/i.test(k)) ||
          query.get('via') === 'test' || /^#(?:preview|debug|qa|test|gtm_)/i.test(location.hash)) return 'blocked';
      return localStorage.getItem(consent) === 'granted' ? 'granted' : 'denied';
    } catch { return 'blocked'; }
  }
  function stop() {
    if (started) {
      window[disable] = true;
      stopped = true;
    }
  }
  // Explicit lists prevent raw search terms, names and arbitrary URLs entering events.
  function params(name, p) {
    if (name === 'art_interaction' && p.control_type === 'rotation' && contentGroup === 'costume') {
      return {control_type:'rotation'};
    }
    return null;
  }
  function tag() { window.dataLayer.push(arguments); }
  function publish(name, fields) {
    if (stopped || failed || document.prerendering || choice() !== 'granted') {
      if (started && choice() !== 'granted') stop();
      return false;
    }
    tag('event', name, {...page, ...fields, send_to:measurement});
    return true;
  }
  window.minaTrack = (name, p = {}) => {
    try {
      if (!started || name === 'page_view') return false;
      const safe = params(name, p);
      return safe !== null && publish(name, safe);
    } catch { return false; }
  };
  function start() {
    if (started || stopped || failed || document.prerendering || choice() !== 'granted') return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    tag('consent','default',{analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied', personalization_storage:'denied'});
    tag('set',{...page, send_page_view:false, allow_google_signals:false,
      allow_ad_personalization_signals:false, ads_data_redaction:true, url_passthrough:false});
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const tagScript = document.createElement('script');
    tagScript.async = true;
    tagScript.referrerPolicy = 'no-referrer';
    tagScript.src = 'https://www.googletagmanager.com/gtm.js?id=' + container;
    tagScript.onerror = () => { failed = true; stop(); refresh(); };
    document.head.appendChild(tagScript);
    publish('page_view', {});
  }
  function button(label) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mina-choice';
    b.textContent = label;
    return b;
  }
  const toggle = button('アクセス解析の設定');
  const details = document.createElement('span');
  details.className = 'mina-details';
  details.hidden = true;
  details.id = 'mina-analytics-details';
  toggle.setAttribute('aria-controls',details.id);
  toggle.setAttribute('aria-expanded','false');
  const yes = button('許可する'), no = button('許可しない');
  details.append(' この作品の閲覧と操作を、サイト改善のためGoogle アナリティクスで集計します。許可するとCookieを使います。広告には利用しません。いつでも変更できます。 ',yes,' ',no);
  panel.append(toggle,details);
  function refresh() {
    const state = choice();
    if (state !== 'granted') stop();
    else try { start(); } catch { failed = true; stop(); }
    yes.disabled = state === 'blocked';
    toggle.setAttribute('aria-pressed',String(state === 'granted' && !failed && !stopped));
    toggle.textContent = 'アクセス解析の設定　' + (failed ? '読込失敗' : state !== 'granted' ? 'オフ' :
      stopped ? '次の表示からオン' : 'オン');
  }
  toggle.addEventListener('click', () => {
    details.hidden = !details.hidden;
    toggle.setAttribute('aria-expanded',String(!details.hidden));
    refresh();
  });
  function choose(value) {
    try {
      if (value === 'denied' || choice() !== 'blocked') localStorage.setItem(consent,value);
    } catch { stop(); }
    details.hidden = true;
    toggle.setAttribute('aria-expanded','false');
    refresh();
    toggle.focus();
  }
  yes.addEventListener('click', () => choose('granted'));
  no.addEventListener('click', () => choose('denied'));
  ['pageshow','storage','popstate','hashchange'].forEach(e => window.addEventListener(e,refresh));
  ['visibilitychange','prerenderingchange'].forEach(e => document.addEventListener(e,refresh));
  let rotated = false;
  document.addEventListener('change', event => {
    if (rotated || !event.isTrusted || !event.target?.matches('#ppp-study #angle')) return;
    rotated = window.minaTrack('art_interaction', {control_type:'rotation'});
  });
  refresh();
})();
