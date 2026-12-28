// On an Android phone the page offers the app. Somebody who scanned the code (?get) already said yes, so the download starts.
(() => {
  const sheet = document.getElementById('sheet'), text = document.getElementById('sheet-text'), title = document.getElementById('sheet-title'), get = document.getElementById('sheet-get'), close = document.getElementById('sheet-close');
  const scanned = new URLSearchParams(location.search).has('get'), android = /Android/i.test(navigator.userAgent), apple = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (!sheet.showModal || !(android || (apple && scanned))) return;
  const seen = {get: () => { try { return sessionStorage.getItem('asked'); } catch { return null; } }, set: () => { try { sessionStorage.setItem('asked', '1'); } catch { /* private window */ } }};
  const steps = () => { sheet.close(); document.getElementById('install').scrollIntoView(); };
  const started = () => {
    title.textContent = 'Your download is starting';
    text.textContent = 'If Chrome says the file might be harmful, tap Download anyway. It says so for every app from outside Google Play.';
    get.textContent = 'Download again'; get.classList.add('grey');
    close.textContent = 'Show me the next steps'; close.classList.remove('grey'); close.onclick = steps;
  };
  close.onclick = () => sheet.close();
  if (apple) { title.textContent = 'Neonslip is not on iPhone'; text.textContent = 'It works on Android phones and Windows PCs.'; get.hidden = true; get.style.display = 'none'; close.textContent = 'OK'; sheet.showModal(); return; }
  if (!scanned && seen.get()) return;
  seen.set();
  get.addEventListener('click', () => setTimeout(started, 300));
  sheet.showModal();
  if (scanned) { history.replaceState(null, '', location.pathname); setTimeout(() => get.click(), 700); }
})();
