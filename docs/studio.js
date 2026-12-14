'use strict';
const $ = q => document.querySelector(q);
const menu = $('.menu');
function setMenu(open) {
  $('#links').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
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

const video = $('video');
const cuts = {
  a: {order:['gate','rush','jewel'], note:'Will we get there in time? The last shot is the reward.',
    description:'A plane at the gate, a rush through the terminal, then the waterfall.'},
  b: {order:['jewel','gate','rush'], note:'Why is there a waterfall in an airport? Now the journey is the explanation.',
    description:'A waterfall under a glass dome, then a plane at the gate and a rush through the terminal.'}
};
let current = 'a';
const again = $('#again');
function playCut() {
  again.hidden = true;
  video.play().catch(e => {
    if (e.name === 'NotAllowedError') video.focus();
  });
}
function choose(which) {
  const cut = cuts[which];
  const title = 'Cut ' + which.toUpperCase();
  for (const b of document.querySelectorAll('[data-cut]')) b.setAttribute('aria-pressed',String(which === b.dataset.cut));
  if (current !== which) {
    current = which;
    video.poster = '/assets/poster-' + which + '.webp';
    video.src = '/assets/cut-' + which + '.mp4';
    video.setAttribute('aria-label', title + '. ' + cut.description + ' Instrumental music.');
    $('#cut-id').textContent = title;
    $('#take').replaceChildren(Object.assign(document.createElement('strong'),{textContent:title}), '　' + cut.note);
    cut.order.forEach(name => $('.strip').append($('[data-shot="'+name+'"]')));
  }
  video.currentTime = 0;
  playCut();
}
for (const b of document.querySelectorAll('[data-cut]')) b.onclick = () => choose(b.dataset.cut);
for (const b of document.querySelectorAll('[data-shot]')) b.onclick = () => {
  video.currentTime = cuts[current].order.indexOf(b.dataset.shot) * 4;
  playCut();
};
$('.watch').addEventListener('click', event => {
  event.preventDefault();
  const target = innerWidth <= 880 ? $('#cuts') : $('#edit');
  target.scrollIntoView({block:'start'});
  choose('a');
});
function progress(){
  $('#cursor').style.left = (Math.min(video.currentTime / 12,1) * 100) + '%';
}
video.ontimeupdate = progress;
video.onplay = () => { again.hidden = true; };
video.onended = () => {
  again.textContent = current === 'a' ? 'Now watch cut B →' : 'Compare with cut A →';
  again.hidden = false;
};
again.onclick = () => choose(current === 'a' ? 'b' : 'a');
document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });

const dialog = $('dialog');
$('#reveal').onclick = () => {
  video.pause();
  $('#copy').textContent = 'Copy the shot-planning prompt';
  dialog.showModal();
};
dialog.onclick = e => { if(e.target === dialog) dialog.close(); };
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('#prompt').textContent);
    $('#copy').textContent = 'Prompt copied ✓';
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('#prompt'));
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $('#copy').textContent = 'Text selected. Use Copy to save it.';
  }
};
