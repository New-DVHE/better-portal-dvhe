/* Runs on learning.devinci.fr. Firefox (and Zen) don't send your De Vinci Learning sign-in with requests made by the
   extension's background, so the background asks this script to make the same request from the site's own tab, as the
   page would. Only the extension can send it messages; only the paths and web service the background allows get here. */
(function () {
  if (window.__fsDvlBridge) return; window.__fsDvlBridge = true;
  const pageFetch = (typeof content !== 'undefined' && content && typeof content.fetch === 'function') ? content.fetch.bind(content) : fetch;
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || msg.fs !== 'dvl-run' || !sender || sender.id !== chrome.runtime.id || sender.tab) return;
    if (typeof msg.path !== 'string' || !/^\/[A-Za-z0-9_\-./?=&%]*$/.test(msg.path)) { sendResponse({ error: 'bad-path' }); return; }
    const init = { credentials: 'include', method: msg.method === 'POST' ? 'POST' : 'GET' };
    if (init.method === 'POST') { init.headers = { 'Content-Type': 'application/json' }; init.body = String(msg.body || ''); }
    pageFetch(location.origin + msg.path, init)
      .then(r => r.text().then(text => sendResponse({ url: r.url, status: r.status, text })))
      .catch(e => sendResponse({ error: String(e && e.message || e) }));
    return true;
  });
})();
