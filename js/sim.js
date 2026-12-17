/* MVR Diag - ELM327 + coche simulado (modo demo y pruebas). Imita un coche CAN 11 bit/500k. */
(function (O) {
  'use strict';
  const hex = (n, w) => Math.max(0, Math.round(n)).toString(16).toUpperCase().padStart(w || 2, '0');
  const VIN = 'VF1RFB00X56123456';   // VIN de ejemplo (Renault)

  class SimTransport {
    constructor() { this.name = 'Coche simulado (demo)'; this.t0 = Date.now(); this.echo = true; this.spaces = true; this.hdr = false; this.lf = true; this.onData = null; this.cleared = false; this.proto = null; this.stored = ['P0420', 'P0171', 'P0302']; this.pending = ['P0128']; this.perm = ['P0420']; }
    async open(onData) { this.onData = onData; }
    async close() { }
    async write(s) { s.split('\r').filter(x => x.trim()).forEach(c => setTimeout(() => this._cmd(c.trim()), 25)); }
    _out(lines) { const nl = this.lf ? '\r\n' : '\r'; this.onData(lines.join(nl) + nl + '>'); }
    _fmt(bytes) { return bytes.map(b => hex(b)).join(this.spaces ? ' ' : ''); }
    // construye respuesta CAN: una trama (<=7 bytes) o multi-trama con cabecera de longitud
    _can(bytes) {
      if (bytes.length <= 7) return [this._fmt(bytes) ];
      const out = [hex(bytes.length, 3)]; let i = 0, n = 0;
      const first = bytes.slice(0, 6); i = 6; out.push('0: ' + this._fmt(first));
      while (i < bytes.length) { n++; const ch = bytes.slice(i, i + 7); while (ch.length < 7) ch.push(0); out.push((n & 15).toString(16).toUpperCase() + ': ' + this._fmt(ch)); i += 7; }
      return out;
    }
    _state() {
      const t = (Date.now() - this.t0) / 1000, ph = t % 60;
      // ciclo: ralenti -> aceleracion -> crucero -> frenada
      let speed = ph < 5 ? 0 : ph < 20 ? (ph - 5) * 5 : ph < 40 ? 75 + 8 * Math.sin(t / 2) : ph < 55 ? Math.max(0, 75 - (ph - 40) * 5) : 0;
      const gear = speed < 20 ? 1 : speed < 40 ? 2 : speed < 60 ? 3 : speed < 85 ? 4 : 5;
      const rpm = speed < 1 ? 780 + 25 * Math.sin(t * 3) : Math.min(5200, 900 + speed * [0, 60, 38, 28, 22, 18][gear] / 1.0 + 80 * Math.sin(t));
      const load = speed < 1 ? 22 : 30 + (ph < 20 ? 40 : 18) + 5 * Math.sin(t);
      return {
        speed, rpm, load, ect: Math.min(92, 60 + t / 4), iat: 31 + Math.min(10, t / 30), tps: speed < 1 ? 14 : 20 + load / 2,
        map: speed < 1 ? 33 : 40 + load, maf: 2.5 + rpm * load / 15000, stft: 2 * Math.sin(t / 3) + 4, ltft: 8.2, timing: 10 + 12 * load / 100, baro: 99,
        volt: 14.1, fuel: 62 - t / 600, oil: Math.min(98, 55 + t / 5), o2: 0.45 + 0.4 * Math.sin(t * 2.2), lam: 1 + 0.02 * Math.sin(t * 2)
      };
    }
    _pid(pid) {
      const s = this._state(); const w16 = v => [v >> 8 & 255, v & 255];
      switch (pid) {
        case 0x00: return [0xBE, 0x3F, 0x90, 0x13];
        case 0x01: return this.cleared ? [0x00, 0x07, 0xE5, 0x1F] : [0x83, 0x07, 0xE5, 0x08];
        case 0x04: return [s.load * 2.55];
        case 0x05: return [s.ect + 40];
        case 0x06: return [(s.stft + 100) * 1.28];
        case 0x07: return [(s.ltft + 100) * 1.28];
        case 0x0B: return [s.map];
        case 0x0C: return w16(s.rpm * 4);
        case 0x0D: return [s.speed];
        case 0x0E: return [(s.timing + 64) * 2];
        case 0x0F: return [s.iat + 40];
        case 0x10: return w16(s.maf * 100);
        case 0x11: return [s.tps * 2.55];
        case 0x14: return [s.o2 * 200, 0xFF];
        case 0x1C: return [6];
        case 0x1F: return w16((Date.now() - this.t0) / 1000);
        case 0x20: return [0x90, 0x02, 0xA0, 0x01];
        case 0x21: return w16(this.cleared ? 0 : 143);
        case 0x2F: return [s.fuel * 2.55];
        case 0x31: return w16(this.cleared ? 3 : 4210);
        case 0x33: return [s.baro];
        case 0x40: return [0x54, 0x00, 0x80, 0x15];
        case 0x42: return w16(s.volt * 1000);
        case 0x44: return w16(s.lam * 32768);
        case 0x46: return [26 + 40];
        case 0x51: return [1];
        case 0x5C: return [s.oil + 40];
        case 0x5E: return w16(Math.max(0.8, s.maf * 0.4) * 20);
        case 0x60: return [0x00, 0x00, 0x00, 0x00];
        case 0x24: return [...w16(s.lam * 32768), ...w16(s.o2 * 8192)];
        default: return null;
      }
    }
    _cmd(raw) {
      const c = raw.replace(/\s/g, '').toUpperCase();
      const ech = this.echo ? [raw] : [];
      if (c.startsWith('AT')) {
        const a = c.slice(2);
        if (a === 'Z') { this.echo = true; return this._out(['', 'ELM327 v2.1']); }
        if (a === 'E0') { this.echo = false; return this._out(ech.concat('OK')); }
        if (a === 'E1') { this.echo = true; return this._out(['OK']); }
        if (a === 'L0') { this.lf = false; return this._out(ech.concat('OK')); }
        if (a === 'S0') { this.spaces = false; return this._out(ech.concat('OK')); }
        if (a === 'H1') { this.hdr = true; return this._out(ech.concat('OK')); }
        if (a === 'H0') { this.hdr = false; return this._out(ech.concat('OK')); }
        if (a === 'I') return this._out(ech.concat('ELM327 v2.1'));
        if (a === 'DPN') return this._out(ech.concat('A6'));
        if (a === 'DP') return this._out(ech.concat('AUTO, ISO 15765-4 (CAN 11/500)'));
        if (a === 'RV') return this._out(ech.concat(this._state().volt.toFixed(1) + 'V'));
        return this._out(ech.concat('OK'));
      }
      const m = c.slice(0, 2), p = parseInt(c.slice(2, 4), 16);
      const wrap = bytes => this._out(ech.concat(this.hdr ? this._can(bytes).map((l, i) => i === 0 && bytes.length <= 7 ? '7E8 ' + hex(bytes.length) + ' ' + l : l) : this._can(bytes)));
      if (m === '01') {
        if (!this.proto) { this.proto = true; return setTimeout(() => this._out(ech.concat('SEARCHING...', ...this._can([0x41, 0x00, 0xBE, 0x3F, 0x90, 0x13]))), 600); }
        const d = this._pid(p); if (!d) return this._out(ech.concat('NO DATA'));
        return wrap([0x41, p, ...d.map(v => Math.max(0, Math.min(255, Math.round(v))))]);
      }
      if (m === '02') {
        if (p === 2) return wrap([0x42, 0x02, 0x00, 0x04, 0x20]);
        const s = this._state(); const v = { 4: [60], 5: [88 + 40], 6: [128 + 10], 7: [128 + 22], 11: [64], 12: [0x2A, 0x30], 13: [68], 14: [(14 + 64) * 2], 15: [31 + 40], 16: [0x04, 0xB0], 17: [90], 66: [0x37, 0x62] }[p];
        return v ? wrap([0x42, p, 0x00, ...v]) : this._out(ech.concat('NO DATA'));
      }
      const dtcb = list => list.flatMap(cd => { const t = 'PCBU'.indexOf(cd[0]); return [(t << 6) | (parseInt(cd[1]) << 4) | parseInt(cd[2], 16), parseInt(cd.slice(3), 16)]; });
      if (m === '03' || m === '07' || m === '0A') {
        let l = m === '03' ? this.stored : m === '07' ? this.pending : this.perm;
        if (this.cleared) l = m === '0A' ? this.perm : [];
        if (!l.length) return wrap([parseInt(m, 16) + 0x40, 0]);
        return wrap([parseInt(m, 16) + 0x40, l.length, ...dtcb(l)]);
      }
      if (m === '04') { this.cleared = true; return setTimeout(() => this._out(ech.concat('44')), 400); }
      if (m === '09') {
        if (p === 2) return wrap([0x49, 0x02, 0x01, ...Array.from(VIN).map(ch => ch.charCodeAt(0))]);
        if (p === 4) return wrap([0x49, 0x04, 0x01, ...Array.from('1K0907115AH').map(ch => ch.charCodeAt(0))]);
        if (p === 0) return wrap([0x49, 0x00, 0x54, 0x40, 0, 0]);
      }
      if (m === '19' && p === 2) return wrap([0x59, 0x02, 0xFF, 0x04, 0x88, 0x00, 0x2F, 0x21, 0x41, 0x00, 0x2B]);
      return this._out(ech.concat('NO DATA'));
    }
  }

  O.sim = { SimTransport, VIN };
})(globalThis.OBD = globalThis.OBD || {});
