/* Bridge between the extension and the Viva Engage page (engage-main.js). */
(function () {
  let n = 0;
  const ask = (kind, timeout) => new Promise(resolve => {
    const reqId = 'r' + (++n) + Date.now();
    const t = setTimeout(() => { window.removeEventListener('message', on); resolve({ error: 'timeout' }); }, timeout || 60000);
    function on(ev) { if (ev.source === window && ev.data && ev.data.fs === 'engage-res' && ev.data.reqId === reqId) { clearTimeout(t); window.removeEventListener('message', on); resolve(ev.data); } }
    window.addEventListener('message', on);
    window.postMessage({ fs: 'engage-req', kind, reqId }, location.origin);
  });
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || !msg.fsEngage) return;
    ask(msg.fsEngage, msg.fsEngage === 'collect' ? 120000 : 5000).then(sendResponse);
    return true;
  });
})();
