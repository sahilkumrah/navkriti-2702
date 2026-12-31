/* ===== MUSIC: to change it, replace assets/audio/background.mp3 with another MP3 of the same name ===== */
const MUSIC_FILE = "assets/audio/background.mp3";

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let audio = null, fader = 0;
function fade(to, then){ clearInterval(fader); fader=setInterval(()=>{ const d=to-audio.volume; if(Math.abs(d)<.03){ audio.volume=to; clearInterval(fader); then&&then(); } else audio.volume+=Math.sign(d)*.025; }, 60); }
function playMusic(){ audio.play().then(()=>fade(.55)).catch(()=>{ $('toast').textContent='Tap ♫ to play the music.'; $('toast').hidden=false; setTimeout(()=>$('toast').hidden=true,3500); }); }
function stopMusic(){ fade(0,()=>audio.pause()); }
if (MUSIC_FILE) {
  audio = new Audio(MUSIC_FILE); audio.loop = true; audio.volume = 0; audio.preload = 'auto';
  audio.onplay = () => $('snd').textContent = '❚❚';
  audio.onpause = () => $('snd').textContent = '♫';
  /* quiet when the guest switches to another tab or app, back when they return */
  let resume=false;
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){ resume=!audio.paused; audio.pause(); } else if(resume) playMusic(); });
}
$('snd').onclick = () => {
  if (!audio) { $('toast').hidden = false; setTimeout(() => $('toast').hidden = true, 2500); return; }
  if (audio.paused) { playMusic(); } else { stopMusic(); }
};

/* rose petals: a gentle shower when the cover opens, then a stray one now and then */
function petals(n, spread){ if(calm) return; for(let i=0;i<n;i++){ const p=document.createElement('i'), q=document.createElement('i'), s=16+Math.random()*20, d=9+Math.random()*8;
  p.className='petal'; p.style.cssText=`left:${Math.random()*100}%;width:${s}px;height:${s}px;--x:${(Math.random()*2-1)*140}px;animation-duration:${d}s;animation-delay:${Math.random()*spread}s`;
  q.style.cssText=`background-image:url(assets/images/petal${i%3}.webp);--r:${Math.random()*360}deg;animation-duration:${3+Math.random()*3}s`;
  p.append(q); p.onanimationend=e=>{ if(e.target===p) p.remove(); }; document.body.append(p); } }

/* behind the cover, the page is out of reach of the keyboard until it opens */
const page=[document.querySelector('header'),document.querySelector('main'),$('snd')]; page.forEach(e=>e.inert=true);

function enter(){
  page.forEach(e=>e.inert=false);
  if (audio) playMusic();
  $('gate').classList.add('open'); document.body.classList.remove('locked'); petals(innerWidth<700?16:30,6);
  setTimeout(()=>{ $('gate').hidden = true; }, calm ? 0 : 1500);
}
$('openM').onclick = enter;

setInterval(()=>{ if($('gate').hidden && !document.hidden) petals(1,2); }, 5000);

/* mobile menu, active link, back to top */
const nav=$('nav'), links=[...nav.querySelectorAll('a')], secs=links.map(a=>document.querySelector(a.getAttribute('href')));
$('menu').onclick = () => $('menu').setAttribute('aria-expanded', nav.classList.toggle('show'));
links.forEach(a => a.addEventListener('click', () => { nav.classList.remove('show'); $('menu').setAttribute('aria-expanded','false'); }));
function onScroll(){ let cur=0; secs.forEach((s,i)=>{ if(s.getBoundingClientRect().top < innerHeight*0.4) cur=i; });
  links.forEach((a,i)=>a.classList.toggle('on',i===cur)); $('top').hidden = scrollY < 600; }
addEventListener('scroll', onScroll, {passive:true}); onScroll();
$('top').onclick = () => scrollTo({top:0, behavior: calm?'auto':'smooth'});

/* ceremony brush strokes paint in when they come into view */
if('IntersectionObserver' in window){ document.documentElement.classList.add('js');
  const seen=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('seen'); seen.unobserve(e.target); } }),{threshold:.35});
  document.querySelectorAll('.art').forEach(e=>seen.observe(e)); }

