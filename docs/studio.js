'use strict';
const $ = q => document.querySelector(q);
const menu = $('.menu');
function setMenu(open) {
  $('#links').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent=open?'Close':'Menu';
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!menu.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

// Keep only campaign tags when moving visitors to the public signup page.
const campaign = new URLSearchParams(location.search);
for (const a of document.querySelectorAll('a[href^="/kit/"]')) {
  const target = new URL(a.href);
  for (const [key, value] of campaign) {
    if (/^utm_(source|campaign|medium|content|term)$/.test(key)) target.searchParams.set(key, value);
  }
  a.href = target.href;
}
