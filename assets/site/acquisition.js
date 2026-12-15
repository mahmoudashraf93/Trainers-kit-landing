// Public pages only. Use the page at the time of the action, including client-side navigation.
// The referrer is classified in memory. Never forward it, form values, or URL parameters.
(() => {
  const appId = '6446181545';
  const campaigns = new Map(Object.entries({
    "/": "seo-home",
    "/blog": "seo-blog",
    "/blog/personal-trainer-client-retention": "seo-personal-trainer-client-retention",
    "/blog/personal-training-session-package-tracker": "seo-personal-training-session-package-t",
    "/blog/personal-trainer-client-progress-report-template": "seo-personal-trainer-client-progress-re",
    "/blog/how-to-track-fitness-progress-without-weight": "seo-how-to-track-fitness-progress-witho",
    "/blog/personal-trainer-client-goal-setting-worksheet": "seo-personal-trainer-client-goal-settin",
    "/blog/personal-training-session-notes-template": "seo-personal-training-session-notes-tem",
    "/blog/personal-trainer-weekly-check-in-template": "seo-personal-trainer-weekly-check-in-te",
    "/blog/personal-training-consultation-questions": "seo-personal-training-consultation-ques",
    "/blog/personal-trainer-client-intake-form": "seo-personal-trainer-client-intake-form",
    "/blog/personal-training-client-onboarding-checklist": "seo-personal-training-client-onboarding",
    "/blog/free-personal-trainer-client-progress-tracker": "seo-free-personal-trainer-client-progre"
  }));
  function channel() {
    if (!document.referrer) return 'direct';
    const host = new URL(document.referrer).hostname;
    if (host === location.hostname) return 'internal';
    if (/^(?:www\.)?google\.(?:[a-z]{2,3}\.)?[a-z]{2,3}$/.test(host)) return 'google';
    if (/(^|\.)(chatgpt\.com|chat\.openai\.com)$/.test(host)) return 'chatgpt';
    if (/(^|\.)(perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/.test(host)) return 'otherai';
    if (/(^|\.)reddit\.com$/.test(host)) return 'reddit';
    return 'other';
  }
  function handle(event) {
    const link = event.target.closest?.('a[href]');
    const token = campaigns.get(location.pathname.replace(/\/$/, '') || '/');
    if (!link || !token || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
    const dest = new URL(link.href);
    let kind;
    if (dest.origin === 'https://apps.apple.com' && dest.pathname.endsWith('/id' + appId)) {
      const existing = dest.searchParams.get('ct');
      if (existing && existing !== 'lanlanding' && !existing.startsWith('seo-')) return;
      dest.searchParams.set('pt', '120006398');
      dest.searchParams.set('ct', token);
      dest.searchParams.set('mt', '8');
      if (link.href !== dest.href) link.href = dest.href;
      kind = 'store';
    } else if (dest.origin === location.origin && link.hasAttribute('download') && /\.(pdf|xlsx|docx|csv)$/i.test(dest.pathname)) {
      kind = 'file';
    } else return;
    if (event.type !== 'click' && !(event.type === 'auxclick' && event.button === 1)) return;
    if (event.defaultPrevented || !event.isTrusted) return;
    // A failed count must never interfere with navigation.
    void fetch('/api/visit/' + kind + '/' + token + '/' + channel(), {
      method: 'POST', credentials: 'omit', keepalive: true, referrerPolicy: 'origin'
    }).catch(() => {});
  }
  for (const name of ['pointerdown','contextmenu','click','auxclick']) {
    document.addEventListener(name, handle, { capture: true, passive: true });
  }
})();
