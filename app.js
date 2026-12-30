{
const $ = id => document.getElementById(id);
const pick = a => a[Math.floor(Math.random() * a.length)];
const KEY = 'lars-kaka', START_PIN = '1234';
let saved = { pin: START_PIN, stickers: [], voice: true };
try { saved = { ...saved, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} };

/* ---------- the kaka ---------- */
const HATS = [
  '',
  '<path d="M66 18l-6-38 22 16 18-26 18 26 22-16-6 38z" fill="#ffc61a" stroke="#4a2412" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="6" r="5" fill="#e8322f"/>',
  '<path d="M68 22L100-46l32 68z" fill="#7a3fd0"/><path d="M80-4l40 0M74 10h52" stroke="#ffc61a" stroke-width="7"/><circle cx="100" cy="-46" r="11" fill="#ff3d8b"/>',
  '<rect x="70" y="-38" width="60" height="54" rx="4" fill="#2b2b3a"/><rect x="70" y="0" width="60" height="12" fill="#e8322f"/><rect x="50" y="12" width="100" height="11" rx="5" fill="#2b2b3a"/>',
  '<path d="M100 10L58-14v48zM100 10l42-24v48z" fill="#ff3d8b" stroke="#b81459" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="10" r="11" fill="#b81459"/>',
  '<path d="M72 18V-6a20 20 0 01-4-36 22 22 0 0132-10 22 22 0 0132 10 20 20 0 01-4 36v24z" fill="#fff" stroke="#bfe0ea" stroke-width="4"/>',
  '<path d="M60 20a40 34 0 0180 0z" fill="#1590b8"/><path d="M88 20a12 34 0 0124 0z" fill="#ffc61a"/><rect x="97" y="-26" width="6" height="16" fill="#4a2412"/><rect x="62" y="-32" width="76" height="9" rx="5" fill="#e8322f"/>',
  '<path d="M48 14q52-54 104 0-52-14-104 0z" fill="#2b2b3a"/><circle cx="100" cy="-6" r="9" fill="#fff"/><path d="M46 16q54-16 108 0" stroke="#e8322f" stroke-width="7" fill="none"/>'
];
const FACES = {
  happy: '<path d="M78 128q22 28 44 0z" fill="#3a1608"/><path d="M88 137q12-8 24 0-12 9-24 0z" fill="#ff6b81"/>',
  ooh: '<ellipse cx="100" cy="137" rx="12" ry="14" fill="#3a1608"/>',
  silly: '<path d="M76 128q24 22 48 0" fill="none" stroke="#3a1608" stroke-width="6" stroke-linecap="round"/><path d="M98 138v14a10 10 0 0020 0v-18z" fill="#ff6b81"/>'
};
const kakaArt = (hat = 0, face = 'happy') => `
  <path d="M68 62C84 56 106 42 92 8 126 18 142 40 134 62z" fill="#a65a2a"/>
  <rect x="58" y="46" width="84" height="46" rx="23" fill="#a65a2a"/><path d="M62 78q38 14 76 0-8 14-20 14H80q-12 0-18-14z" fill="#7d3d17"/>
  <rect x="38" y="80" width="124" height="54" rx="27" fill="#a65a2a"/><path d="M42 118q58 16 116 0-8 16-24 16H66q-16 0-24-16z" fill="#7d3d17"/>
  <rect x="16" y="122" width="168" height="62" rx="31" fill="#a65a2a"/><path d="M22 166q78 18 156 0-10 18-28 18H50q-18 0-28-18z" fill="#7d3d17"/>
  <path d="M34 140q4-8 14-9M54 96q4-7 12-7M72 58q4-5 10-5" fill="none" stroke="#d08a52" stroke-width="7" stroke-linecap="round"/>
  <circle cx="78" cy="98" r="20" fill="#fff"/><circle cx="122" cy="98" r="20" fill="#fff"/><circle cx="82" cy="101" r="10" fill="#2b120a"/><circle cx="118" cy="101" r="10" fill="#2b120a"/><circle cx="85" cy="97" r="4" fill="#fff"/><circle cx="121" cy="97" r="4" fill="#fff"/>
  <g class="lids"><circle cx="78" cy="98" r="21" fill="#8e4a20"/><circle cx="122" cy="98" r="21" fill="#8e4a20"/></g>
  <circle cx="52" cy="122" r="9" fill="#ff8a7a"/><circle cx="148" cy="122" r="9" fill="#ff8a7a"/>
  ${FACES[face]}${HATS[hat]}`;
const kakaSvg = (hat, face) => `<svg viewBox="0 -60 200 250">${kakaArt(hat, face)}</svg>`;

// The kaka's friend, a drop of pee. Wears the same hats.
const peeSvg = (h = 0) => `<svg viewBox="0 -60 200 250">
  <path d="M100 6Q170 84 170 122a70 64 0 01-140 0Q30 84 100 6z" fill="#ffe14a" stroke="#d08a00" stroke-width="5"/><path d="M50 128q4 30 32 38" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
  <circle cx="78" cy="102" r="18" fill="#fff"/><circle cx="122" cy="102" r="18" fill="#fff"/><circle cx="82" cy="105" r="9" fill="#2b120a"/><circle cx="118" cy="105" r="9" fill="#2b120a"/>
  <circle cx="56" cy="128" r="8" fill="#ff8a7a"/><circle cx="144" cy="128" r="8" fill="#ff8a7a"/><g transform="translate(0 4)">${FACES.happy}</g>${HATS[h]}</svg>`;
// Stickers are saved as a hat number for a kaka, or 'p' and a hat number for a pee.
const isPee = s => String(s)[0] === 'p';
const stickerArt = s => isPee(s) ? peeSvg(+s.slice(1) % HATS.length) : kakaSvg(s % HATS.length);

let hat = 0, faceTimer;
function face(f = 'happy', ms = 0) {
  clearTimeout(faceTimer);
  $('kaka').innerHTML = kakaArt(hat, f);
  if (ms) faceTimer = setTimeout(face, ms);
}
face();
$('peek').innerHTML = kakaArt(0);

/* ---------- talking ---------- */
let quiet;
function say(text, aloud = true) {
  $('say').textContent = text;
  if (!aloud || !saved.voice || !window.speechSynthesis) return;
  clearTimeout(quiet);
  quiet = setTimeout(() => {             // lets the toot finish first
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/kaka/gi, 'kah-kah'));
    u.pitch = 1.5; u.rate = .95; u.volume = .9;
    speechSynthesis.speak(u);
  }, 650);
}

