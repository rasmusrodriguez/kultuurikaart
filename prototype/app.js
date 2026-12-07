{
const {CREDITS, TAGS, COUNTIES, KIND, PLACES, EVENTS, SRC} = window.KK;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId = Object.fromEntries(PLACES.map(p => [p.id, p]));
/* Viscosa CVI graphic elements, drawn on a 100×100 grid */
const SHAPES = {
  hourglass:'M0 0H100L50 50L100 100H0L50 50Z', octagon:'M30 0H70L100 30V70L70 100H30L0 70V30Z',
  bowtie:'M0 0C25 0 45 15 46 34H54C55 15 75 0 100 0V100C75 100 55 85 54 66H46C45 85 25 100 0 100Z',
  squircle:'M50 0C85 0 100 20 100 50S85 100 50 100 0 80 0 50 15 0 50 0Z', shield:'M0 0H100V55L50 100L0 55Z', square:'M0 0H100V100H0Z',
  cross:'M25 0L50 25L75 0L100 25L75 50L100 75L75 100L50 75L25 100L0 75L25 50L0 25Z', triangle:'M100 0V100H0Z',
  star:'M25 0H75C75 14 86 25 100 25V75C86 75 75 86 75 100H25C25 86 14 75 0 75V25C14 25 25 14 25 0Z',
  eight:'M27 0C39 0 45 12 46 30H54C55 12 61 0 73 0C89 0 100 22 100 50S89 100 73 100C61 100 55 88 54 70H46C45 88 39 100 27 100C11 100 0 78 0 50S11 0 27 0Z',
  bee:'M0 0H62C86 0 100 6 100 16S86 30 62 33C86 36 100 40 100 50S86 64 62 67C86 70 100 74 100 84S86 100 62 100H0Z',
};
const shp = (name, fill, cls = 'sh', stroke = '') => `<svg class="${cls}" viewBox="-4 -4 108 108" aria-hidden="true"><path d="${SHAPES[name]}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="7" stroke-linejoin="round" paint-order="stroke"` : ''}/></svg>`;
const tagIcon = k => shp(TAGS[k].s, TAGS[k].c);
const divider = () => `<div class="divider" aria-hidden="true">${['octagon','hourglass','bowtie','squircle','shield','cross','triangle'].map((s,i)=>shp(s, ['#FFAC00','#FF4600','#0B0B0B'][i%3])).join('')}</div>`;
const LOGO = `<span class="logo" aria-hidden="true">${shp('octagon','#FFAC00')}${shp('hourglass','#FF4600')}${shp('bowtie','currentColor')}</span>`;

const T = {
  et:{brand1:'Lääne-Eesti & saarte',brand2:'kultuuri- ja loomemajanduse kaart',search:'Otsi sündmusi, kohti, tegijaid…',near:'Minu lähedal',events:'Sündmused',places:'Kohad',vmap:'Kaart',vlist:'Nimekiri',vgrid:'Ruudustik',
    all:'Kõik kuupäevad',today:'Täna',tomorrow:'Homme',weekend:'Nädalavahetus',week:'7 päeva',nEvents:n=>`${n} sündmus${n===1?'':'t'}`,nPlaces:n=>`${n} koht${n===1?'':'a'}`,
    sample:'Prototüüp. Organisatsioonid ja kohad on päris, sündmused ja lahtiolekuajad on näidised.',credits:'Fotode autorid',free:'Tasuta',until:'kuni',
    open:'Avatud täna',closed:'Täna suletud',hours:'Lahtiolekuajad',hoursSrc:'Allikas: Google Maps · uuendatud täna',upcoming:'Tulevad sündmused',noUpcoming:'Lähiajal sündmusi pole.',
    tickets:'Piletid',register:'Info',cal:'Lisa kalendrisse',dir:'Juhised',share:'Jaga',web:'Koduleht',imported:'Automaatselt imporditud',ago:h=>`${h} h tagasi`,updated:'uuendatud',
    area:'Ala, mitte täpne aadress: ateljeed ei ole avalikud külastuskohad.',empty:'Nende filtritega midagi ei leitud.',reset:'Tühjenda filtrid',
    pick:'Asukoht pole saadaval',pickTxt:'Brauser ei andnud asukohta (prototüübis tavaline). Vali näidiseks, kus sa oled:',youHere:'Sina oled siin',here:'Siin',station:'Siin oled sina',
    toastTicket:'Prototüübis: viib otse piletimüüki (Fienta, Piletilevi vms).',toastCal:'Prototüübis: laadib alla .ics faili.',toastShare:'Prototüübis: avab telefoni jagamise menüü.',
    qr:'Skaneeri ja vaata telefonis',tap:'Puuduta ekraani, et avastada',idleNow:n=>`Täna ${n} sündmust saartel ja Läänemaal`,mtr:'',kioskCredits:'Fotod: Wikimedia Commons',
    dVisitor:'Külastaja vaade',dKiosk:'Infopunkti (kioski) vaade',dEditor:'Organisatsiooni toimetaja vaade',creditsT:'Fotode autorid',creditsTxt:'Kõik fotod on Wikimedia Commonsist vabade litsentsidega. Lõplikus rakenduses kasutame organisatsioonide endi pilte.',close:'Sulge',
    weekdays:['P','E','T','K','N','R','L'],wdLong:['pühapäev','esmaspäev','teisipäev','kolmapäev','neljapäev','reede','laupäev'],months:['jaan','veebr','märts','apr','mai','juuni','juuli','aug','sept','okt','nov','dets'],
    hDays:['E','T','K','N','R','L','P'],eventsHere:n=>`${n} sündmust`,expand:'Nimekiri'},
  en:{brand1:'Western Estonia & Islands',brand2:'Culture and Creative Industries Map',search:'Search events, places, makers…',near:'Near me',events:'Events',places:'Places',vmap:'Map',vlist:'List',vgrid:'Grid',
    all:'All dates',today:'Today',tomorrow:'Tomorrow',weekend:'Weekend',week:'7 days',nEvents:n=>`${n} event${n===1?'':'s'}`,nPlaces:n=>`${n} place${n===1?'':'s'}`,
    sample:'Prototype. Organisations and places are real; events and opening hours are samples.',credits:'Photo credits',free:'Free',until:'until',
    open:'Open today',closed:'Closed today',hours:'Opening hours',hoursSrc:'Source: Google Maps · updated today',upcoming:'Upcoming events',noUpcoming:'No upcoming events.',
    tickets:'Tickets',register:'Info',cal:'Add to calendar',dir:'Directions',share:'Share',web:'Website',imported:'Imported automatically',ago:h=>`${h} h ago`,updated:'updated',
    area:'Area, not an exact address: the studios are not public venues.',empty:'Nothing matches these filters.',reset:'Clear filters',
    pick:'Location unavailable',pickTxt:'The browser did not share a location (normal in this prototype). Pick where you are for the demo:',youHere:'You are here',here:'Right here',station:'You are here',
    toastTicket:'In the real app: opens ticket sales directly (Fienta, Piletilevi etc).',toastCal:'In the real app: downloads an .ics file.',toastShare:'In the real app: opens the phone\'s share menu.',
    qr:'Scan to open on your phone',tap:'Touch the screen to explore',idleNow:n=>`${n} events today on the islands and in Läänemaa`,mtr:'Machine translated from Estonian',kioskCredits:'Photos: Wikimedia Commons',
    dVisitor:'Visitor view',dKiosk:'Info point (kiosk) view',dEditor:'Organisation editor view',creditsT:'Photo credits',creditsTxt:'All photos are from Wikimedia Commons under free licences. The real app will use the organisations\' own photos.',close:'Close',
    weekdays:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],wdLong:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],months:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    hDays:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],eventsHere:n=>`${n} events`,expand:'List'}
};
const S = {lang:'et', mode:'events', view:'map', date:'all', counties:new Set(), tags:new Set(), q:'', me:null, sel:null, kiosk:false, hidden:new Set()};
try { const l = localStorage.getItem('kk-lang'); if (l === 'en' || l === 'et') S.lang = l; } catch (e) {}
const t = k => T[S.lang][k];
const L = o => (o && typeof o === 'object') ? (o[S.lang] ?? o.et) : o;

const today = new Date(); today.setHours(0,0,0,0);
const dayDate = d => new Date(today.getFullYear(), today.getMonth(), today.getDate() + d);
const win = () => {
  const dow = today.getDay();
  if (S.date === 'today') return [0,0];
  if (S.date === 'tomorrow') return [1,1];
  if (S.date === 'weekend') return dow === 0 ? [0,0] : [(6 - dow), (7 - dow)];
  if (S.date === 'week') return [0,6];
  return [0,60];
};
const evEnd = e => e.d + (e.days || 0);
const nextDay = (e, w) => Math.max(e.d, w[0]);
const km = (a, b) => { const R=6371, r=x=>x*Math.PI/180, dLa=r(b.lat-a.lat), dLo=r(b.lon-a.lon);
  const h=Math.sin(dLa/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };
const fmtKm = d => d < 0.1 ? t('here') : d < 1 ? `${Math.round(d*1000)} m` : `${d < 10 ? d.toFixed(1) : Math.round(d)} km`;
const price = p => p === 'tasuta' ? t('free') : p;
const color = tags => TAGS[tags[0]].c;
const imgOf = (key, cls, alt) => key ? `<img class="${cls}" src="img/${key}.webp" alt="${esc(alt)}" loading="lazy">`
  : `<div class="${cls} ph" role="img" aria-label="${esc(alt)}">${shp(Object.keys(SHAPES)[[...alt].reduce((a,c)=>a+c.charCodeAt(0),0)%11],'#0B0B0B')}</div>`;
const todayIdx = () => (today.getDay() + 6) % 7;

function matchQ(...xs) { if (!S.q) return true; const q = S.q.toLowerCase(); return xs.some(x => String(x).toLowerCase().includes(q)); }
function filteredEvents() {
  const w = win();
  let r = EVENTS.filter(e => !S.hidden.has(e.id) && e.d <= w[1] && evEnd(e) >= w[0]).filter(e => {
    const p = byId[e.place];
    return (!S.counties.size || S.counties.has(p.county)) && (!S.tags.size || e.tags.some(x => S.tags.has(x)))
      && matchQ(e.title.et, e.title.en, e.desc.et, e.desc.en, p.name, COUNTIES[p.county].et);
  });
  r.forEach(e => { e._day = nextDay(e, w); e._km = S.me ? km(S.me, byId[e.place]) : null; });
  r.sort((a, b) => S.me ? (a._km - b._km) || (a._day - b._day) : (a._day - b._day) || a.t.localeCompare(b.t));
  return r;
}
function filteredPlaces() {
  const r = PLACES.filter(p => (!S.counties.size || S.counties.has(p.county)) && (!S.tags.size || p.tags.some(x => S.tags.has(x)))
    && matchQ(p.name, p.d.et, p.d.en, p.addr, KIND[p.kind].et, COUNTIES[p.county].et));
  r.forEach(p => p._km = S.me ? km(S.me, p) : null);
  if (S.me) r.sort((a, b) => a._km - b._km);
  return r;
}

/* ---------- chrome ---------- */
function applyLang() {
  document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-t]').forEach(el => { const v = t(el.dataset.t); if (typeof v === 'string') el.textContent = v; });
  document.querySelectorAll('[data-tp]').forEach(el => el.placeholder = t(el.dataset.tp));
  document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === S.lang));
}
function renderChips() {
  const dates = ['all','today','tomorrow','weekend','week'];
  let h = '';
  if (S.mode === 'events') h += dates.map(d => `<button class="chip ${S.date===d?'on':''}" data-date="${d}">${t(d)}</button>`).join('') + '<span class="sep"></span>';
  h += Object.entries(COUNTIES).map(([k,v]) => `<button class="chip ${S.counties.has(k)?'on':''}" data-county="${k}">${L(v)}</button>`).join('') + '<span class="sep"></span>';
  h += Object.entries(TAGS).map(([k,v]) => `<button class="chip ${S.tags.has(k)?'on':''}" data-tag="${k}">${tagIcon(k)}${L(v)}</button>`).join('');
  $('#chips').innerHTML = h;
  document.querySelectorAll('#mode button').forEach(b => b.classList.toggle('on', b.dataset.mode === S.mode));
  document.querySelectorAll('#view button').forEach(b => b.classList.toggle('on', b.dataset.view === S.view));
  $('#legend').innerHTML = Object.keys(TAGS).map(k => `<span>${tagIcon(k)}${L(TAGS[k])}</span>`).join('');
}

/* ---------- list ---------- */
function dateBlock(d) {
  const dt = dayDate(d);
  return `<div class="date"><small>${t('weekdays')[dt.getDay()]}</small><b>${dt.getDate()}</b><em>${t('months')[dt.getMonth()]}</em></div>`;
}
function dayLabel(d) {
  const dt = dayDate(d);
  const rel = d === 0 ? t('today') : d === 1 ? t('tomorrow') : t('wdLong')[dt.getDay()];
  return `${rel}, ${dt.getDate()}. ${t('months')[dt.getMonth()]}`;
}
function hoursToday(p) { if (!p.hours) return ''; const h = p.hours[todayIdx()]; return h === '–' ? `<span>${t('closed')}</span>` : `<span class="open">${t('open')} ${h}</span>`; }

function renderList() {
  const main = $('#main'); main.className = 'v-' + S.view + (main.classList.contains('exp') ? ' exp' : '');
  let h = '';
  if (S.mode === 'events') {
    const r = filteredEvents();
    $('#count').textContent = $('#hcount').textContent = t('nEvents')(r.length);
    let last = null;
    for (const e of r) {
      const p = byId[e.place];
      if (!S.me && e._day !== last) { h += `<div class="day">${dayLabel(e._day)}</div>`; last = e._day; }
      const meta = `<span><b>${e.days ? `${t('until')} ${dayDate(evEnd(e)).getDate()}. ${t('months')[dayDate(evEnd(e)).getMonth()]}` : e.t}</b></span><span>${esc(p.name)}</span>${e._km!=null?`<span class="dist">${fmtKm(e._km)}</span>`:''}`;
      if (S.view === 'grid') h += `<button class="card" data-ev="${e.id}"><div class="im">${imgOf(e.img||p.img,'',L(e.title))}<span class="tagd">${dayLabel(e._day).split(',')[0]}${e.days?'':' · '+e.t}</span></div><div class="cb"><div class="rt">${esc(L(e.title))}</div><div class="rm">${meta}</div></div></button>`;
      else h += `<button class="row ${S.sel?.id===e.id?'sel':''}" data-ev="${e.id}">${dateBlock(e._day)}${imgOf(e.img||p.img,'th',L(e.title))}<div><div class="rt">${esc(L(e.title))}</div><div class="rm">${meta}<span class="dots">${e.tags.map(x=>tagIcon(x)).join('')}</span></div></div></button>`;
    }
  } else {
    const r = filteredPlaces();
    $('#count').textContent = $('#hcount').textContent = t('nPlaces')(r.length);
    for (const p of r) {
      const meta = `<span>${L(KIND[p.kind])} · ${L(COUNTIES[p.county])}</span>${hoursToday(p)}${p._km!=null?`<span class="dist">${fmtKm(p._km)}</span>`:''}`;
      if (S.view === 'grid') h += `<button class="card" data-pl="${p.id}"><div class="im">${imgOf(p.img,'',p.name)}</div><div class="cb"><div class="rt">${esc(p.name)}</div><div class="rm">${meta}</div></div></button>`;
      else h += `<button class="row place ${S.sel?.id===p.id?'sel':''}" data-pl="${p.id}">${imgOf(p.img,'th',p.name)}<div><div class="rt">${esc(p.name)}</div><div class="rm">${meta}</div></div></button>`;
    }
  }
  $('#list').innerHTML = h || `<div class="empty">${t('empty')}<br><br><button class="btn" data-act="reset">${t('reset')}</button></div>`;
  renderPins();
}

/* ---------- map ---------- */
let map = null, markers = [], meMarker = null;
const TOWNS = [['Kärdla',59.0,22.745,1],['Käina',58.829,22.79],['Kõrgessaare',58.977,22.46],['Emmaste',58.70,22.60],['Haapsalu',58.943,23.54,1],['Lihula',58.687,23.84],
  ['Kuressaare',58.252,22.485,1],['Orissaare',58.561,23.08],['Muhu',58.60,23.20],['Vormsi',58.99,23.24],['Kihelkonna',58.36,22.08]];
function initMap() {
  map = new maplibregl.Map({container:'map', attributionControl:false, dragRotate:false, pitchWithRotate:false,
    bounds:[[21.75,57.9],[24.15,59.15]], fitBoundsOptions:{padding:30}, maxBounds:[[20.6,57.4],[25.2,59.7]],
    style:{version:8, sources:{}, layers:[{id:'sea', type:'background', paint:{'background-color': cssVar('--sea')}}]}});
  map.addControl(new maplibregl.NavigationControl({showCompass:false}), 'top-right');
  map.addControl(new maplibregl.AttributionControl({compact:true, customAttribution:'Piirid: geoBoundaries (CC BY 4.0) · Fotod: Wikimedia Commons'}));
  map.on('load', async () => {
    const res = await fetch('geo/counties.json'); const gj = await res.json();
    map.addSource('c', {type:'geojson', data:gj});
        map.addLayer({id:'land', type:'fill', source:'c', paint:{'fill-color':['case',['get','focus'], cssVar('--land'), cssVar('--land2')]}});
    map.addLayer({id:'coast', type:'line', source:'c', paint:{'line-color': cssVar('--ink'), 'line-width':.7, 'line-opacity':.55}});
    map.addSource('areas', {type:'geojson', data:areaGeo()});
    map.addLayer({id:'area', type:'fill', source:'areas', paint:{'fill-color':'#FFAC00','fill-opacity':.18}});
    map.addLayer({id:'areal', type:'line', source:'areas', paint:{'line-color':'#0B0B0B','line-width':1.5,'line-dasharray':[2,2]}});
    for (const [n,la,lo,big] of TOWNS) { const el = document.createElement('div'); el.className = 'town' + (big?' big':''); el.textContent = n;
      new maplibregl.Marker({element:el, anchor:'top', offset:[0,8]}).setLngLat([lo,la]).addTo(map); }
    [['Väinameri',58.75,23.35],['Läänemeri',58.45,21.85]].forEach(([n,la,lo]) => { const el=document.createElement('div'); el.className='seaname'; el.textContent=n;
      new maplibregl.Marker({element:el}).setLngLat([lo,la]).addTo(map); });
    renderPins();
  });
}
function cssVar(n) { const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const m = v.match(/light-dark\(([^,]+),([^)]+)\)/); if (!m) return v; return matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark' ? m[2].trim() : m[1].trim(); }
function areaGeo() {
  return {type:'FeatureCollection', features: PLACES.filter(p => p.area).map(p => {
    const pts = []; for (let i = 0; i <= 48; i++) { const a = i/48*2*Math.PI; pts.push([p.lon + Math.cos(a)*p.area/1000/(111*Math.cos(p.lat*Math.PI/180)), p.lat + Math.sin(a)*p.area/1000/111]); }
    return {type:'Feature', properties:{}, geometry:{type:'Polygon', coordinates:[pts]}}; })};
}
function renderPins() {
  if (!map) return;
  markers.forEach(m => m.remove()); markers = [];
  let items;
  if (S.mode === 'events') {
    const groups = {}; filteredEvents().forEach(e => (groups[e.place] ||= []).push(e));
    items = Object.entries(groups).map(([pid, evs]) => ({p:byId[pid], n:evs.length, c:color(evs[0].tags), evs}));
  } else items = filteredPlaces().map(p => ({p, n:0, c:color(p.tags)}));
  for (const it of items) {
    const el = document.createElement('button'); el.type = 'button';
    const on = S.sel && (S.sel.id === it.p.id || EVENTS.find(e=>e.id===S.sel.id)?.place === it.p.id);
    el.className = 'mk' + (on ? ' sel' : '');
    el.setAttribute('aria-label', it.p.name); el.title = it.p.name;
    const tg = S.mode === 'events' ? it.evs[0].tags[0] : it.p.tags[0];
    el.innerHTML = `<span class="pin${it.p.area ? ' area' : ''}">${shp(TAGS[tg].s, it.p.area ? '#FFAC00' : TAGS[tg].c, 'psh', '#ffffff')}${it.n > 1 ? `<b>${it.n}</b>` : ''}</span>`;
    el.addEventListener('click', ev => { ev.stopPropagation(); if (S.mode === 'events' && it.n === 1) openEvent(it.evs[0].id); else openPlace(it.p.id); });
    markers.push(new maplibregl.Marker({element:el}).setLngLat([it.p.lon, it.p.lat]).addTo(map));
  }
  if (meMarker) { meMarker.remove(); meMarker = null; }
  if (S.me) { const el = document.createElement('div'); el.className = 'me'; el.innerHTML = `<span>${esc(S.kiosk ? t('station') : t('youHere'))}</span>`;
    meMarker = new maplibregl.Marker({element:el}).setLngLat([S.me.lon, S.me.lat]).addTo(map); }
}

/* ---------- detail ---------- */
const ico = {
  time:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  pin:'<svg viewBox="0 0 24 24"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  euro:'<svg viewBox="0 0 24 24"><path d="M17 6a7 7 0 1 0 0 12M4 10h9M4 14h9"/></svg>',
  web:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
};
function credit(key) { const c = CREDITS[key]; return c ? `<span class="credit">© ${esc(c[0])} · ${esc(c[1])}</span>` : ''; }
function show(html) {
  const d = $('#detail'); d.innerHTML = `<button class="close" data-act="close" aria-label="${t('close')}">×</button>` + html; d.hidden = false; d.scrollTop = 0;
  renderList();
}
function qrBlock(path) {
  if (!window.qrcode) return '';
  const q = qrcode(0, 'M'); q.addData('https://kultuurikaart.ee/' + S.lang + '/' + path); q.make();
  return `<div class="qr">${q.createSvgTag({cellSize:4, margin:2, scalable:true})}<p>${t('qr')}</p></div>`;
}
function srcLine(src, h) { return `<div class="src">⟳ <span>${t('imported')}: <b>${esc(L(SRC[src]))}</b> · ${t('updated')} ${t('ago')(h)}</span></div>`; }
function openEvent(id) {
  const e = EVENTS.find(x => x.id === id), p = byId[e.place]; S.sel = {type:'ev', id};
  const key = e.img || p.img, d = nextDay(e, [0,60]);
  const when = e.days ? `${dayLabel(e.d)} – ${dayLabel(evEnd(e))}` : `${dayLabel(d)}, ${e.t}`;
  const dist = S.me ? ` · <span class="dist">${fmtKm(km(S.me, p))}</span>` : '';
  show(`<div class="dimg">${imgOf(key,'',L(e.title))}${credit(key)}</div><div class="db">
    <div class="kicker">${e.tags.map(x=>`<span class="ktag">${tagIcon(x)}${L(TAGS[x])}</span>`).join('')}</div>
    <h2>${esc(L(e.title))}</h2>
    ${S.lang==='en'?`<span class="mt">${t('mtr')}</span>`:''}
    <div class="facts"><div>${ico.time}<span>${when}</span></div>
      <div>${ico.pin}<span><button class="linkbtn" data-pl="${p.id}">${esc(p.name)}</button>, ${esc(p.addr)}${dist}</span></div>
      <div>${ico.euro}<span>${esc(price(e.price) || '—')}</span></div></div>
    <p>${esc(L(e.desc))}</p>
    ${S.kiosk ? qrBlock('e/' + e.id) : `<div class="acts">${e.price && e.price !== 'tasuta' ? `<button class="btn pri" data-toast="toastTicket">${t('tickets')}</button>` : ''}
      <button class="btn" data-toast="toastCal">${t('cal')}</button>
      <a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}" target="_blank" rel="noopener">${t('dir')}</a>
      <button class="btn" data-toast="toastShare">${t('share')}</button></div>`}
    ${divider()}${srcLine(e.src, e.synced)}</div>`);
  if (map && S.view === 'map') map.easeTo({center:[p.lon, p.lat], zoom:Math.max(map.getZoom(), 9), offset:[innerWidth > 800 ? -200 : 0, 0]});
}
function openPlace(id) {
  const p = byId[id]; S.sel = {type:'pl', id};
  const evs = EVENTS.filter(e => e.place === id && !S.hidden.has(e.id) && evEnd(e) >= 0).sort((a,b) => nextDay(a,[0,60]) - nextDay(b,[0,60]));
  const ti = todayIdx();
  const hours = p.hours ? `<div class="sub">${t('hours')}</div><table class="hours">${p.hours.map((h,i)=>`<tr class="${i===ti?'today':''}"><td>${t('hDays')[i]}</td><td>${h}</td></tr>`).join('')}</table><div class="src">⟳ <span>${t('hoursSrc')}</span></div>` : '';
  show(`<div class="dimg">${imgOf(p.img,'',p.name)}${credit(p.img)}</div><div class="db">
    <div class="kicker">${L(KIND[p.kind])} · ${L(COUNTIES[p.county])}${p.org?` · ${esc(p.org)}`:''}</div>
    <h2>${esc(p.name)}</h2>
    ${S.lang==='en'?`<span class="mt">${t('mtr')}</span>`:''}
    <p>${esc(L(p.d))}</p>
    <div class="facts"><div>${ico.pin}<span>${esc(p.addr)}${S.me?` · <span class="dist">${fmtKm(km(S.me,p))}</span>`:''}${p.area?`<br><small>${t('area')}</small>`:''}</span></div>
      ${p.web?`<div>${ico.web}<span><a href="https://${esc(p.web)}" target="_blank" rel="noopener">${esc(p.web)}</a></span></div>`:''}</div>
    ${S.kiosk ? qrBlock('p/' + p.id) : (!p.area ? `<div class="acts"><a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}" target="_blank" rel="noopener">${t('dir')}</a><button class="btn" data-toast="toastShare">${t('share')}</button></div>` : '')}
    ${divider()}${hours}
    <div class="sub">${t('upcoming')}</div>
    ${evs.length ? evs.map(e => `<button class="row" data-ev="${e.id}">${dateBlock(nextDay(e,[0,60]))}${imgOf(e.img||p.img,'th',L(e.title))}<div><div class="rt">${esc(L(e.title))}</div><div class="rm"><b>${e.days?t('until')+' '+dayDate(evEnd(e)).getDate()+'. '+t('months')[dayDate(evEnd(e)).getMonth()]:e.t}</b>${e.price?`<span>${esc(price(e.price))}</span>`:''}</div></div></button>`).join('') : `<p class="rm">${t('noUpcoming')}</p>`}
  </div>`);
  if (map && S.view === 'map') map.easeTo({center:[p.lon, p.lat], zoom:Math.max(map.getZoom(), p.area ? 8.5 : 9.5), offset:[innerWidth > 800 ? -200 : 0, 0]});
}
function closeDetail() { $('#detail').hidden = true; S.sel = null; renderList(); }

/* ---------- near me ---------- */
const SPOTS = [['Kärdla',59.0,22.745],['Kõrgessaare (Viscosa)',58.984,22.472],['Kuressaare',58.252,22.485],['Haapsalu',58.943,23.54]];
function setMe(me) { S.me = me; $('#near').classList.toggle('on', !!me); renderList();
  if (me && map) map.easeTo({center:[me.lon, me.lat], zoom:9}); }
function near() {
  if (S.me) { setMe(null); return; }
  let done = false;
  const fallback = () => { if (done) return; done = true; modal(`<h3>${t('pick')}</h3><p>${t('pickTxt')}</p><div class="opts">${SPOTS.map((s,i)=>`<button class="btn" data-spot="${i}">${s[0]}</button>`).join('')}</div>`); };
  try { navigator.geolocation.getCurrentPosition(pos => { if (done) return; done = true; setMe({lat:pos.coords.latitude, lon:pos.coords.longitude}); }, fallback, {timeout:4000}); } catch (e) { fallback(); }
  setTimeout(fallback, 4500);
}

/* ---------- misc ui ---------- */
function modal(html) { $('#mbox').innerHTML = html + `<p><button class="btn" data-act="mclose">${t('close')}</button></p>`; $('#modal').hidden = false; }
let tt; function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 3200); }
function credits() {
  const used = {}; PLACES.forEach(p => p.img && (used[p.img] = p.name)); EVENTS.forEach(e => e.img && (used[e.img] ||= L(e.title)));
  modal(`<h3>${t('creditsT')}</h3><p>${t('creditsTxt')}</p><ul>${Object.entries(CREDITS).map(([k,c]) => `<li>${esc(used[k]||k)}: ${esc(c[0])}, ${esc(c[1])}, <a href="${esc(c[2])}" target="_blank" rel="noopener">Wikimedia Commons</a></li>`).join('')}</ul><p class="rm">Piirid / boundaries: geoBoundaries, CC BY 4.0.</p>`);
}
function rerender() { applyLang(); renderChips(); renderList(); if (!$('#detail').hidden && S.sel) (S.sel.type === 'ev' ? openEvent : openPlace)(S.sel.id); if (!$('#editor').hidden) renderEditor(); }

document.addEventListener('click', ev => {
  const b = ev.target.closest('button,a'); if (!b) return;
  const d = b.dataset;
  if (d.lang) { S.lang = d.lang; try { localStorage.setItem('kk-lang', S.lang); } catch (e) {} rerender(); }
  else if (d.mode) { S.mode = d.mode; closeDetail(); renderChips(); renderList(); }
  else if (d.view) { S.view = d.view; renderChips(); renderList(); if (map) setTimeout(() => map.resize(), 30); }
  else if (d.date) { S.date = d.date; renderChips(); renderList(); }
  else if (d.county) { S.counties.has(d.county) ? S.counties.delete(d.county) : S.counties.add(d.county); renderChips(); renderList(); }
  else if (d.tag) { S.tags.has(d.tag) ? S.tags.delete(d.tag) : S.tags.add(d.tag); renderChips(); renderList(); }
  else if (d.ev) openEvent(d.ev);
  else if (d.pl) openPlace(d.pl);
  else if (d.toast) toast(t(d.toast));
  else if (d.spot) { const s = SPOTS[+d.spot]; $('#modal').hidden = true; setMe({lat:s[1], lon:s[2]}); }
  else if (d.act === 'close') closeDetail();
  else if (d.act === 'mclose') $('#modal').hidden = true;
  else if (d.act === 'credits') credits();
  else if (d.act === 'reset') { S.counties.clear(); S.tags.clear(); S.q = ''; $('#q').value = ''; S.date = 'all'; renderChips(); renderList(); }
  else if (d.act === 'home') { ev.preventDefault(); location.hash = ''; closeDetail(); }
  else if (b.id === 'near') near();
  else if (b.id === 'handle') $('#main').classList.toggle('exp');
  else if (b.id === 'demobtn') $('#demomenu').hidden = !$('#demomenu').hidden;
  if (b.closest('#demomenu')) $('#demomenu').hidden = true;
  if (b.dataset.ed) edAction(b);
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') $('#modal').hidden = true; });
$('#q').addEventListener('input', e => { S.q = e.target.value.trim(); renderList(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#modal').hidden) $('#modal').hidden = true; else if (!$('#detail').hidden) closeDetail(); } });

/* ---------- kiosk ---------- */
const STATION = {lat:58.984, lon:22.472};
let idleT, slideT, clockT;
function kioskOn() {
  S.kiosk = true; document.body.classList.add('kiosk'); S.me = STATION;
  if (!$('.clock')) { const c = document.createElement('span'); c.className = 'clock'; $('.top').appendChild(c); }
  const tick = () => { const n = new Date(); $('.clock').textContent = n.toLocaleTimeString('et-EE', {hour:'2-digit', minute:'2-digit'}); };
  tick(); clearInterval(clockT); clockT = setInterval(tick, 15000);
  ['pointerdown','keydown'].forEach(x => document.addEventListener(x, bump, true));
  bump(); renderList(); if (map) setTimeout(() => { map.resize(); map.easeTo({center:[22.75,58.75], zoom:7.6}); }, 50);
}
function kioskOff() { S.kiosk = false; document.body.classList.remove('kiosk'); S.me = null; clearTimeout(idleT); $('#idle').hidden = true; $('.clock')?.remove();
  ['pointerdown','keydown'].forEach(x => document.removeEventListener(x, bump, true)); }
function bump() { if (!S.kiosk) return; clearTimeout(idleT); idleT = setTimeout(idle, 60000); }
function idle() {
  closeDetail(); S.q=''; $('#q').value=''; S.tags.clear(); S.counties.clear(); S.date='all'; S.mode='events'; S.view='map'; renderChips(); renderList();
  const keys = ['viscosa','klinnus','hlinnus','pikkmaja','muhu','kkk','kopu'];
  const n = EVENTS.filter(e => e.d <= 0 && evEnd(e) >= 0).length;
  const el = $('#idle'); el.hidden = false;
  el.innerHTML = `<div class="slides">${keys.map((k,i)=>`<img src="img/${k}.webp" alt="" class="${i?'':'on'}">`).join('')}<div class="cap"><div class="ilogo">${LOGO}</div><h1>${t('brand1')}<br>${t('brand2')}</h1><div class="now">${t('idleNow')(n)}</div></div></div>
    <div class="tap"><span>${t('tap')}</span><span class="lang"><button data-lang="et">ET</button><button data-lang="en">EN</button></span></div>`;
  let i = 0; clearInterval(slideT); slideT = setInterval(() => { const im = el.querySelectorAll('img'); im[i].classList.remove('on'); i = (i+1) % im.length; im[i].classList.add('on'); }, 5000);
}
$('#idle').addEventListener('click', e => { if (e.target.closest('[data-lang]')) return; $('#idle').hidden = true; clearInterval(slideT); bump(); });

/* ---------- organisation editor ---------- */
const ORG = 'viscosa';
const SOURCES = [
  {k:'facebook', n:'Facebook', c:'#1877f2', i:'f', d:'facebook.com/viscosakultuuritehas', st:'ok', h:2, found:3},
  {k:'fienta', n:'Fienta', c:'#1a1a1a', i:'F', d:{et:'Korraldaja: Viscosa Kultuuritehas',en:'Organiser: Viscosa Kultuuritehas'}, st:'ok', h:2, found:1},
  {k:'piletilevi', n:'Piletilevi', c:'#e30613', i:'P', d:{et:'Korraldaja leht',en:'Organiser page'}, st:'ok', h:5, found:1},
  {k:'web', n:{et:'Koduleht',en:'Website'}, c:'#0f3c4a', i:'W', d:{et:'viscosa.ee/kava · leitud schema.org sündmuste andmed',en:'viscosa.ee/programme · schema.org event data found'}, st:'ok', h:6, found:2},
  {k:'google', n:'Google Maps', c:'#34a853', i:'G', d:{et:'Lahtiolekuajad, aadress, telefon',en:'Opening hours, address, phone'}, st:'ok', h:1, found:null},
  {k:'instagram', n:'Instagram', c:'#c13584', i:'I', d:{et:'Ainult lingina profiilis (sündmusi ei impordita)',en:'Profile link only (no event import)'}, st:'warn', h:null, found:null},
];
const ET = {
  et:{title:'Toimetaja vaade',role:'Sisse logitud: Viscosa Kultuuritehase toimetaja',back:'Vaata kaardil',
    srcT:'Andmeallikad',srcP:'Rakendus kogub sündmused ja info siit ise, iga paari tunni tagant. Käsitsi pole vaja midagi sisestada.',sync:'Sünkrooni',synced:'uuendatud',ago:h=>`${h} h tagasi`,found:n=>`${n} sündmust`,connected:'Ühendatud',linkOnly:'Ainult link',addSrc:'+ Lisa allikas',
    evT:'Sündmused',evP:'Imporditud sündmused lähevad kohe avalikuks. Saad neid peita või parandada; sinu parandusi järgmine import üle ei kirjuta.',
    th:['Sündmus','Aeg','Allikas','Nähtav'],dupe:'1 duplikaat ühendati automaatselt: sama kontsert oli nii Facebookis kui Fientas.',
    prT:'Profiil',prP:'Täidetud automaatselt kodulehelt ja Google Mapsist. Muuda, mida soovid.',
    f:['Nimi','Kirjeldus (ET)','Description (EN)','Aadress','Lahtiolekuajad','Koduleht','Sotsiaalmeedia','Pildid','Video'],
    from:{web:'kodulehelt',google:'Google Maps',mt:'masintõlge',man:'käsitsi'},
    addT:'Lisa andmeallikas',addP:'Kleebi link. Rakendus tuvastab tüübi ise ja kontrollib, kas sealt saab sündmusi lugeda.',check:'Kontrolli',
    checkRes:'Leitud 4 tulevast sündmust. Allikas lisatud, esimene import käib.',syncT:'Sünkroniseerimine käib… valmis: andmed on värsked.',hidT:'Sündmus peidetud: seda ei näidata enam kaardil.',showT:'Sündmus on jälle nähtav.',editT:'Prototüübis: avaneb muutmise vorm. Muudetud väljad lukustatakse importimise eest.',upT:'Prototüübis: pildi üleslaadimine.',
    hoursV:'K–N 12–18, R 12–20, L 11–20, P 11–17',vid:'youtube.com/… (lisa link)'},
  en:{title:'Editor view',role:'Signed in: editor for Viscosa Kultuuritehas',back:'View on map',
    srcT:'Data sources',srcP:'The app collects events and info from these by itself, every few hours. Nothing needs to be entered by hand.',sync:'Sync now',synced:'updated',ago:h=>`${h} h ago`,found:n=>`${n} events`,connected:'Connected',linkOnly:'Link only',addSrc:'+ Add source',
    evT:'Events',evP:'Imported events go live straight away. You can hide or correct them; the next import never overwrites your corrections.',
    th:['Event','When','Source','Visible'],dupe:'1 duplicate merged automatically: the same concert was on both Facebook and Fienta.',
    prT:'Profile',prP:'Filled in automatically from the website and Google Maps. Change anything you like.',
    f:['Name','Description (ET)','Description (EN)','Address','Opening hours','Website','Social media','Photos','Video'],
    from:{web:'from website',google:'Google Maps',mt:'machine translated',man:'manual'},
    addT:'Add a data source',addP:'Paste a link. The app detects the type and checks whether events can be read from it.',check:'Check',
    checkRes:'Found 4 upcoming events. Source added, first import running.',syncT:'Syncing… done: data is fresh.',hidT:'Event hidden: it no longer shows on the map.',showT:'Event is visible again.',editT:'In the real app: opens the edit form. Edited fields are locked against imports.',upT:'In the real app: photo upload.',
    hoursV:'Wed–Thu 12–18, Fri 12–20, Sat 11–20, Sun 11–17',vid:'youtube.com/… (add link)'}
};
function renderEditor() {
  const e = ET[S.lang], p = byId[ORG];
  const evs = EVENTS.filter(x => x.place === ORG);
  $('#editor').innerHTML = `<div class="ed-top">${LOGO}<div><h1>Viscosa Kultuuritehas</h1><div class="role">${e.role}</div></div>
    <div class="lang"><button data-lang="et" class="${S.lang==='et'?'on':''}">ET</button><button data-lang="en" class="${S.lang==='en'?'on':''}">EN</button></div><a class="btn" href="#">${e.back}</a></div>
  <div class="ed">
    <section class="ed-card"><h2>${e.srcT}</h2><p>${e.srcP}</p>
      ${SOURCES.map((s,i) => `<div class="srcrow"><div class="sico" style="background:${s.c}">${s.i}</div><div><b>${esc(L(s.n))}</b><div class="rm">${esc(L(s.d))}</div></div>
        <div class="rm">${s.st==='ok'?`<span class="pill ok">${e.connected}</span>`:`<span class="pill warn">${e.linkOnly}</span>`} ${s.h!=null?`${e.synced} <span data-h="${i}">${e.ago(s.h)}</span>`:''}${s.found!=null?` · ${e.found(s.found)}`:''}</div>
        ${s.h!=null?`<button class="btn" data-ed="sync" data-i="${i}">${e.sync}</button>`:'<span></span>'}</div>`).join('')}
      <p><button class="btn pri" data-ed="add">${e.addSrc}</button></p></section>
    <section class="ed-card"><h2>${e.evT}</h2><p>${e.evP}</p>
      <div class="scroll"><table class="evt"><thead><tr><th>${e.th[0]}</th><th>${e.th[1]}</th><th class="hm">${e.th[2]}</th><th>${e.th[3]}</th><th></th></tr></thead><tbody>
      ${evs.map(x => `<tr class="${S.hidden.has(x.id)?'off':''}"><td><b>${esc(L(x.title))}</b></td><td>${dayLabel(x.d).split(',')[1]} ${x.t}</td><td class="hm">${esc(L(SRC[x.src]))}</td>
        <td><button class="sw ${S.hidden.has(x.id)?'':'on'}" data-ed="vis" data-id="${x.id}" aria-label="${e.th[3]}"></button></td><td><button class="btn" data-ed="edit" aria-label="Edit">✎</button></td></tr>`).join('')}
      </tbody></table></div><div class="note">${e.dupe}</div></section>
    <section class="ed-card"><h2>${e.prT}</h2><p>${e.prP}</p>
      ${[[e.f[0], esc(p.name), e.from.web],[e.f[1], esc(p.d.et), e.from.web],[e.f[2], esc(p.d.en), e.from.mt],[e.f[3], esc(p.addr), e.from.google],[e.f[4], e.hoursV, e.from.google],
         [e.f[5], 'viscosa.ee', e.from.web],[e.f[6], 'Facebook · Instagram', e.from.web],
         [e.f[7], `<div class="thumbs"><img src="img/viscosa.webp" alt=""><button class="add" data-ed="up" aria-label="Upload">+</button></div>`, e.from.man],[e.f[8], `<span class="rm">${e.vid}</span>`, e.from.man]]
        .map(([k,v,f]) => `<div class="fld"><span>${k}</span><span>${v}</span><span class="from">${f}</span></div>`).join('')}
    </section></div>`;
}
function edAction(b) {
  const e = ET[S.lang], a = b.dataset.ed;
  if (a === 'vis') { const id = b.dataset.id; S.hidden.has(id) ? (S.hidden.delete(id), toast(e.showT)) : (S.hidden.add(id), toast(e.hidT)); renderEditor(); renderList(); }
  else if (a === 'sync') { const s = SOURCES[+b.dataset.i]; b.textContent = '⟳ …'; setTimeout(() => { s.h = 0; renderEditor(); toast(e.syncT); }, 900); }
  else if (a === 'edit') toast(e.editT);
  else if (a === 'up') toast(e.upT);
  else if (a === 'add') modal(`<h3>${e.addT}</h3><p>${e.addP}</p><label class="search" style="background:var(--soft);max-width:none"><input id="srcurl" type="url" value="https://www.facebook.com/events/…" style="color:var(--ink)"></label><p><button class="btn pri" data-ed="check">${e.check}</button></p>`);
  else if (a === 'check') { $('#modal').hidden = true; toast(e.checkRes); }
}

/* ---------- routing ---------- */
function route() {
  const h = location.hash.slice(1);
  $('#editor').hidden = h !== 'toimetaja';
  $('#app').hidden = h === 'toimetaja';
  if (h === 'toimetaja') renderEditor();
  if (h === 'kiosk') kioskOn(); else if (S.kiosk) { kioskOff(); renderList(); }
  if (map) setTimeout(() => map.resize(), 30);
}
window.addEventListener('hashchange', route);

$('#logo').outerHTML = LOGO;
applyLang(); renderChips(); renderList();
if (window.maplibregl) initMap(); else $('#map').innerHTML = '<p class="empty">Map library failed to load.</p>';
route();
}
