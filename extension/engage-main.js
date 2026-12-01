/* Runs inside Viva Engage (page context). It watches the requests Engage makes for itself
   to learn which communities you belong to, then, when the extension asks, reads the
   recent threads of each community with the same session. Nothing is sent anywhere else.
   Its state (including the copy of Engage's request headers) stays inside this closure: nothing is put on
   `window`, so Engage's own scripts and anything they load can't read it. */
(function () {
  const MARK = Symbol.for('fs.engage.loaded');
  if (window[MARK]) return;
  try { Object.defineProperty(window, MARK, { value: true }); } catch (e) { return; }
  const S = { headers: null, url: null, template: null, groups: {}, member: new Set(), ready: false };
  // Engage's GraphQL API lives on Microsoft hosts: requests anywhere else are ignored
  const API_HOST = /(^|\.)(engage\.cloud\.microsoft|yammer\.com|cloud\.microsoft|office\.com|office\.net|microsoft\.com)$/i;
  const apiURL = url => { try { const u = new URL(url, location.href); return u.protocol === 'https:' && API_HOST.test(u.hostname) && /\/graphql(\/|$)/.test(u.pathname) ? u.origin + u.pathname : null; } catch (e) { return null; } };
  // Responses are only read while the extension still needs to learn your communities and their names
  const needInfo = () => !S.ready || [...S.member].some(id => !S.groups[id]);
  const GROUP_PREFIX = 'eyJfdHlwZSI6Ikdyb3Vw'; // base64 of {"_type":"Group
  const FALLBACK = '{"operationName":"FeedGroupNestedClients","variables":{"threadCount":15,"replyCount":5,"sortRepliesBy":"UPVOTE_RANK_THEN_CREATED_AT","sortThreadsBy":"UPDATED_AT","includeSharePointNewsPost":true,"requestContentInTargetLanguage":true,"contentTargetLanguage":"fr-fr","groupId":"","groupFeedType":"ALL","includeSenderBadges":false,"includeHiddenForNetworkInDiscovery":true,"includeViewerHasBookmarked":false,"includeOriginNetworkBadge":false,"includeUserHideFields":true,"includeSharedMessageAttachments":true,"includeSharedMessageGroupPrivacyMembership":true,"includeImageArtifactFields":false,"includeGroupFeedLastVisitedIds":false,"includeUnseenThreadsOrReplies":false,"includeUnseenThreadStarters":false,"includeVerifiedReply":true,"includeMessageContentSourceFile":false},"extensions":{"persistedQuery":{"version":1,"sha256Hash":"95011d391ed4ca070b560f02e4928fa636af902120dc9982793399e0029d0356"}}}';

  const noteGroups = (o, depth) => {
    if (!o || typeof o !== 'object' || depth > 12) return;
    if (Array.isArray(o)) { o.forEach(x => noteGroups(x, depth + 1)); return; }
    if (typeof o.id === 'string' && o.id.startsWith(GROUP_PREFIX) && typeof o.displayName === 'string') S.groups[o.id] = o.displayName;
    for (const k in o) { const v = o[k]; if (v && typeof v === 'object') noteGroups(v, depth + 1); }
  };
  const noteIds = vars => {
    if (!vars) return;
    (vars.communityIds || []).forEach(id => { if (typeof id === 'string' && id.startsWith(GROUP_PREFIX)) { S.member.add(id); if (!(id in S.groups)) S.groups[id] = ''; } });
  };

  const realFetch = window.fetch;
  window.fetch = async function (input, init) {
    const res = await realFetch.apply(this, arguments);
    try {
      const raw = typeof input === 'string' ? input : input && input.url;
      const api = raw && apiURL(raw);
      if (api && init && init.headers) {
        const h = init.headers instanceof Headers ? init.headers : new Headers(init.headers);
        if (h.get('authorization')) { S.headers = new Headers(h); S.url = api; }
        let body = null; try { body = typeof init.body === 'string' ? JSON.parse(init.body) : null; } catch (e) {}
        if (body) {
          noteIds(body.variables);
          if (body.operationName === 'FeedGroupNestedClients') S.template = JSON.stringify(body);
        }
        if (needInfo() && /json/i.test(res.headers.get('content-type') || '')) res.clone().json().then(j => { noteGroups(j, 0); S.ready = !!S.headers && S.member.size > 0; }).catch(() => {});
        else S.ready = !!S.headers && S.member.size > 0;
      }
    } catch (e) {}
    return res;
  };

  const text = m => {
    try {
      const c = m && (m.languageSpecificContent || m.content);
      const st = c && c.body && c.body.serializedContentState;
      if (st) return JSON.parse(st).blocks.map(b => b.text).join('\n').trim();
      if (c && c.body && typeof c.body.plainText === 'string') return c.body.plainText;
    } catch (e) {}
    return '';
  };
  const person = m => (m && m.sender && (m.sender.displayName || m.sender.fullName)) || '';

  async function readGroup(id) {
    const b = JSON.parse(S.template || FALLBACK);
    const lang = (navigator.language || 'fr-FR').toLowerCase();
    Object.assign(b.variables, { groupId: id, threadCount: 15, replyCount: 5, groupFeedType: 'ALL', sortThreadsBy: 'UPDATED_AT', requestContentInTargetLanguage: true, contentTargetLanguage: b.variables.contentTargetLanguage || (lang.includes('-') ? lang : lang + '-' + lang) });
    const r = await realFetch(S.url + '?operationName=FeedGroupNestedClients', { method: 'POST', headers: S.headers, body: JSON.stringify(b), credentials: 'omit' });
    const j = await r.json();
    const g = j && j.data && j.data.group;
    if (!g) return { id, name: S.groups[id] || '', threads: [], error: (j.errors && j.errors[0] && j.errors[0].message) || ('HTTP ' + r.status) };
    const name = g.displayName || S.groups[id] || 'Community';
    const threads = ((g.feed && g.feed.threads && g.feed.threads.edges) || []).map(e => {
      const n = e.node, st = n.threadStarter || {};
      const replies = ((n.topLevelReplies && n.topLevelReplies.edges) || []).map(x => ({ by: person(x.node), text: text(x.node).slice(0, 1500) })).filter(x => x.text);
      return {
        id: n.id, community: name, communityId: id,
        createdAt: n.createdAt || st.createdAt, updatedAt: n.updatedAt || n.createdAt,
        by: person(st), title: ((st.languageSpecificContent && st.languageSpecificContent.title) || '').trim(), text: text(st).slice(0, 6000), announcement: !!n.isAnnouncement,
        replyCount: (n.topLevelReplies && n.topLevelReplies.totalCount) || replies.length, replies,
        url: 'https://engage.cloud.microsoft/main/threads/' + n.id
      };
    }).filter(t => t.text);
    return { id, name, threads };
  }

  async function collect() {
    const ids = [...S.member];
    const out = [];
    for (const id of ids) {
      try { out.push(await readGroup(id)); } catch (e) { out.push({ id, name: S.groups[id], threads: [], error: String(e) }); }
    }
    return out;
  }

  window.addEventListener('message', async ev => {
    if (ev.source !== window || !ev.data || ev.data.fs !== 'engage-req') return;
    const reply = data => window.postMessage(Object.assign({ fs: 'engage-res', reqId: ev.data.reqId }, data), location.origin);
    if (ev.data.kind === 'status') {
      // Engage lists your communities when its "My communities" tab is opened: open it once if needed
      if (!S.member.size && S.headers) {
        const label = b => (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent || '').trim();
        const tabs = [...document.querySelectorAll('[role=tab]')];
        const mine = tabs.find(b => /communaut|communit/i.test(label(b))), feed = tabs.find(b => /^(flux|feed|accueil|home)/i.test(label(b)));
        S.tries = (S.tries || 0) + 1;
        if (mine && S.tries % 4 === 1) { if (mine.getAttribute('aria-selected') === 'true' && feed) { feed.click(); setTimeout(() => mine.click(), 1500); } else mine.click(); }
      }
      reply({ ready: S.ready, groups: S.member.size });
    }
    else if (ev.data.kind === 'collect') {
      if (!S.ready) { reply({ error: 'not-ready' }); return; }
      try { reply({ groups: await collect() }); } catch (e) { reply({ error: String(e) }); }
    }
  });
})();
