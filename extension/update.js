/* The updater page: explains how to put the new version in the extension's folder, then waits for it.
   The browser itself never writes the files (Chrome and Opera block that for .js files on Windows):
   the update script or a manual unzip does, and the background restarts the extension when it sees the new version. */
(async function () {
  const running = chrome.runtime.getManifest().version;
  const UA = navigator.userAgent;
  const FLAVOR = /Firefox\//.test(UA) ? 'firefox' : (/Safari\//.test(UA) && !/Chrom(e|ium)\/|Edg\/|OPR\//.test(UA)) ? 'safari' : 'chromium';
  const lang = await new Promise(r => { try { chrome.storage.local.get('fs.lang', v => r((v && v['fs.lang']) || (navigator.language || '').slice(0, 2))); } catch (e) { r('en'); } });
  const FR = lang === 'fr';
  const win = /Windows/i.test(navigator.userAgent), mac = /Macintosh|Mac OS X/i.test(navigator.userAgent);
  const L = FR ? {
    title: 'Mettre à jour Better Portal DVHE', have: v => 'Vous avez la version ' + v + '.',
    s1: 'Téléchargez la nouvelle version', s1t: 'Enregistrez le fichier Better-Portal-DVHE-Alpha.zip dans votre dossier Téléchargements (sans le décompresser).',
    s2: 'Installez-la', tabs: { win: 'Windows', mac: 'Mac', hand: 'À la main' },
    win: ['La première fois : ouvrez le dossier de l’extension (bouton ci-dessous) et double-cliquez sur « Update Better Portal DVHE.cmd ». Si Windows affiche un avertissement, cliquez sur « Informations complémentaires » puis « Exécuter quand même ».', 'Le script installe le zip le plus récent de vos Téléchargements et ajoute un raccourci « Update Better Portal DVHE » sur votre bureau.', 'Les fois suivantes : téléchargez le zip, puis double-cliquez simplement sur le raccourci du bureau.'],
    mac: ['La première fois : ouvrez le dossier de l’extension (bouton ci-dessous) et l’app Terminal. Tapez « bash » suivi d’une espace, glissez « Update Better Portal DVHE.command » dans la fenêtre du Terminal, puis appuyez sur Entrée. Lancé ainsi, macOS ne demande rien dans les Réglages.', 'Le script installe le zip le plus récent de vos Téléchargements et ajoute un lanceur « Update Better Portal DVHE » dans vos Téléchargements, à côté du zip.', 'Les fois suivantes : téléchargez le zip, puis double-cliquez simplement sur ce lanceur dans vos Téléchargements. Il est créé sur votre Mac, donc macOS ne le bloque pas.'],
    hand: ['Ouvrez le dossier de l’extension (bouton ci-dessous).', 'Décompressez le zip et copiez tout son contenu dans ce dossier, en remplaçant les fichiers existants. Attention : Windows propose souvent de créer un sous-dossier ; les fichiers doivent arriver directement à côté de manifest.json.'],
    where: 'Où est le dossier de l’extension ?', whereT: 'La page des extensions s’ouvre sur Better Portal DVHE : le chemin du dossier est indiqué à côté de « Chargée depuis » (activez le « Mode développeur » s’il n’apparaît pas). Copiez-le dans l’explorateur de fichiers.',
    whereFF: 'Dans Firefox, ouvrez about:debugging#/runtime/this-firefox (tapez-le dans la barre d’adresse) : le dossier est indiqué sous Better Portal DVHE, à côté de « Emplacement ». Après la mise à jour, cliquez sur « Recharger » si l’extension ne redémarre pas seule.',
    whereSafari: 'Dans Safari, l’extension vit dans l’app « Better Portal DVHE » créée par le script « Make Safari app.command ». Pour mettre à jour, décompressez la nouvelle version par-dessus le dossier d’origine puis relancez ce script.',
    s3: 'C’est tout', s3t: 'Dès que les nouveaux fichiers sont en place, l’extension le remarque, redémarre et recharge le portail. Gardez cette page ou le portail ouvert.',
    waiting: v => 'En attente de la nouvelle version… (vous avez la ' + v + ')', found: v => 'Version ' + v + ' trouvée ! Redémarrage…'
  } : {
    title: 'Update Better Portal DVHE', have: v => 'You have version ' + v + '.',
    s1: 'Download the new version', s1t: 'Save the Better-Portal-DVHE-Alpha.zip file in your Downloads folder (no need to unzip it).',
    s2: 'Install it', tabs: { win: 'Windows', mac: 'Mac', hand: 'By hand' },
    win: ['The first time: open the extension’s folder (button below) and double-click “Update Better Portal DVHE.cmd”. If Windows shows a warning, click “More info”, then “Run anyway”.', 'The script installs the newest zip from your Downloads and adds an “Update Better Portal DVHE” shortcut to your desktop.', 'Next times: download the zip, then just double-click the desktop shortcut.'],
    mac: ['The first time: open the extension’s folder (button below) and the Terminal app. Type “bash” and a space, drag “Update Better Portal DVHE.command” into the Terminal window, then press Enter. Started this way, macOS asks nothing in System Settings.', 'The script installs the newest zip from your Downloads and adds an “Update Better Portal DVHE” launcher to your Downloads, next to the zip.', 'Next times: download the zip, then just double-click that launcher in your Downloads. It’s made on your Mac, so macOS doesn’t block it.'],
    hand: ['Open the extension’s folder (button below).', 'Unzip the zip and copy everything in it into that folder, replacing the existing files. Careful: Windows often suggests a new subfolder; the files must land right next to manifest.json.'],
    where: 'Where is the extension’s folder?', whereT: 'The extensions page opens on Better Portal DVHE: the folder’s path is shown next to “Loaded from” (turn on “Developer mode” if you don’t see it). Copy it into your file explorer.',
    whereFF: 'In Firefox, open about:debugging#/runtime/this-firefox (type it in the address bar): the folder is shown under Better Portal DVHE, next to “Location”. After updating, click “Reload” if the extension doesn’t restart by itself.',
    whereSafari: 'In Safari, the extension lives inside the “Better Portal DVHE” app made by the “Make Safari app.command” script. To update, unzip the new version over the original folder, then run that script again.',
    s3: 'That’s it', s3t: 'As soon as the new files are in place, the extension notices, restarts and reloads the portal. Keep this page or the portal open.',
    waiting: v => 'Waiting for the new version… (you have ' + v + ')', found: v => 'Version ' + v + ' found! Restarting…'
  };
  document.documentElement.lang = FR ? 'fr' : 'en';
  document.title = L.title;
  document.getElementById('t-title').textContent = L.title;
  document.getElementById('t-have').textContent = L.have(running);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let tab = win ? 'win' : mac ? 'mac' : 'hand', showWhere = false, status = '';
  const app = document.getElementById('app');
  function render() {
    app.innerHTML = '<section class="step"><h2><span class="num">1</span>' + esc(L.s1) + '</h2><p class="muted">' + esc(L.s1t) + '</p></section>'
      + '<section class="step"><h2><span class="num">2</span>' + esc(L.s2) + '</h2><div class="tabs" role="tablist">'
      + ['win', 'mac', 'hand'].map(k => '<button type="button" class="tab" role="tab" data-tab="' + k + '" aria-selected="' + (tab === k) + '">' + esc(L.tabs[k]) + '</button>').join('') + '</div>'
      + '<ol class="help">' + L[tab].map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>'
      + '<div class="row"><button type="button" class="btn ghost" data-where>' + esc(L.where) + '</button></div>' + (showWhere ? '<p class="muted">' + esc(FLAVOR === 'firefox' ? L.whereFF : FLAVOR === 'safari' ? L.whereSafari : L.whereT) + '</p>' : '') + '</section>'
      + '<section class="step"><h2><span class="num">3</span>' + esc(L.s3) + '</h2><p class="muted">' + esc(L.s3t) + '</p><p class="wait" role="status">' + (status ? '<b class="ok">' + esc(status) + '</b>' : '<span class="spin" aria-hidden="true"></span>' + esc(L.waiting(running))) + '</p></section>';
  }
  render();
  app.addEventListener('click', e => {
    const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; render(); return; }
    if (e.target.closest('[data-where]')) {
      showWhere = true; render();
      // Chromium browsers (Chrome, Edge, Opera, Brave, Comet…) all accept chrome://extensions and redirect to their own page; Firefox and Safari don't let extensions open their settings pages
      if (FLAVOR === 'chromium') try { chrome.tabs.create({ url: 'chrome://extensions/?id=' + chrome.runtime.id }); } catch (er) {}
    }
  });
  // ask the background to compare the version on disk with the running one; it restarts the extension when they differ
  const poll = () => { try { chrome.runtime.sendMessage({ fs: 'check-version' }, r => { void chrome.runtime.lastError; if (r && r.reloading) { status = L.found(r.disk); render(); } }); } catch (e) {} };
  // checks every 5 s for 15 minutes, then stops (reload the page to check again)
  poll(); const pollT = setInterval(poll, 5000); setTimeout(() => clearInterval(pollT), 15 * 60 * 1000);
})();