/* countdown to the first ceremony, 26 Feb 2027 1:00 PM IST */
const start=new Date('2027-02-26T13:00:00+05:30'), end=new Date('2027-02-27T23:59:00+05:30');
function tick(){ const now=Date.now(), s=Math.floor((start-now)/1000);
  if(s<=0){ $('count').textContent = now<end ? 'The celebrations have begun!' : 'Thank you for your blessings!'; return; }
  $('count').innerHTML=[['Days',s/86400],['Hours',s/3600%24],['Mins',s/60%60],['Secs',s%60]].map(([l,v])=>`<div>${Math.floor(v)}<small>${l}</small></div>`).join(''); }
tick(); setInterval(tick,1000);

/* RSVP */
const F=$('f'), fields=[...F.querySelectorAll('input,select,textarea')];

/* "All events of this day" follows, and is followed by, that day's boxes */
const groups=[...F.querySelectorAll('.dg')].map(g=>({all:g.querySelector('.allc'), evs:[...g.querySelectorAll('.evc')], day:g.querySelector('p').textContent}));
function syncAll(){ groups.forEach(g=>{ const n=g.evs.filter(e=>e.checked).length; g.all.checked=n===g.evs.length; g.all.indeterminate=n>0&&n<g.evs.length; }); }
groups.forEach(g=>g.all.addEventListener('change',()=>g.evs.forEach(e=>e.checked=g.all.checked)));

function problem(){
  if(!$('nm').value.trim()) return 'Please enter your name.';
  if($('ph').value.replace(/\D/g,'').length<10) return 'Please enter a valid mobile number.';
  if(!$('yes').checked && !$('no').checked) return 'Please tell us whether you will attend.';
  if($('yes').checked && !(+$('num').value>=1 && Number.isInteger(+$('num').value))) return 'Please enter the number of guests.';
  return ''; }
const picked=g=>g.evs.filter(e=>e.checked).map(e=>e.value).join(', ');
const niceDate=()=>$('arr').value ? new Date($('arr').value+'T12:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}) : '';
const niceTime=()=>$('arrt').value ? new Date('2027-02-26T'+$('arrt').value).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',hour12:true}) : '';
function answers(){ const yes=$('yes').checked, v=x=>yes?x:'';
  return { name:$('nm').value.trim(), mobile:$('ph').value.trim(), attendance:yes?'Joyfully Accept':'Regretfully Decline', guests:v($('num').value),
    events26:v(picked(groups[0])), events27:v(picked(groups[1])), arrivalDate:v(niceDate()), arrivalTime:v(niceTime()), travelMode:v($('mode').value), accommodation:v($('acc').value), message:$('msg').value.trim() }; }
function message(){ const a=answers();
  const t=['*RSVP – Navein & Kritika* (#नवकृति)','Name: '+a.name,'Mobile: '+a.mobile,'Attendance: '+a.attendance];
  if($('yes').checked) t.push('Guests: '+a.guests, groups[0].day+': '+(a.events26||'-'), groups[1].day+': '+(a.events27||'-'), 'Arrival: '+([a.arrivalDate,a.arrivalTime].filter(Boolean).join(', ')||'-'), 'Travel mode: '+(a.travelMode||'-'), 'Accommodation assistance: '+a.accommodation);
  if(a.message) t.push('Message: '+a.message);
  return t.join('\n'); }
function link(){ $('send').href='https://wa.me/917798572979?text='+encodeURIComponent(message()); }
F.addEventListener('input',()=>{ $('err').textContent=''; });
F.addEventListener('change',()=>{ syncAll(); link(); });
F.addEventListener('submit',e=>e.preventDefault());
$('send').addEventListener('click',e=>{ const p=problem(); $('err').textContent=p; if(p) e.preventDefault(); else link(); });

/* keeps typed answers if the Claude preview reloads */
const val=e=>/radio|checkbox/.test(e.type)?e.checked:e.value;
window.claude?.hot?.snapshot?.(()=>Object.fromEntries(fields.map(e=>[e.id,val(e)])));
const boot=d=>{ if(d && !Array.isArray(d)) fields.forEach(e=>{ if(e.id in d) /radio|checkbox/.test(e.type)?e.checked=d[e.id]:e.value=d[e.id]; }); syncAll(); link(); };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);

/* Claude's preview cannot embed Google Maps; the map buttons still work there */
if(/claude/.test(location.hostname)) { $('map').remove(); $('venue').classList.add('nomap'); }
