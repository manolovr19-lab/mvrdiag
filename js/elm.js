/* MVR Diag - cliente ELM327: transporte BLE + protocolo OBD2 */
(function (O) {
  'use strict';
  const DTC = () => O.dtc, PID = () => O.pids;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ================= Transporte Bluetooth LE (Web Bluetooth) ================= */
  const BLE_PROFILES = [
    { svc: 0xFFF0, rx: 0xFFF1, tx: 0xFFF2 },
    { svc: 0xFFE0, rx: 0xFFE1, tx: 0xFFE1 },
    { svc: 0x18F0, rx: 0x2AF0, tx: 0x2AF1 },
    { svc: 'e7810a71-73ae-499d-8c15-faa9aef0c3f2', rx: 'bef8d6c9-9c21-4c9e-b632-bd58c1009f9f', tx: 'bef8d6c9-9c21-4c9e-b632-bd58c1009f9f' },
    { svc: '49535343-fe7d-4ae5-8fa9-9fafd205e455', rx: '49535343-1e4d-4bd9-ba61-23c647249616', tx: '49535343-8841-43f4-a8d4-ecbe34729bb3' }
  ];
  class BleTransport {
    constructor() { this.name = 'Bluetooth LE'; this.dev = null; this.txc = null; this.dec = new TextDecoder(); this.enc = new TextEncoder(); }
    static supported() { return typeof navigator !== 'undefined' && !!navigator.bluetooth; }
    async open(onData) {
      this.dev = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: BLE_PROFILES.map(p => p.svc) });
      this.name = this.dev.name || 'Adaptador BLE';
      const srv = await this.dev.gatt.connect();
      let ok = false;
      for (const p of BLE_PROFILES) {
        try {
          const s = await srv.getPrimaryService(p.svc);
          const rx = await s.getCharacteristic(p.rx);
          this.txc = p.tx === p.rx ? rx : await s.getCharacteristic(p.tx);
          await rx.startNotifications();
          rx.addEventListener('characteristicvaluechanged', e => onData(this.dec.decode(e.target.value)));
          ok = true; break;
        } catch (e) { /* probar siguiente perfil */ }
      }
      if (!ok) throw new Error('No encuentro el servicio serie del adaptador. ¿Es un ELM327 Bluetooth LE?');
      this.dev.addEventListener('gattserverdisconnected', () => this.onclose && this.onclose());
    }
    async write(s) {
      const d = this.enc.encode(s);
      for (let i = 0; i < d.length; i += 20) {
        const ch = d.slice(i, i + 20);
        if (this.txc.writeValueWithoutResponse) await this.txc.writeValueWithoutResponse(ch); else await this.txc.writeValue(ch);
      }
    }
    async close() { try { this.dev && this.dev.gatt.connected && this.dev.gatt.disconnect(); } catch (e) { } }
  }

  /* ================= Cliente ELM327 ================= */
  class ELM {
    constructor(transport) {
      this.t = transport; this.buf = ''; this.pending = null; this.chain = Promise.resolve();
      this.log = []; this.onlog = null; this.proto = ''; this.isCAN = true; this.version = ''; this.connected = false; this.supported = new Set();
    }
    _log(dir, txt) { const e = { t: Date.now(), dir, txt }; this.log.push(e); if (this.log.length > 600) this.log.shift(); this.onlog && this.onlog(e); }
    async open() {
      this.t.onclose = () => { this.connected = false; this.onclose && this.onclose(); };
      await this.t.open(s => this._rx(s));
      this.connected = true;
    }
    _rx(s) {
      this.buf += s;
      const i = this.buf.indexOf('>');
      if (i >= 0 && this.pending) {
        const txt = this.buf.slice(0, i); this.buf = this.buf.slice(i + 1);
        const p = this.pending; this.pending = null; clearTimeout(p.to);
        const lines = txt.split(/[\r\n]+/).map(l => l.trim()).filter(l => l && l !== p.cmd && !/^SEARCHING/i.test(l));
        this._log('rx', lines.join(' | ') || '(vacío)');
        p.res(lines);
      }
    }
    /* envia un comando y devuelve las lineas de respuesta */
    send(cmd, timeout = 4000) {
      const run = () => new Promise(async (res, rej) => {
        this.buf = '';
        this._log('tx', cmd);
        this.pending = { cmd, res, to: setTimeout(() => { this.pending = null; this._log('err', 'timeout ' + cmd); rej(new Error('Sin respuesta a ' + cmd)); }, timeout) };
        try { await this.t.write(cmd + '\r'); } catch (e) { clearTimeout(this.pending.to); this.pending = null; rej(e); }
      });
      const p = this.chain.then(run, run);
      this.chain = p.catch(() => { });
      return p;
    }
    async at(cmd, timeout) { try { return await this.send(cmd, timeout); } catch (e) { return []; } }

    async init(progress) {
      const say = m => progress && progress(m);
      say('Reiniciando adaptador…');
      let r = await this.at('ATZ', 5000);
      this.version = (r.join(' ').match(/ELM\d+[^|]*/i) || [''])[0].trim();
      await this.at('ATE0'); await this.at('ATL0'); await this.at('ATS0'); await this.at('ATH0'); await this.at('ATAT1'); await this.at('ATST64');
      say('Buscando protocolo de la centralita…');
      let ok = false;
      for (let k = 0; k < 2 && !ok; k++) {
        r = await this.at('ATSP0', 3000);
        const l = await this.at('0100', 20000);
        ok = l.some(x => /41\s?00/.test(x.replace(/\s/g, '')));
        if (!ok && /UNABLE|ERROR|NO DATA|STOPPED/i.test(l.join(' '))) { await sleep(800); }
      }
      if (!ok) throw new Error('No consigo hablar con la centralita. Pon el contacto (o arranca el motor) y vuelve a intentarlo.');
      const dp = (await this.at('ATDPN')).join('').replace(/\s/g, '');
      this.protoNum = dp.replace(/^A/, '');
      this.isCAN = ['6', '7', '8', '9'].includes(this.protoNum);
      const names = { 1: 'SAE J1850 PWM', 2: 'SAE J1850 VPW', 3: 'ISO 9141-2', 4: 'ISO 14230-4 KWP (5 baudios)', 5: 'ISO 14230-4 KWP (rápido)', 6: 'ISO 15765-4 CAN (11 bit, 500 kb)', 7: 'ISO 15765-4 CAN (29 bit, 500 kb)', 8: 'ISO 15765-4 CAN (11 bit, 250 kb)', 9: 'ISO 15765-4 CAN (29 bit, 250 kb)' };
      this.proto = names[this.protoNum] || ('Protocolo ' + dp);
      say('Leyendo PIDs soportados…');
      await this.loadSupported();
      this.ready = true;
      return true;
    }

    /* ---------- parsing ---------- */
    static msgs(lines) {
      const out = []; let cur = null;
      for (let raw of lines) {
        let l = raw.replace(/\s/g, '').toUpperCase();
        if (!l || /[^0-9A-F:]/.test(l)) continue;           // no es hex (NO DATA, etc.)
        if (/^[0-9A-F]:/.test(l)) { if (cur !== null) cur += l.slice(2); continue; }
        if (/^[0-9A-F]{3}$/.test(l)) { if (cur !== null) out.push(cur); cur = ''; continue; } // cabecera de longitud multi-trama
        if (cur !== null) { out.push(cur); cur = null; }
        out.push(l);
      }
      if (cur !== null) out.push(cur);
      return out;
    }
    static bytes(hex) { const b = []; for (let i = 0; i + 1 < hex.length; i += 2) b.push(parseInt(hex.substr(i, 2), 16)); return b; }

    async query(mode, pid, timeout) {   // devuelve bytes de datos o null
      const cmd = mode + (pid != null ? pid.toString(16).toUpperCase().padStart(2, '0') : '');
      const lines = await this.send(cmd, timeout || 3500);
      const resp = (parseInt(mode, 16) + 0x40).toString(16).toUpperCase() + (pid != null ? pid.toString(16).toUpperCase().padStart(2, '0') : '');
      for (const m of ELM.msgs(lines)) {
        const i = m.indexOf(resp);
        if (i >= 0 && i <= 2) return ELM.bytes(m.slice(i + resp.length));
      }
      return null;
    }

    async loadSupported() {
      this.supported = new Set();
      for (let base = 0; base <= 0xC0; base += 0x20) {
        const b = await this.query('01', base).catch(() => null);
        if (!b || b.length < 4) break;
        for (let i = 0; i < 32; i++) if (b[Math.floor(i / 8)] & (0x80 >> (i % 8))) this.supported.add(base + i + 1);
        if (!this.supported.has(base + 0x20)) break;
      }
      return this.supported;
    }

    async voltage() { const r = await this.at('ATRV'); const m = (r.join(' ').match(/(\d+(?:\.\d+)?)\s*V/i) || [])[1]; return m ? parseFloat(m) : null; }

    async readPid(pid) {
      const def = PID().P[pid]; const b = await this.query('01', pid, 2500);
      if (!b || !def) return null;
      const v = def.f(b); return Number.isFinite(v) ? v : null;
    }
    async readText(pid) {
      const b = await this.query('01', pid); if (!b) return null; const t = PID().TXT[pid]; return t.map[b[0]] || ('Código ' + b[0]);
    }
    async monitorStatus() { const b = await this.query('01', 1); return b && PID().decodeMonitor(b); }

    async readVIN() {
      const lines = await this.send('0902', 6000);
      let s = '';
      for (const m of ELM.msgs(lines)) {
        const i = m.indexOf('4902'); if (i < 0) continue;
        const b = ELM.bytes(m.slice(i + 6));      // 49 02 + n.º de mensaje
        s += b.filter(c => c >= 0x20 && c < 0x7F).map(c => String.fromCharCode(c)).join('');
      }
      s = s.replace(/[^A-Z0-9]/g, '');
      return s.length >= 17 ? s.slice(-17) : (s || null);
    }
    async readInfo(subpid) {
      const lines = await this.send('09' + subpid, 6000); let s = '';
      for (const m of ELM.msgs(lines)) { const i = m.indexOf('49' + subpid); if (i >= 0) s += ELM.bytes(m.slice(i + 6)).filter(c => c >= 0x20 && c < 0x7F).map(c => String.fromCharCode(c)).join(''); }
      return s.trim() || null;
    }

    /* ---------- DTC ---------- */
    async readDTC(mode, opt) {
      opt = opt || {};            // '03' confirmados, '07' pendientes, '0A' permanentes. null = la centralita no contesto
      const resp = (parseInt(mode, 16) + 0x40).toString(16).toUpperCase().padStart(2, '0');
      for (let intento = 0; intento < (opt.tries || 3); intento++) {
        const lines = await this.send(mode, opt.timeout || 9000).catch(() => []);
        this.lastRaw = this.lastRaw || {}; this.lastRaw[mode] = lines.join(' | ');
        const codes = []; let valid = false;
        for (const m of ELM.msgs(lines)) {
          const i = m.indexOf(resp); if (i < 0 || i > 2) continue;
          valid = true;
          let b = ELM.bytes(m.slice(i + 2));
          // formato CAN: 1.er byte = n.º de codigos; otros protocolos: solo pares
          const known = /^[1-9]$/.test(this.protoNum || '');
          const useCount = known ? this.isCAN : (b.length >= 1 && b[0] * 2 <= b.length - 1 && b.slice(1 + b[0] * 2).every(x => x === 0));
          if (useCount && b.length) b = b.slice(1, 1 + b[0] * 2);
          for (let k = 0; k + 1 < b.length; k += 2) { if (b[k] === 0 && b[k + 1] === 0) continue; const c = DTC().fromBytes(b[k], b[k + 1]); if (!codes.includes(c)) codes.push(c); }
        }
        if (valid) return codes;
        // sin respuesta valida (NO DATA, CAN ERROR, BUS BUSY...): reintentar
        await sleep(500);
      }
      return null;
    }
    async clearDTC() { const l = await this.send('04', 8000); return l.some(x => /44/.test(x.replace(/\s/g, ''))); }


    /* ---------- lectura avanzada (solo lectura): direccion fisica, UDS 0x19 y KWP 0x18 ---------- */
    async deepScan(progress) {
      const res = { found: [], tried: [] };
      const add = (code, src, st) => { if (!res.found.some(x => x.code === code)) res.found.push({ code, src, status: st }); };
      const say = m => progress && progress(m);
      try {
        for (const id of ['7E0', '7E1']) {
          say('Probando módulo ' + id + '…');
          const ok = (await this.at('ATSH' + id)).join('').includes('OK');
          if (!ok) { res.tried.push(id + ': el adaptador no acepta cambiar de módulo'); continue; }
          for (const mode of ['03', '07']) {
            const c = await this.readDTC(mode, { tries: 1, timeout: 3500 });
            res.tried.push(id + ' modo ' + mode + ': ' + (c === null ? 'sin respuesta' : c.length + ' fallo(s)'));
            (c || []).forEach(x => add(x, 'OBD físico ' + id + ' modo ' + mode, null));
          }
          // UDS ISO 14229: 19 02 FF -> 59 02 mascara + (DTC alto, DTC bajo, byte Ford, estado)
          let l = await this.send('1902FF', 4500).catch(() => []);
          let got = false;
          for (const m of ELM.msgs(l)) {
            const i = m.indexOf('5902'); if (i < 0 || i > 2) continue; got = true;
            const b = ELM.bytes(m.slice(i + 4));
            for (let k = 1; k + 3 < b.length; k += 4) { if (!b[k] && !b[k + 1] && !b[k + 2]) continue; add(DTC().fromBytes(b[k], b[k + 1]), 'UDS 19 ' + id, b[k + 3]); }
          }
          res.tried.push(id + ' UDS 19 02: ' + (got ? 'contesta' : 'sin respuesta (' + l.join(' ').slice(0, 30) + ')'));
          // KWP2000 ISO 14230: 18 xx FF 00 -> 58 n + (DTC alto, DTC bajo, estado)
          for (const cmd of ['1800FF00', '1802FF00']) {
            l = await this.send(cmd, 4500).catch(() => []); got = false;
            for (const m of ELM.msgs(l)) {
              const i = m.indexOf('58'); if (i !== 0) continue; got = true;
              const b = ELM.bytes(m.slice(2)); const n = b[0] || 0;
              for (let k = 1, c = 0; c < n && k + 2 < b.length; k += 3, c++) add(DTC().fromBytes(b[k], b[k + 1]), 'KWP 18 ' + id, b[k + 2]);
            }
            res.tried.push(id + ' KWP ' + cmd + ': ' + (got ? 'contesta' : 'sin respuesta (' + l.join(' ').slice(0, 30) + ')'));
          }
        }
      } finally { await this.at('ATSH7DF'); await this.at('ATH0'); }
      return res;
    }

    /* ---------- freeze frame ---------- */
    async freezeFrame() {
      const dtcB = await this.query('02', 2).catch(() => null);
      if (!dtcB || dtcB.length < 2) return null;
      const o = dtcB.length >= 3 ? 1 : 0;   // el 1.er byte es el n.º de fotograma
      const code = (dtcB[o] === 0 && dtcB[o + 1] === 0) ? null : DTC().fromBytes(dtcB[o], dtcB[o + 1]);
      if (!code) return { code: null, data: [] };
      const out = [];
      for (const pid of [0x04, 0x05, 0x06, 0x07, 0x0B, 0x0C, 0x0D, 0x0E, 0x0F, 0x10, 0x11, 0x42]) {
        try {
          const lines = await this.send('02' + pid.toString(16).toUpperCase().padStart(2, '0') + '00', 2500);
          const tag = '42' + pid.toString(16).toUpperCase().padStart(2, '0') + '00';
          for (const m of ELM.msgs(lines)) {
            const i = m.indexOf(tag); if (i < 0) continue;
            const d = PID().P[pid]; const v = d.f(ELM.bytes(m.slice(i + 6)));
            if (Number.isFinite(v)) out.push({ pid, name: d.name, unit: d.unit, value: v }); break;
          }
        } catch (e) { }
      }
      return { code, data: out };
    }

    /* ---------- ECUs presentes (cabeceras activas) ---------- */
    async listECUs() {
      if (!this.isCAN) return [];
      await this.at('ATH1');
      const l = await this.at('0100', 6000);
      await this.at('ATH0');
      const set = new Map();
      for (const x of l) {
        const m = x.replace(/\s/g, '').toUpperCase().match(/^(7E[89A-F]|18DAF1[0-9A-F]{2})/);
        if (m) set.set(m[1], true);
      }
      const NM = { '7E8': 'Motor (ECM)', '7E9': 'Transmisión (TCM)', '7EA': 'Módulo 3', '7EB': 'Módulo 4', '7EC': 'Módulo 5', '7ED': 'Módulo 6', '7EE': 'Módulo 7', '7EF': 'Módulo 8' };
      return [...set.keys()].map(id => ({ id, name: NM[id] || ('ECU ' + id) }));
    }
  }

  O.elm = { ELM, BleTransport, sleep };
})(globalThis.OBD = globalThis.OBD || {});
