/* MVR Diag - interfaz */
(function () {
  'use strict';
  const O = globalThis.OBD, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = { elm: null, kind: null, info: {}, dtc: { '03': null, '07': null, '0A': null }, tab: '03', mon: null, ff: null, sel: new Set(), vals: {}, hist: {}, minmax: {}, live: false, rec: null, volt: null };
  const MODES = { '03': 'Confirmados', '07': 'Pendientes', '0A': 'Permanentes' };

  /* ---------- utilidades UI ---------- */
  let toastT;
  function toast(m) { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => t.style.display = 'none', 4200); }
  function busy(m) { $('#busy').classList.toggle('on', !!m); if (m) $('#busyM').textContent = m; }
  function show(id) { $$('.screen').forEach(s => s.classList.toggle('on', s.id === 's-' + id)); $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.s === id)); $('main').scrollTop = 0; if (id === 'rep') renderHist(); }
  function dialog(title, html, buttons) {
    $('#dlgT').textContent = title; $('#dlgB').innerHTML = html;
    $('#dlgF').innerHTML = buttons.map((b, i) => `<button class="btn ${b.cls || 'alt'}" style="flex:1" data-d="${i}">${esc(b.t)}</button>`).join('');
    $('#dlg').classList.add('on');
    $('#dlgF').onclick = e => { const i = e.target.closest('[data-d]'); if (!i) return; $('#dlg').classList.remove('on'); const f = buttons[+i.dataset.d].f; f && f(); };
  }
  const fmt = (v, u) => v == null ? '—' : (Math.abs(v) >= 1000 || u === 'rpm' || u === 'km' || u === 's' || u === 'min' ? Math.round(v) : Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(1));

  /* ---------- estado de conexion ---------- */
  function setStatus(txt, state) { $('#stat').textContent = txt; $('#dot').className = 'dot ' + (state || ''); }
  function renderConn() {
    const c = !!(S.elm && S.elm.connected && S.elm.ready);
    $('#connBtns').innerHTML = c
      ? '<button class="btn" data-act="scan">Escanear de nuevo</button><button class="btn alt" data-act="disc">Desconectar</button>'
      : (O.elm.BleTransport.supported() ? '<button class="btn" data-act="connBle">Conectar Bluetooth LE</button>' : '<button class="btn" disabled>Bluetooth no disponible</button>') + '<button class="btn alt" data-act="connDemo">Modo demo</button>';
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), ble = O.elm.BleTransport.supported();
    let h = '';
    if (!c) {
      if (!ble) h += `<div class="warn"><b>Este navegador no permite Bluetooth web.</b> ${ios ? 'En iPhone, Safari no lo soporta: abre esta misma dirección con la app gratuita <b>Bluefy</b> (App Store).' : 'Usa Chrome en Android o un navegador con Web Bluetooth.'} Mientras tanto puedes probar todo con el <b>modo demo</b>.</div>`;
      h += `<div class="info"><b>Antes de conectar:</b> pon el adaptador en el puerto OBD2 (bajo el volante), da contacto o arranca el motor y busca el adaptador en la lista. Sirve solo para adaptadores <b>Bluetooth LE (4.0)</b>. Los de WiFi y Bluetooth clásico no se pueden usar desde una web.</div>`;
    }
    $('#help').innerHTML = h;
  }

  /* ---------- conexion ---------- */
  async function connect(kind) {
    if (S.elm) await disconnect(true);
    try {
      busy(kind === 'ble' ? 'Elige tu adaptador en la lista…' : 'Preparando el coche simulado…');
      const t = kind === 'ble' ? new O.elm.BleTransport() : new O.sim.SimTransport();
      const e = new O.elm.ELM(t); S.elm = e; S.kind = kind;
      e.onlog = addLog; e.onclose = () => { setStatus('Desconectado', ''); S.live = false; updLiveBtn(); renderConn(); toast('Se perdió la conexión con el adaptador'); };
      await e.open();
      setStatus('Iniciando…', 'busy');
      await e.init(m => busy(m));
      setStatus((kind === 'demo' ? 'Demo' : t.name), 'on');
      renderConn();
      await scan();
    } catch (err) {
      busy(false); setStatus('Sin conexión', ''); toast(err && err.message ? err.message : String(err)); S.elm && S.elm.t.close(); S.elm = null; renderConn();
    }
  }
  async function disconnect(silent) {
    S.live = false; updLiveBtn();
    if (S.elm) { try { await S.elm.t.close(); } catch (e) { } S.elm = null; }
    if (!silent) { setStatus('Sin conexión', ''); renderConn(); toast('Desconectado'); }
  }

  /* ---------- escaneo completo ---------- */
  async function scan() {
    const e = S.elm; if (!e) return;
    const wasLive = S.live; S.live = false; await new Promise(r => setTimeout(r, 120));
    try {
      const I = S.info;
      busy('Leyendo VIN y datos del vehículo…');
      I.proto = e.proto; I.elmVer = e.version; I.nPids = e.supported.size;
      I.vin = await e.readVIN().catch(() => null);
      I.vinInfo = I.vin ? O.pids.decodeVIN(I.vin) : null;
      I.cal = await e.readInfo('04').catch(() => null);
      I.obd = e.supported.has(0x1C) ? await e.readText(0x1C).catch(() => null) : null;
      I.fuel = e.supported.has(0x51) ? await e.readText(0x51).catch(() => null) : null;
      I.ecus = await e.listECUs().catch(() => []);
      S.volt = await e.voltage().catch(() => null); I.volt = S.volt;
      busy('Leyendo estado de los monitores…');
      S.mon = await e.monitorStatus().catch(() => null);
      busy('Leyendo códigos de avería…');
      for (const m of ['03', '07', '0A']) S.dtc[m] = await e.readDTC(m).catch(() => null);
      busy('Leyendo datos congelados…');
      S.ff = (S.dtc['03'] && S.dtc['03'].length) || (S.dtc['07'] && S.dtc['07'].length) ? await e.freezeFrame().catch(() => null) : null;
      I.date = new Date().toISOString();
    } finally { busy(false); }
    renderAll();
    const n = (S.dtc['03'] || []).length;
    toast(n ? n + ' fallo(s) confirmado(s) en la centralita' : 'Sin fallos confirmados');
    if (wasLive) liveStart();
  }
  async function readDtc() {
    if (!S.elm || !S.elm.ready) return toast('Conecta primero el adaptador');
    S.live = false; await new Promise(r => setTimeout(r, 100)); busy('Leyendo fallos…');
    try { for (const m of ['03', '07', '0A']) S.dtc[m] = await S.elm.readDTC(m).catch(() => null); S.mon = await S.elm.monitorStatus().catch(() => null); if ((S.dtc['03'] || []).length) S.ff = await S.elm.freezeFrame().catch(() => null); else S.ff = null; } finally { busy(false); }
    renderAll();
  }
  async function deep() {
    if (!S.elm || !S.elm.ready) return toast('Conecta primero el adaptador');
    S.live = false; await new Promise(r => setTimeout(r, 100));
    try { busy('Lectura avanzada…'); S.deep = await S.elm.deepScan(m => busy(m)); } catch (e) { toast('Error en la lectura avanzada: ' + e.message); } finally { busy(false); }
    renderDtc();
    toast(S.deep && S.deep.found.length ? S.deep.found.length + ' fallo(s) encontrados por vía avanzada' : 'La vía avanzada no ha encontrado fallos');
  }
  function clearAsk() {
    if (!S.elm || !S.elm.ready) return toast('Conecta primero el adaptador');
    dialog('¿Borrar los fallos?', `<p style="margin-top:0">Se borrarán los fallos almacenados, los <b>datos congelados</b> y se <b>reiniciarán los monitores de preparación</b> (necesitarás conducir un tiempo para que se completen; antes de ese momento no pasarías una ITV).</p><div class="warn"><b>Ojo:</b> borrar no arregla la avería. Si el problema sigue, el testigo volverá a encenderse. Anota o guarda el informe antes.</div><p style="margin-bottom:0">Contacto puesto, y mejor con el motor parado.</p>`,
      [{ t: 'Cancelar' }, { t: 'Borrar fallos', cls: '', f: doClear }]);
  }
  async function doClear() {
    S.live = false; await new Promise(r => setTimeout(r, 100)); busy('Borrando fallos…');
    try {
      const ok = await S.elm.clearDTC();
      await new Promise(r => setTimeout(r, 1200));
      for (const m of ['03', '07', '0A']) S.dtc[m] = await S.elm.readDTC(m).catch(() => null);
      S.mon = await S.elm.monitorStatus().catch(() => null); S.ff = null;
      busy(false); renderAll();
      const left = (S.dtc['03'] || []).length;
      toast(!ok ? 'La centralita no confirmó el borrado (prueba con el motor parado)' : left ? 'Borrado enviado, pero quedan ' + left + ' fallo(s)' : 'Fallos borrados correctamente');
    } catch (e) { busy(false); toast('No se pudo borrar: ' + e.message); }
  }

  /* ---------- pintar pantallas ---------- */
  function renderAll() { renderHome(); renderDtc(); renderLive(); }
  function renderHome() {
    const I = S.info, v = I.vinInfo, c = !!(S.elm && S.elm.ready), n = (S.dtc['03'] || []).length;
    const mil = $('#mil');
    if (!c) { mil.className = 'mil'; $('#milT').textContent = 'Sin conexión'; $('#milS').textContent = 'Conecta el adaptador ELM327 para empezar'; }
    else if (S.mon && S.mon.mil || n) { mil.className = 'mil on'; $('#milT').textContent = (S.mon && S.mon.mil ? 'Testigo MIL encendido' : 'Fallos detectados'); $('#milS').textContent = n + ' fallo(s) confirmado(s) · ' + (S.dtc['07'] || []).length + ' pendiente(s)'; }
    else { mil.className = 'mil ok'; $('#milT').textContent = 'Todo en orden'; $('#milS').textContent = 'Sin fallos guardados en la centralita'; }
    const rows = [];
    const kv = (a, b) => b ? rows.push(`<div class="kv"><span>${a}</span><span>${esc(b)}</span></div>`) : 0;
    if (c) {
      kv('Marca (por VIN)', v && v.make); kv('País de fabricación', v && v.country); kv('Año modelo (VIN)', v && v.year);
      kv('VIN', I.vin); kv('Modelo / motor', I.nhtsa); kv('Calibración ECU', I.cal); kv('Combustible', I.fuel); kv('Norma OBD', I.obd);
      kv('Protocolo', I.proto); kv('Batería / alternador', S.volt != null ? S.volt.toFixed(1) + ' V' : null); kv('Adaptador', I.elmVer); kv('PIDs soportados', I.nPids ? I.nPids + ' parámetros' : null);
      if (I.ecus && I.ecus.length) kv('Módulos que responden', I.ecus.map(x => x.name).join(', '));
      if (v && v.valid && !I.nhtsa) rows.push('<div style="padding-top:8px;display:flex"><button class="btn sm ghost" style="flex:1" data-act="vinOnline">Modelo y motor online (NHTSA)</button></div>');
    }
    $('#veh').innerHTML = rows.length ? rows.join('') : '<div class="empty">Sin datos todavía</div>';
    $('#ready').innerHTML = S.mon ? S.mon.items.map(i => `<div class="mon"><span>${esc(i.name)}</span><span class="${i.done ? 'ok' : 'no'}">${i.done ? '✔ Completo' : '… Pendiente'}</span></div>`).join('') + `<div class="lab" style="margin-top:8px">${S.mon.diesel ? 'Motor diésel (encendido por compresión)' : 'Motor de gasolina (encendido por chispa)'}</div>` : '<div class="empty">Sin datos todavía</div>';
    const b = $('#bdg'); b.style.display = n ? '' : 'none'; b.textContent = n;
    $('#nCodes').textContent = O.dtc.count();
  }
  function renderDtc() {
    $('#dtcTabs').innerHTML = Object.keys(MODES).map(m => `<button data-tab="${m}" class="${S.tab === m ? 'on' : ''}">${MODES[m]} (${S.dtc[m] ? S.dtc[m].length : '–'})</button>`).join('');
    const list = S.dtc[S.tab], vin = S.info.vinInfo;
    const warn = (S.elm && S.elm.ready && S.mon && S.mon.count > 0 && !(S.dtc['03'] || []).length) ? `<div class="warn"><b>La centralita dice que hay ${S.mon.count} fallo(s), pero no he conseguido leer sus códigos.</b> Abre la pestaña <b>Consola</b>, pulsa «Copiar registro» y envíamelo para corregirlo.</div>` : '';
    if (!S.elm || !S.elm.ready) { $('#dtcList').innerHTML = '<div class="empty">Conecta el adaptador para leer los fallos</div>'; $('#ffBox').innerHTML = ''; return; }
    if (list == null) { $('#dtcList').innerHTML = warn + '<div class="empty">La centralita no ha contestado a esta lectura. Pulsa «Leer fallos» para reintentar; si sigue igual, es que este servicio no lo soporta o hay un problema de comunicación. No significa que no haya fallos.</div>'; }
    else if (!list.length) { $('#dtcList').innerHTML = warn + `<div class="empty">${warn ? 'No se han podido leer códigos' : '✔ Sin fallos ' + MODES[S.tab].toLowerCase()}</div>`; }
    else $('#dtcList').innerHTML = list.map(c => {
      const d = O.dtc.lookup(c, vin), q = encodeURIComponent(c + ' ' + (d.make || '') + ' causas solución');
      return `<div class="dtc s${d.sev}"><div class="h" data-tog><div class="code">${c}</div><div><div class="nm">${esc(d.name)}</div><div class="meta"><span class="chip s${d.sev}">Gravedad ${d.sevText}</span>${d.sys ? `<span class="chip">${esc(d.sys)}</span>` : ''}</div></div></div>
      <div class="d"><div class="lab">Tipo de código</div>${esc(d.std)}
      ${d.causes.length ? `<div class="lab" style="margin-top:8px">Causas probables (de más a menos habitual)</div><ul>${d.causes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${d.tip ? `<div class="tip"><b>Consejo:</b> ${esc(d.tip)}</div>` : ''}
      <div class="diy"><div class="lab">🔧 Lo puedes probar tú · dificultad <b class="dl${d.diy.lvl}">${d.diy.lvlText}</b></div><ol>${d.diy.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="lab" style="margin-top:4px">Si no mejora, o ante la duda, taller. Hazlo siempre con el motor parado y frío.</div></div>
      <a class="lnk" target="_blank" rel="noopener" href="https://www.google.com/search?q=${q}">Buscar este código para tu coche ↗</a></div></div>`;
    }).join('');
    const dp = S.deep;
    $('#deepBox').innerHTML = dp ? `<div class="card" style="margin-top:12px"><h2>Lectura avanzada (experimental)</h2>${dp.found.length ? dp.found.map(x => { const d = O.dtc.lookup(x.code, vin); return `<div class="kv"><span><b>${x.code}</b> · ${esc(d.name)}</span><span>${esc(x.src)}${x.status != null ? ' · estado 0x' + x.status.toString(16).toUpperCase() : ''}</span></div>`; }).join('') : '<div class="empty" style="padding:10px">Sin fallos por esta vía</div>'}<div class="lab" style="margin-top:8px">Qué se ha probado</div><div style="font-size:14px;color:var(--mut);line-height:1.35">${dp.tried.map(esc).join('<br>')}</div></div>` : '';
    const ff = S.ff;
    $('#ffBox').innerHTML = ff && ff.code ? `<div class="card" style="margin-top:12px"><h2>Datos congelados · ${esc(ff.code)}</h2><div class="lab" style="margin-bottom:6px">Condiciones del coche en el instante en que se guardó el fallo</div>${ff.data.map(x => `<div class="kv"><span>${esc(x.name)}</span><span>${fmt(x.value, x.unit)} ${esc(x.unit)}</span></div>`).join('')}</div>` : '';
  }

  /* ---------- datos en vivo ---------- */
  const PRESETS = { basic: [0x0C, 0x0D, 0x05, 0x04, 0x11, 0x0B, 0x0F, 0x42, 0x2F, 0x5C], mix: [0x0C, 0x06, 0x07, 0x14, 0x24, 0x10, 0x0B, 0x44, 0x04], diesel: [0x0C, 0x0D, 0x05, 0x23, 0x0B, 0x7C, 0x5C, 0x04, 0x5E, 0x62], none: [] };
  function liveIds() { const out = []; for (const p of S.sel) if (S.elm && S.elm.supported.has(p) && O.pids.P[p]) out.push(p); return out; }
  function renderLive() {
    const c = !!(S.elm && S.elm.ready);
    $('#liveEmpty').style.display = c ? 'none' : 'block'; $('#liveEmpty').textContent = 'Conecta el adaptador para ver datos en vivo';
    const g = (k, label, max, unit) => `<div class="gauge"><svg viewBox="0 0 120 70"><path d="M10 62A50 50 0 0 1 110 62" fill="none" stroke="#25262a" stroke-width="10" stroke-linecap="butt" pathLength="100"/><path id="ga-${k}" d="M10 62A50 50 0 0 1 110 62" fill="none" stroke="#D0161D" stroke-width="10" pathLength="100" stroke-dasharray="0 100"/></svg><div class="v" id="gv-${k}">–</div><div class="u">${unit}</div></div>`;
    $('#gauges').innerHTML = c ? g('rpm', 'RPM', 7000, 'rpm') + g('speed', 'km/h', 220, 'km/h') : '';
    const ids = c ? liveIds() : [];
    $('#tiles').innerHTML = ids.filter(p => p !== 0x0C && p !== 0x0D).map(p => { const d = O.pids.P[p]; return `<div class="tile" id="t-${p}"><div class="n">${esc(d.name)}</div><div class="v" id="tv-${p}">–<small>${esc(d.unit)}</small></div><div class="mm" id="tm-${p}">&nbsp;</div><svg viewBox="0 0 100 30" preserveAspectRatio="none"><polyline id="ts-${p}" fill="none" stroke="#D0161D" stroke-width="1.6" vector-effect="non-scaling-stroke" points=""/></svg></div>`; }).join('') + (c && S.l100 != null ? `<div class="tile"><div class="n">Consumo estimado</div><div class="v" id="tv-l100">–<small>L/100 km</small></div></div>` : '');
  }
  function updLiveBtn() { const b = $('#liveBtn'); if (b) b.textContent = S.live ? '■ Parar' : '▶ Iniciar'; const r = $('#recBtn'); if (r) r.textContent = S.rec ? '■ Parar grabación (' + S.rec.rows.length + ')' : '● Grabar'; }
  async function liveStart() {
    if (!S.elm || !S.elm.ready) return toast('Conecta primero el adaptador');
    if (!S.sel.size) PRESETS.basic.forEach(p => S.sel.add(p));
    S.live = true; updLiveBtn(); renderLive();
    const e = S.elm; let n = 0;
    while (S.live && S.elm === e && e.connected) {
      const ids = Array.from(new Set([0x0C, 0x0D, ...liveIds()])).filter(p => e.supported.has(p));
      for (const p of ids) {
        if (!S.live) break;
        // los PIDs lentos (temperaturas, niveles) se leen 1 de cada 4 vueltas
        const slow = [0x05, 0x0F, 0x2F, 0x5C, 0x42, 0x46, 0x33].includes(p);
        if (slow && n % 4) continue;
        try { const v = await e.readPid(p); if (v != null) push(p, v); } catch (er) { if (!e.connected) break; }
      }
      if (S.sel.has(0x42) === false && n % 10 === 0) { const vv = await e.voltage().catch(() => null); if (vv) { S.volt = vv; $('#volt').textContent = ' · ' + vv.toFixed(1) + 'V'; } }
      computeL100();
      if (S.rec) { const row = { t: Date.now() }; for (const p of Object.keys(S.vals)) row[O.pids.P[p].key] = S.vals[p]; S.rec.rows.push(row); updLiveBtn(); }
      n++;
    }
    S.live = false; updLiveBtn();
  }
  function computeL100() {
    const sp = S.vals[0x0D]; if (!(S.sel.has(0x10) || S.sel.has(0x5E)) || sp == null) return;
    let lh = S.vals[0x5E]; if (lh == null && S.vals[0x10] != null) lh = S.vals[0x10] * 3600 / (14.7 * 745);
    S.l100 = lh != null && sp > 3 ? Math.min(60, lh / sp * 100) : null;
    const el = $('#tv-l100'); if (el) el.innerHTML = (S.l100 != null ? S.l100.toFixed(1) : '–') + '<small>L/100 km</small>';
  }
  function push(p, v) {
    S.vals[p] = v; const h = S.hist[p] = S.hist[p] || []; h.push(v); if (h.length > 60) h.shift();
    const mm = S.minmax[p] = S.minmax[p] || [v, v]; mm[0] = Math.min(mm[0], v); mm[1] = Math.max(mm[1], v);
    const d = O.pids.P[p];
    if (p === 0x0C || p === 0x0D) {
      const k = p === 0x0C ? 'rpm' : 'speed', mx = p === 0x0C ? 7000 : 220;
      const a = $('#ga-' + k), t = $('#gv-' + k); if (a) a.setAttribute('stroke-dasharray', Math.min(100, v / mx * 100).toFixed(1) + ' 100'); if (t) t.textContent = Math.round(v);
      return;
    }
    const el = $('#tv-' + p); if (!el) return;
    el.innerHTML = fmt(v, d.unit) + '<small>' + esc(d.unit) + '</small>';
    $('#tm-' + p).textContent = 'mín ' + fmt(mm[0], d.unit) + ' · máx ' + fmt(mm[1], d.unit);
    const tile = $('#t-' + p); tile.classList.toggle('hot', (p === 0x05 && v > 105) || (p === 0x5C && v > 130) || (p === 0x3C && v > 850));
    tile.classList.toggle('lo', (p === 0x42 && v < 12) || (p === 0x2F && v < 10));
    const lo = d.min, hi = d.max, pts = h.map((y, i) => (i / Math.max(1, 59) * 100).toFixed(1) + ',' + (28 - Math.max(0, Math.min(1, (y - lo) / ((hi - lo) || 1))) * 26).toFixed(1)).join(' ');
    $('#ts-' + p).setAttribute('points', pts);
  }
  function pickOpen() {
    if (!S.elm || !S.elm.ready) return toast('Conecta primero el adaptador');
    const by = {}; Array.from(S.elm.supported).sort((a, b) => a - b).forEach(p => { const d = O.pids.P[p]; if (d && p !== 0x0C && p !== 0x0D) (by[d.grp] = by[d.grp] || []).push(d); });
    $('#pickBody').innerHTML = Object.keys(by).map(g => `<div class="grp">${g}</div>` + by[g].map(d => `<label class="chk"><input type="checkbox" data-pid="${d.pid}" ${S.sel.has(d.pid) ? 'checked' : ''}>${esc(d.name)}<small>${d.unit} · PID ${d.hex}</small></label>`).join('')).join('') || '<div class="empty">Este coche no informa de parámetros en vivo</div>';
    $('#pick').classList.add('on');
  }
  function pickClose() { $('#pick').classList.remove('on'); renderLive(); }

  /* ---------- informe ---------- */
  function reportData() {
    const I = S.info, v = I.vinInfo || {}, vin = I.vinInfo;
    const d = {}; Object.keys(MODES).forEach(m => d[m] = (S.dtc[m] || []).map(c => O.dtc.lookup(c, vin)));
    return { I, v, d };
  }
  function reportText() {
    const { I, v, d } = reportData(); const L = [];
    L.push('MVR DIAG · Informe de diagnóstico OBD2', new Date().toLocaleString('es-ES'), '');
    L.push('VEHÍCULO'); if (I.vin) L.push('VIN: ' + I.vin); if (v.make) L.push('Marca: ' + v.make + (v.country ? ' (' + v.country + ')' : '') + (v.year ? ' · año modelo ' + v.year : '')); if (I.nhtsa) L.push('Modelo/motor: ' + I.nhtsa); if (I.proto) L.push('Protocolo: ' + I.proto); if (I.volt) L.push('Batería: ' + I.volt.toFixed(1) + ' V');
    Object.keys(MODES).forEach(m => { L.push('', 'FALLOS ' + MODES[m].toUpperCase() + ' (' + d[m].length + ')'); d[m].forEach(x => { L.push(`${x.code} – ${x.name} [gravedad ${x.sevText}]`); if (x.causes.length) L.push('   Causas: ' + x.causes.join('; ')); L.push('   Puedes probar (' + x.diy.lvlText + '): ' + x.diy.steps.join(' · ')); }); });
    if (S.ff && S.ff.code) { L.push('', 'DATOS CONGELADOS (' + S.ff.code + ')'); S.ff.data.forEach(x => L.push(`${x.name}: ${fmt(x.value, x.unit)} ${x.unit}`)); }
    if (S.mon) { L.push('', 'MONITORES'); S.mon.items.forEach(i => L.push(`${i.name}: ${i.done ? 'completo' : 'pendiente'}`)); }
    return L.join('\n');
  }
  function reportHtml() {
    const { I, v, d } = reportData(); const t = (rows) => '<table>' + rows.join('') + '</table>';
    let h = `<h1>MVR Diag · Informe de diagnóstico OBD2</h1><div>${new Date().toLocaleString('es-ES')}</div><h3>Vehículo</h3>` + t([['VIN', I.vin], ['Marca', v.make], ['País', v.country], ['Año modelo (VIN)', v.year], ['Modelo / motor', I.nhtsa], ['Combustible', I.fuel], ['Protocolo', I.proto], ['Batería', I.volt ? I.volt.toFixed(1) + ' V' : '']].filter(r => r[1]).map(r => `<tr><td width="35%">${r[0]}</td><td><b>${esc(r[1])}</b></td></tr>`));
    Object.keys(MODES).forEach(m => { h += `<h3>Fallos ${MODES[m].toLowerCase()} (${d[m].length})</h3>` + (d[m].length ? t(d[m].map(x => `<tr><td width="14%"><b>${x.code}</b></td><td><b>${esc(x.name)}</b> · gravedad ${x.sevText}<br>${esc(x.sys)}${x.causes.length ? '<br>Causas probables: ' + esc(x.causes.join('; ')) : ''}${x.tip ? '<br><i>' + esc(x.tip) + '</i>' : ''}<br><b>Puedes probar (${x.diy.lvlText}):</b> ${esc(x.diy.steps.join(' · '))}</td></tr>`)) : '<div>Ninguno</div>'); });
    if (S.ff && S.ff.code) h += `<h3>Datos congelados (${S.ff.code})</h3>` + t(S.ff.data.map(x => `<tr><td>${esc(x.name)}</td><td>${fmt(x.value, x.unit)} ${esc(x.unit)}</td></tr>`));
    if (S.mon) h += '<h3>Monitores de preparación</h3>' + t(S.mon.items.map(i => `<tr><td>${esc(i.name)}</td><td>${i.done ? 'Completo' : 'Pendiente'}</td></tr>`));
    return h + '<p style="margin-top:16px;color:#666">Informe orientativo generado con un adaptador ELM327. Verifica con un profesional antes de reparar.</p>';
  }
  function repSave() {
    if (!S.elm || !S.info.date) return toast('Haz un escaneo primero');
    const h = JSON.parse(localStorage.getItem('mvrdiag.hist') || '[]');
    h.unshift({ date: S.info.date, vin: S.info.vin || '', make: (S.info.vinInfo || {}).make || '', codes: S.dtc['03'] || [], pend: S.dtc['07'] || [], text: reportText() });
    localStorage.setItem('mvrdiag.hist', JSON.stringify(h.slice(0, 15))); renderHist(); toast('Guardado en el historial');
  }
  function renderHist() {
    const h = JSON.parse(localStorage.getItem('mvrdiag.hist') || '[]');
    $('#hist').innerHTML = h.length ? h.map((x, i) => `<div data-hist="${i}" style="cursor:pointer"><span>${new Date(x.date).toLocaleString('es-ES')} · ${esc(x.make || x.vin || 'Coche')}</span><span>${x.codes.length ? x.codes.join(' ') : 'sin fallos'}</span></div>`).join('') : '<div class="empty">Aún no hay diagnósticos guardados</div>';
  }
  function download(name, text, type) {
    const f = new File([text], name, { type: type || 'text/plain' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).catch(() => { });
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function csvLive() {
    const R = S.rec || S.recDone;
    if (!R || !R.rows.length) return toast('Primero graba datos en la pestaña «En vivo»');
    const keys = Array.from(new Set(R.rows.flatMap(r => Object.keys(r)).filter(k => k !== 't')));
    const t0 = R.rows[0].t; const out = ['tiempo_s,' + keys.join(',')];
    R.rows.forEach(r => out.push(((r.t - t0) / 1000).toFixed(2) + ',' + keys.map(k => r[k] != null ? (+r[k]).toFixed(3) : '').join(',')));
    download('mvrdiag-grabacion.csv', out.join('\n'), 'text/csv');
  }
  async function vinOnline() {
    const vin = S.info.vin; if (!vin) return;
    try {
      busy('Consultando NHTSA…');
      const r = await fetch('https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvalues/' + encodeURIComponent(vin) + '?format=json'); const j = (await r.json()).Results[0];
      const parts = [j.Make, j.Model, j.ModelYear, j.DisplacementL && (parseFloat(j.DisplacementL).toFixed(1) + ' L'), j.FuelTypePrimary, j.EngineHP && (j.EngineHP + ' CV')].filter(Boolean);
      S.info.nhtsa = parts.length > 1 ? parts.join(' · ') : 'Sin datos para este VIN (frecuente en coches europeos)';
    } catch (e) { toast('No se pudo consultar (¿sin internet?)'); }
    busy(false); renderHome();
  }

  /* ---------- consola ---------- */
  function addLog(e) { const t = $('#term'); if (!t) return; const d = document.createElement('div'); d.className = e.dir; d.textContent = (e.dir === 'tx' ? '→ ' : e.dir === 'rx' ? '← ' : '! ') + e.txt; t.appendChild(d); while (t.children.length > 300) t.removeChild(t.firstChild); t.scrollTop = t.scrollHeight; }
  async function termSend(c) {
    c = (c || $('#termIn').value).trim(); if (!c) return; $('#termIn').value = '';
    if (!S.elm || !S.elm.connected) return toast('Conecta primero el adaptador');
    const wasLive = S.live; S.live = false; await new Promise(r => setTimeout(r, 150));
    try { await S.elm.send(c.toUpperCase(), 6000); } catch (e) { }
    if (wasLive) liveStart();
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-act]'); const t = e.target.closest('[data-tab]'), s = e.target.closest('#nav [data-s]'), tg = e.target.closest('[data-tog]'), q = e.target.closest('[data-q]'), pr = e.target.closest('[data-preset]'), hi = e.target.closest('[data-hist]');
    if (s) return show(s.dataset.s);
    if (t) { S.tab = t.dataset.tab; return renderDtc(); }
    if (tg) return tg.parentElement.classList.toggle('open');
    if (q) return termSend(q.dataset.q);
    if (hi) { const x = JSON.parse(localStorage.getItem('mvrdiag.hist') || '[]')[+hi.dataset.hist]; return dialog('Diagnóstico guardado', `<pre style="white-space:pre-wrap;font:13px/1.35 ui-monospace,monospace;margin:0">${esc(x.text)}</pre>`, [{ t: 'Cerrar' }, { t: 'Compartir', cls: '', f: () => download('mvrdiag-informe.txt', x.text) }]); }
    if (pr) { S.sel = new Set(PRESETS[pr.dataset.preset]); return pickOpen(); }
    if (!a) return;
    ({
      connBle: () => connect('ble'), connDemo: () => connect('demo'), scan, disc: () => disconnect(), readDtc, clearAsk,
      deep, liveToggle: () => { if (S.live) { S.live = false; } else liveStart(); },
      recToggle: () => {
        if (S.rec) { S.recDone = S.rec; S.rec = null; updLiveBtn(); toast(S.recDone.rows.length + ' muestras grabadas · exporta el CSV en Informe'); }
        else { S.rec = { rows: [] }; updLiveBtn(); toast('Grabando…'); if (!S.live) liveStart(); }
      },
      copyLog: () => { const t = (S.elm ? S.elm.log : []).map(x => (x.dir === 'tx' ? '> ' : '< ') + x.txt).join('\n'); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Registro copiado: pégalo en el chat'), () => download('mvrdiag-registro.txt', t)); },
      pickOpen, pickClose, termSend: () => termSend(), vinOnline, csvLive, repSave,
      repPrint: () => { if (!S.info.date) return toast('Haz un escaneo primero'); $('#rep').innerHTML = reportHtml(); window.print(); },
      repShare: () => { if (!S.info.date) return toast('Haz un escaneo primero'); const x = reportText(); navigator.share ? navigator.share({ title: 'Diagnóstico OBD2', text: x }).catch(() => { }) : navigator.clipboard.writeText(x).then(() => toast('Informe copiado')); }
    }[a.dataset.act] || (() => { }))();
  });
  document.addEventListener('change', e => { const p = e.target.dataset && e.target.dataset.pid; if (p) { e.target.checked ? S.sel.add(+p) : S.sel.delete(+p); } });
  $('#termIn').addEventListener('keydown', e => { if (e.key === 'Enter') termSend(); });

  renderConn(); renderAll();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
  window.MVR = { S, connect, scan };   // para pruebas
})();