/* ---------- flying things ---------- */
function fly(html, size, frames, opts) {
  const e = document.createElement('div');
  e.style.width = size + 'px'; e.innerHTML = html;
  $('fx').append(e);
  const a = e.animate(frames, { fill: 'both', ...opts });
  a.onfinish = () => e.remove();
  return a;
}
const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const at = (x, y, r = 0, s = 1) => `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
const wiggle = (el, frames, ms) => el.animate(frames, { duration: ms, easing: 'ease-in-out' });

function throwKaka() {
  const [x, y] = mid($('kakaBtn')), r = $('room').getBoundingClientRect();
  const k = Math.min(r.width / 400, r.height / 440);
  const tx = r.left + r.width / 2 - 28, ty = r.bottom - 140 * k - 28;
  const side = (Math.random() < .5 ? -1 : 1) * (90 + Math.random() * 60);
  fly(kakaSvg(0), 56, [
    { transform: at(x - 28, y - 40), easing: 'ease-out' },
    { transform: at(tx + side, r.top + 10, 260), easing: 'ease-in', offset: .55 },
    { transform: at(tx, ty, 700, .5) }
  ], { duration: 800 }).finished.then(() => { Sound.play('plop'); splash(tx + 28, ty + 28); });
}
function splash(x, y, colour = '#35b8dd') {
  for (let i = 0; i < 8; i++) {
    const dx = (i - 3.5) * 22;
    fly('<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="' + colour + '"/></svg>', 16, [
      { transform: at(x, y), easing: 'ease-out' }, { transform: at(x + dx, y - 90 + Math.abs(dx) * .5), easing: 'ease-in' }, { transform: at(x + dx * 1.5, y + 30, 0, .3) }
    ], { duration: 600 });
  }
}
function rain(n, art) {
  for (let i = 0; i < n; i++) {
    const x = Math.random() * innerWidth - 25, s = 34 + Math.random() * 40;
    fly(art(i), s, [{ transform: at(x, -120) }, { transform: at(x + (Math.random() - .5) * 160, innerHeight + 90, (Math.random() - .5) * 900) }],
      { duration: 1500 + Math.random() * 1500, delay: Math.random() * 1300, easing: 'ease-in' });
  }
}

/* ---------- KAKA button ---------- */
const LINES = ['Plop!', 'Stinky!', 'Pee-yew!', 'Go Lars, go!', 'Kaka!', 'Ha ha ha!', 'Bye bye, kaka!', 'Splish splash!', 'What a toot!', 'Bottoms up!'];
const GAGS = [
  () => { hat = 1 + Math.floor(Math.random() * (HATS.length - 1)); face('silly', 1400); say('Nice hat!'); },
  () => { wiggle($('duck'), [{ transform: 'none' }, { transform: 'translate(120px,-260px) rotate(200deg)' }, { transform: 'translate(0,0) rotate(360deg)' }], 1200); Sound.play('squeak', .3); say('Flying duck!'); },
  () => { $('sheet').animate([{ height: '46px' }, { height: '200px' }, { height: '200px' }, { height: '46px' }], { duration: 2200 }); say('Oh no, the paper!'); },
  () => { wiggle($('buddy'), [{ transform: 'translate(100px,138px)' }, { transform: 'translate(100px,-60px) rotate(8deg)' }, { transform: 'translate(100px,138px)' }], 900); face('ooh', 1100); say('Boing!'); },
  () => { Sound.play('burp', .7); face('ooh', 1500); say('The toilet burped!'); }
];
let presses = 0;
function kaka() {
  presses++;
  throwKaka();
  wiggle($('bob'), [{ transform: 'none' }, { transform: 'scale(1.25,.75)' }, { transform: 'scale(.85,1.2)' }, { transform: 'none' }], 480);
  if (presses % 10 === 0) { Sound.play('big'); rain(26, () => kakaSvg(Math.floor(Math.random() * HATS.length))); face('ooh', 2200); say('Mega kaka!'); return; }
  Sound.play(presses % 7 === 0 ? 'raspberry' : 'toot');
  if (presses % 3 === 0) pick(GAGS)();
  else { face(pick(['ooh', 'silly', 'happy']), 900); say(pick(LINES)); }
}
$('kakaBtn').onclick = kaka;

/* ---------- PEE button ---------- */
const PEE_LINES = ['Psssss!', 'Tinkle tinkle!', 'Pee pee!', 'Go Lars, go!', 'Hey, that tickles!', 'Yellow rain!', 'Wee!', 'So much pee!'];
let pees = 0;
function pee() {
  pees++;
  const [x, y] = mid($('peeBtn')), r = $('room').getBoundingClientRect(), k = Math.min(r.width / 400, r.height / 440);
  const tx = r.left + r.width / 2 + (Math.random() * 80 - 10) * k, ty = r.bottom - 134 * k;
  const line = `M${x} ${y - 40}Q${x + 20 + Math.random() * 50} ${r.top - 60 + Math.random() * 90} ${tx} ${ty}`;
  const s = document.createElement('div');
  s.innerHTML = `<svg width="${innerWidth}" height="${innerHeight}" fill="none" stroke-linecap="round"><path d="${line}" pathLength="100" stroke="#d08a00" stroke-width="16"/><path d="${line}" pathLength="100" stroke="#ffe14a" stroke-width="10"/></svg>`;
  $('fx').append(s);
  s.querySelectorAll('path').forEach(p => p.animate(
    [{ strokeDasharray: '0 100', strokeDashoffset: 0 }, { strokeDasharray: '100 100', strokeDashoffset: 0, offset: .3 }, { strokeDasharray: '100 100', strokeDashoffset: 0, offset: .7 }, { strokeDasharray: '100 100', strokeDashoffset: -100 }],
    { duration: 1100, fill: 'both' }));
  setTimeout(() => s.remove(), 1100);
  for (const ms of [330, 560, 790]) setTimeout(() => splash(tx, ty, '#ffe14a'), ms);
  $('water').animate([{ fill: '#35b8dd' }, { fill: '#ffe14a', offset: .3 }, { fill: '#ffe14a', offset: .8 }, { fill: '#35b8dd' }], { duration: 4000 });
  Sound.play('pee');
  if (pees % 10 === 0) { rain(30, () => peeSvg(Math.floor(Math.random() * HATS.length))); face('ooh', 2200); say('Mega pee!'); return; }
  if (pees % 4 === 0) Sound.play('toot', .9);
  face(pick(['ooh', 'silly']), 1100); say(pees % 4 === 0 ? 'Oops, a toot!' : pick(PEE_LINES));
}
$('peeBtn').onclick = pee;
$('kaka').onclick = () => { hat = (hat + 1) % HATS.length; Sound.play('squeak'); face('silly', 900); say('Tee hee, that tickles!'); };

/* ---------- other fun ---------- */
const actions = {
  toots: () => show('toots'),
  bubbles: () => { show('bubbles'); say('Blow the bubbles! Big breath, and blow!'); bubbleTimer = setInterval(bubble, 750); bubble(); },
  song: () => {
    const end = Sound.song(() => { face(pick(['ooh', 'silly'])); wiggle($('bob'), [{ transform: 'none' }, { transform: `rotate(${pick([-9, 9])}deg) scale(1.05)` }, { transform: 'none' }], 260); });
    say('La la toot!', false);
    faceTimer = setTimeout(face, end * 1000 + 200);
  },
  flush: () => {
    Sound.play('flush'); say('Whoosh! Bye bye, kaka!');
    face('ooh');
    $('buddy').animate([
      { transform: 'translate(100px,138px)' }, { transform: 'translate(100px,170px) scaleX(-1)', transformOrigin: '100px 0' },
      { transform: 'translate(100px,240px) scaleX(1)', transformOrigin: '100px 0' }, { transform: 'translate(100px,400px) scaleX(-1)', transformOrigin: '100px 0', offset: .5 },
      { transform: 'translate(100px,400px)', offset: .8 }, { transform: 'translate(100px,110px)', offset: .93 }, { transform: 'translate(100px,138px)' }
    ], { duration: 2800 });
    setTimeout(() => { hat = (hat + 1) % HATS.length; face('silly', 1200); say("I'm back!"); }, 2100);
  }
};
document.querySelectorAll('nav button').forEach(b => b.onclick = () => { if (b.dataset.do !== 'song') Sound.stopSong(); actions[b.dataset.do](); });

$('tootGrid').innerHTML = [['toot', 'Toot'], ['big', 'Big one'], ['squeak', 'Squeaker'], ['raspberry', 'Raspberry'], ['burp', 'Burp'], ['plop', 'Plop']]
  .map(([s, t], i) => `<button data-s="${s}">${kakaSvg(i + 1, ['happy', 'ooh', 'silly'][i % 3])}${t}</button>`).join('');
$('tootGrid').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  Sound.play(b.dataset.s);
  wiggle(b.firstElementChild, [{ transform: 'none' }, { transform: 'rotate(-14deg) scale(1.15)' }, { transform: 'rotate(14deg) scale(1.15)' }, { transform: 'none' }], 420);
};

let bubbleTimer;
function bubble() {
  const s = 78 + Math.random() * 62, b = document.createElement('button');
  b.className = 'bub'; b.setAttribute('aria-label', 'Bubble');
  b.style.cssText = `width:${s}px;height:${s}px;left:${Math.random() * (innerWidth - s)}px`;
  const surprise = Math.random() < .4;
  if (surprise) b.innerHTML = kakaSvg(Math.floor(Math.random() * HATS.length));
  $('bubbles').append(b);
  const sway = (Math.random() - .5) * 90;
  b.animate([{ transform: 'none' }, { transform: `translate(${sway}px,-${innerHeight * .6}px)` }, { transform: `translate(0,-${innerHeight + 320}px)` }], { duration: 6500 + Math.random() * 3000 }).onfinish = () => b.remove();
  b.onpointerdown = () => {
    Sound.play('pop'); if (surprise) Sound.play('toot', .06);
    const [x, y] = mid(b); splash(x, y); b.remove();
  };
}

/* ---------- screens ---------- */
let current = null;
function show(id) {
  current = id; $(id).hidden = false; $('home').inert = true;
  history.pushState({ id }, '');
  $(id).querySelector('.close').focus({ preventScroll: true });
}
function hide() {
  if (!current) return;
  clearInterval(bubbleTimer); document.querySelectorAll('.bub').forEach(b => b.remove());
  $('fx').replaceChildren(); $(current).hidden = true; current = null; $('home').inert = !$('door').classList.contains('open');
}
document.querySelectorAll('.close').forEach(b => b.onclick = () => { hide(); history.back(); });
addEventListener('popstate', hide);     // the phone's back button closes a screen

// Press-and-hold, so little fingers don't get there by accident.
function hold(el, ms, done, tapped) {
  let t;
  const stop = () => { clearTimeout(t); t = 0; el.classList.remove('on'); };
  el.addEventListener('pointerdown', () => { stop(); el.classList.add('on'); t = setTimeout(() => { stop(); done(); }, ms); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(ev, () => { if (t) { stop(); if (ev === 'pointerup' && tapped) tapped(); } });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat) done(); });
}
addEventListener('contextmenu', e => e.preventDefault());

/* ---------- stickers ---------- */
const PAGE = 9;
function drawStickers() {
  const n = saved.stickers.length, from = n ? Math.floor((n - 1) / PAGE) * PAGE : 0, left = from + PAGE - n;
  $('count').textContent = n;
  $('grid').innerHTML = Array.from({ length: PAGE }, (_, i) => from + i < n ? `<div class="got">${stickerArt(saved.stickers[from + i])}</div>` : '<div></div>').join('');
  const p = saved.stickers.filter(isPee).length;
  $('tally').textContent = `Kakas: ${n - p}   Pees: ${p}`;
  $('next').textContent = left ? `${left} more to fill the page!` : 'The page is full! Super Lars!';
}
$('openStickers').onclick = () => { drawStickers(); show('stickers'); Sound.play('pop'); };
const didIt = what => () => {
  const h = 1 + saved.stickers.length % (HATS.length - 1), s = what === 'pee' ? 'p' + h : h;
  saved.stickers.push(s); save(); drawStickers();
  $('prize').innerHTML = stickerArt(s); $('did').textContent = `You did a ${what}!`;
  show('party'); Sound.stopSong(); Sound.play('tada'); say(`Hooray, Lars! You did a ${what}!`);
  const colours = ['#ffc61a', '#14a3a8', '#fff', '#7a3fd0'];
  rain(50, i => i % 4 ? `<svg viewBox="0 0 20 20"><rect x="4" y="2" width="8" height="14" rx="2" fill="${colours[i % 4]}"/></svg>` : (what === 'pee' ? peeSvg : kakaSvg)(i % HATS.length));
};
const askGrownUp = () => { Sound.play('toot'); say('Ask a grown-up to hold it!'); };
hold($('didKaka'), 1500, didIt('kaka'), askGrownUp);
hold($('didPee'), 1500, didIt('pee'), askGrownUp);

/* ---------- grown-ups ---------- */
const drawVoice = () => $('voice').textContent = `Talking: ${saved.voice ? 'on' : 'off'}`;
drawVoice();
hold($('lock'), 1500, () => show('grown'), () => say('Grown-ups: hold the padlock', false));
$('voice').onclick = () => { saved.voice = !saved.voice; if (!saved.voice && window.speechSynthesis) speechSynthesis.cancel(); save(); drawVoice(); };
$('undo').onclick = () => { saved.stickers.pop(); save(); drawStickers(); $('undo').textContent = `Stickers left: ${saved.stickers.length}`; setTimeout(() => $('undo').textContent = 'Take back last sticker', 1500); };
$('relock').onclick = () => { hide(); history.back(); closeDoor('enter'); };
$('changePin').onclick = () => { hide(); history.back(); closeDoor('new'); };

/* ---------- PIN door ---------- */
let mode = 'enter', typed = '', first = '', busy = false;
const TITLES = { enter: "Who's there?", old: 'Old PIN first', new: 'New PIN', again: 'Same PIN again' };
function closeDoor(m) {
  mode = m; typed = ''; busy = false; $('door').classList.remove('open'); $('door').inert = false; $('home').inert = true;
  $('doorTitle').textContent = TITLES[m]; drawDots();
  $('doorPin').textContent = m === 'enter' ? 'Change PIN' : 'Cancel';
}
function openDoor() {
  $('door').classList.add('open'); $('door').inert = true; $('home').inert = false;
  requestWakeLock(); say('Hello Lars!');
}
function drawDots() {
  const d = $('dots');
  for (let i = 0; i < 4; i++) {
    const s = d.children[i] || d.appendChild(document.createElement('span'));
    if (i < typed.length !== !!s.firstChild) s.innerHTML = i < typed.length ? kakaSvg(0) : '';
  }
}
function wrong(title) {
  Sound.play('raspberry'); $('doorTitle').textContent = title;
  $('planks').classList.add('no');
  setTimeout(() => { $('planks').classList.remove('no'); typed = ''; busy = false; drawDots(); }, 700);
}
function key(k) {
  if (busy) return;
  if (k === 'del') { typed = typed.slice(0, -1); Sound.play('pop'); return drawDots(); }
  typed += k; Sound.note(+k); drawDots();
  if (typed.length < 4) return;
  busy = true;
  setTimeout(() => {
    if (mode === 'enter') return typed === saved.pin ? (Sound.play('tada'), openDoor()) : wrong('Oops! Try again');
    if (mode === 'old') return typed === saved.pin ? closeDoor('new') : wrong('Oops! Old PIN again');
    if (mode === 'new') { first = typed; return closeDoor('again'); }
    if (typed !== first) { mode = 'new'; return wrong('Not the same. New PIN'); }
    saved.pin = typed; save(); Sound.play('tada'); openDoor();
  }, 320);
}
$('keys').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'del'].map(k => k === '' ? '<i></i>' : `<button data-k="${k}"${k === 'del' ? ' aria-label="Delete"' : ''}>${k === 'del' ? '&#9003;' : k}</button>`).join('');
$('keys').onclick = e => { const b = e.target.closest('button'); if (b) key(b.dataset.k); };
addEventListener('keydown', e => { if ($('door').classList.contains('open') || e.target.closest('button')) return; if (/^\d$/.test(e.key)) key(e.key); if (e.key === 'Backspace') key('del'); });
hold($('heart'), 5000, () => { saved.pin = START_PIN; save(); closeDoor('enter'); $('doorTitle').textContent = 'PIN is 1234 again'; Sound.play('squeak'); }, () => Sound.play('squeak'));
// Changing the PIN from the door asks for the old one first.
$('doorPin').onclick = () => { if (!busy) closeDoor(mode === 'enter' ? 'old' : 'enter'); };
drawDots(); drawStickers();

/* ---------- keep the screen on while playing ---------- */
async function requestWakeLock() { try { await navigator.wakeLock.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { Sound.stopSong(); if (window.speechSynthesis) speechSynthesis.cancel(); }
  else if ($('door').classList.contains('open')) requestWakeLock();
});
}
