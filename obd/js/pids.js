/* MVR Diag - PIDs OBD2 modo 01, formulas SAE J1979, y utilidades VIN */
(function (O) {
  'use strict';
  const P = {};
  // def(pid, clave, nombre, unidad, formula(bytes), min, max, grupo)
  const def = (pid, key, name, unit, f, min, max, grp) => { P[pid] = { pid, key, name, unit, f, min, max, grp: grp || 'Motor', hex: pid.toString(16).toUpperCase().padStart(2, '0') }; };
  const A = b => b[0], AB = b => b[0] * 256 + b[1];

  def(0x04, 'load', 'Carga del motor', '%', b => b[0] * 100 / 255, 0, 100);
  def(0x05, 'ect', 'Temperatura refrigerante', '°C', b => b[0] - 40, -40, 130, 'Temperaturas');
  def(0x06, 'stft1', 'Corrección corto plazo B1', '%', b => b[0] * 100 / 128 - 100, -25, 25, 'Mezcla');
  def(0x07, 'ltft1', 'Corrección largo plazo B1', '%', b => b[0] * 100 / 128 - 100, -25, 25, 'Mezcla');
  def(0x08, 'stft2', 'Corrección corto plazo B2', '%', b => b[0] * 100 / 128 - 100, -25, 25, 'Mezcla');
  def(0x09, 'ltft2', 'Corrección largo plazo B2', '%', b => b[0] * 100 / 128 - 100, -25, 25, 'Mezcla');
  def(0x0A, 'fuelp', 'Presión de combustible', 'kPa', b => b[0] * 3, 0, 765, 'Combustible');
  def(0x0B, 'map', 'Presión colector (MAP)', 'kPa', A, 0, 255, 'Admisión');
  def(0x0C, 'rpm', 'Régimen motor', 'rpm', b => AB(b) / 4, 0, 7000);
  def(0x0D, 'speed', 'Velocidad', 'km/h', A, 0, 240);
  def(0x0E, 'timing', 'Avance al encendido', '°', b => b[0] / 2 - 64, -64, 64);
  def(0x0F, 'iat', 'Temperatura aire admisión', '°C', b => b[0] - 40, -40, 100, 'Temperaturas');
  def(0x10, 'maf', 'Caudal de aire (MAF)', 'g/s', b => AB(b) / 100, 0, 300, 'Admisión');
  def(0x11, 'tps', 'Posición mariposa', '%', b => b[0] * 100 / 255, 0, 100);
  def(0x1F, 'runtime', 'Tiempo desde arranque', 's', AB, 0, 3600, 'Contadores');
  def(0x21, 'distmil', 'Distancia con MIL encendido', 'km', AB, 0, 65535, 'Contadores');
  def(0x22, 'frp', 'Presión raíl (relativa)', 'kPa', b => AB(b) * 0.079, 0, 5177, 'Combustible');
  def(0x23, 'frpd', 'Presión raíl (diésel/GDI)', 'bar', b => AB(b) * 10 / 100, 0, 2500, 'Combustible');
  def(0x2C, 'egrcmd', 'EGR ordenada', '%', b => b[0] * 100 / 255, 0, 100, 'Emisiones');
  def(0x2D, 'egrerr', 'Error EGR', '%', b => b[0] * 100 / 128 - 100, -100, 100, 'Emisiones');
  def(0x2E, 'evapcmd', 'Purga EVAP ordenada', '%', b => b[0] * 100 / 255, 0, 100, 'Emisiones');
  def(0x2F, 'fuellvl', 'Nivel de combustible', '%', b => b[0] * 100 / 255, 0, 100, 'Combustible');
  def(0x30, 'warmups', 'Calentamientos desde borrado', '', A, 0, 255, 'Contadores');
  def(0x31, 'distclr', 'Distancia desde borrado de fallos', 'km', AB, 0, 65535, 'Contadores');
  def(0x32, 'evapp', 'Presión vapor EVAP', 'Pa', b => ((AB(b) << 16) >> 16) / 4, -8192, 8192, 'Emisiones');
  def(0x33, 'baro', 'Presión barométrica', 'kPa', A, 0, 255, 'Admisión');
  def(0x3C, 'cat11', 'Temp. catalizador B1S1', '°C', b => AB(b) / 10 - 40, -40, 900, 'Temperaturas');
  def(0x3D, 'cat21', 'Temp. catalizador B2S1', '°C', b => AB(b) / 10 - 40, -40, 900, 'Temperaturas');
  def(0x3E, 'cat12', 'Temp. catalizador B1S2', '°C', b => AB(b) / 10 - 40, -40, 900, 'Temperaturas');
  def(0x3F, 'cat22', 'Temp. catalizador B2S2', '°C', b => AB(b) / 10 - 40, -40, 900, 'Temperaturas');
  def(0x42, 'vmod', 'Tensión de la ECU / batería', 'V', b => AB(b) / 1000, 8, 16, 'Eléctrico');
  def(0x43, 'absload', 'Carga absoluta', '%', b => AB(b) * 100 / 255, 0, 200);
  def(0x44, 'lambdac', 'Lambda ordenada', 'λ', b => AB(b) * 2 / 65535, 0, 2, 'Mezcla');
  def(0x45, 'rtps', 'Mariposa relativa', '%', b => b[0] * 100 / 255, 0, 100);
  def(0x46, 'amb', 'Temperatura ambiente', '°C', b => b[0] - 40, -40, 60, 'Temperaturas');
  def(0x47, 'tpsb', 'Mariposa absoluta B', '%', b => b[0] * 100 / 255, 0, 100);
  def(0x49, 'appd', 'Pedal acelerador D', '%', b => b[0] * 100 / 255, 0, 100);
  def(0x4A, 'appe', 'Pedal acelerador E', '%', b => b[0] * 100 / 255, 0, 100);
  def(0x4C, 'cmdtps', 'Mariposa ordenada', '%', b => b[0] * 100 / 255, 0, 100);
  def(0x4D, 'tmil', 'Tiempo con MIL encendido', 'min', AB, 0, 65535, 'Contadores');
  def(0x4E, 'tclr', 'Tiempo desde borrado de fallos', 'min', AB, 0, 65535, 'Contadores');
  def(0x59, 'frpabs', 'Presión raíl (absoluta)', 'bar', b => AB(b) * 10 / 100, 0, 2500, 'Combustible');
  def(0x5A, 'rapp', 'Pedal relativo', '%', b => b[0] * 100 / 255, 0, 100);
  def(0x5C, 'oilt', 'Temperatura aceite', '°C', b => b[0] - 40, -40, 160, 'Temperaturas');
  def(0x5D, 'injtim', 'Avance de inyección', '°', b => AB(b) / 128 - 210, -210, 302);
  def(0x5E, 'fuelrate', 'Consumo instantáneo', 'L/h', b => AB(b) / 20, 0, 100, 'Combustible');
  def(0x61, 'tqdem', 'Par pedido por el conductor', '%', b => b[0] - 125, -125, 125, 'Par');
  def(0x62, 'tqact', 'Par real', '%', b => b[0] - 125, -125, 125, 'Par');
  def(0x63, 'tqref', 'Par de referencia', 'Nm', AB, 0, 1000, 'Par');
  def(0x78, 'egt1', 'Temp. gases escape B1S1', '°C', b => (b[1] * 256 + b[2]) / 10 - 40, -40, 900, 'Temperaturas');
  def(0x7C, 'dpfin', 'Temp. entrada DPF', '°C', b => (b[1] * 256 + b[2]) / 10 - 40, -40, 900, 'Temperaturas');
  // sondas lambda
  ['B1S1', 'B1S2', 'B1S3', 'B1S4', 'B2S1', 'B2S2', 'B2S3', 'B2S4'].forEach((n, i) => {
    def(0x14 + i, 'o2v' + i, 'Sonda O2 ' + n + ' (tensión)', 'V', b => b[0] / 200, 0, 1.2, 'Sondas lambda');
    def(0x24 + i, 'lam' + i, 'Sonda ' + n + ' (lambda)', 'λ', b => AB(b) * 2 / 65535, 0, 2, 'Sondas lambda');
    def(0x34 + i, 'lamc' + i, 'Sonda ' + n + ' (corriente)', 'mA', b => (b[2] * 256 + b[3]) / 256 - 128, -128, 128, 'Sondas lambda');
  });

  const TXT = {
    0x1C: { name: 'Norma OBD del vehículo', map: { 1: 'OBD-II (CARB)', 2: 'OBD (EPA)', 3: 'OBD + OBD-II', 4: 'OBD-I', 5: 'Sin OBD', 6: 'EOBD (Europa)', 7: 'EOBD + OBD-II', 8: 'EOBD + OBD', 9: 'EOBD + OBD + OBD-II', 10: 'JOBD', 11: 'JOBD + OBD-II', 12: 'JOBD + EOBD', 13: 'JOBD + EOBD + OBD-II' } },
    0x51: { name: 'Tipo de combustible', map: { 1: 'Gasolina', 2: 'Metanol', 3: 'Etanol', 4: 'Diésel', 5: 'GLP', 6: 'GNC', 7: 'Propano', 8: 'Eléctrico', 9: 'Bifuel gasolina/GNC', 10: 'Bifuel gasolina/GLP', 15: 'Bifuel gasolina/eléctrico', 17: 'Híbrido gasolina', 18: 'Híbrido etanol', 19: 'Híbrido diésel', 20: 'Híbrido eléctrico' } }
  };

  const READY = {
    common: [['Fallos de encendido', 0], ['Sistema de combustible', 1], ['Componentes', 2]],
    spark: ['Catalizador', 'Catalizador calentado', 'Sistema EVAP', 'Aire secundario', 'Refrigerante A/C', 'Sondas lambda', 'Calentador de sondas', 'EGR / VVT'],
    comp: ['Catalizador NMHC', 'Catalizador NOx/SCR', null, 'Presión de sobrealimentación', null, 'Sensor de gases de escape', 'Filtro de partículas (DPF)', 'EGR / VVT']
  };

  /* decodifica la respuesta del PID 01 */
  function decodeMonitor(b) {
    if (!b || b.length < 4) return null;
    const mil = !!(b[0] & 0x80), n = b[0] & 0x7F, diesel = !!(b[1] & 0x08);
    const items = [];
    READY.common.forEach(([nm, bit]) => { if (b[1] & (1 << bit)) items.push({ name: nm, done: !(b[1] & (1 << (bit + 4))) }); });
    (diesel ? READY.comp : READY.spark).forEach((nm, bit) => { if (nm && (b[2] & (1 << bit))) items.push({ name: nm, done: !(b[3] & (1 << bit)) }); });
    return { mil, count: n, diesel, items };
  }

  const WMI = {
    VF1: 'Renault', VF3: 'Peugeot', VF7: 'Citroën', VR1: 'DS', VF6: 'Renault Trucks', VF8: 'Matra / Renault', VSS: 'SEAT', VS6: 'Ford (España)', VS7: 'Citroën (España)', VSX: 'Opel (España)', VSK: 'Nissan (España)', VWV: 'Volkswagen (España)', VV9: 'Tauro Sport Auto', VNK: 'Toyota (Francia)', VNV: 'Nissan / Renault (Francia)',
    WVW: 'Volkswagen', WV1: 'VW Comerciales', WV2: 'VW Transporter', WV3: 'VW Camiones', WAU: 'Audi', WUA: 'Audi Sport', WA1: 'Audi SUV', WBA: 'BMW', WBS: 'BMW M', WBY: 'BMW i', WDB: 'Mercedes-Benz', WDC: 'Mercedes-Benz SUV', WDD: 'Mercedes-Benz', WDF: 'Mercedes-Benz Vans', W0L: 'Opel', W0V: 'Opel', WF0: 'Ford (Alemania)', WMW: 'MINI', WP0: 'Porsche', WP1: 'Porsche SUV', WMA: 'MAN', WME: 'smart',
    ZFA: 'Fiat', ZFF: 'Ferrari', ZAR: 'Alfa Romeo', ZLA: 'Lancia', ZAM: 'Maserati', ZHW: 'Lamborghini', ZCF: 'Iveco', TMB: 'Škoda', TMA: 'Hyundai (Chequia)', TRU: 'Audi (Hungría)', TMK: 'Kia (Eslovaquia)', UU1: 'Dacia', UU6: 'Dacia', U5Y: 'Kia (Eslovaquia)', NMT: 'Toyota (Turquía)', NM0: 'Ford (Turquía)',
    SAL: 'Land Rover', SAJ: 'Jaguar', SCC: 'Lotus', SCF: 'Aston Martin', SJN: 'Nissan (Reino Unido)', SB1: 'Toyota (Reino Unido)', SAR: 'Rover', SAX: 'Rover',
    YV1: 'Volvo', YV4: 'Volvo SUV', YS3: 'Saab', KMH: 'Hyundai', KNA: 'Kia', KND: 'Kia SUV', KNM: 'Kia', KPT: 'SsangYong', JHM: 'Honda', JT1: 'Toyota', JTD: 'Toyota', JTE: 'Toyota SUV', JN1: 'Nissan', JMZ: 'Mazda', JS3: 'Suzuki', JF1: 'Subaru', JM1: 'Mazda', JMB: 'Mitsubishi', MA3: 'Suzuki (India)', MAL: 'Hyundai (India)',
    '1FA': 'Ford (EE. UU.)', '1G1': 'Chevrolet', '1GC': 'Chevrolet camión', '5YJ': 'Tesla', '7SA': 'Tesla', LRW: 'Tesla (China)', LFV: 'FAW-Volkswagen', LSV: 'SAIC-Volkswagen', LVS: 'Ford (China)', LGB: 'Dongfeng', LB3: 'Geely', '2HG': 'Honda (Canadá)', '3VW': 'Volkswagen (México)'
  };
  const COUNTRY = [['AA', 'AH', 'Sudáfrica'], ['J', 'J', 'Japón'], ['KL', 'KR', 'Corea del Sur'], ['L', 'L', 'China'], ['SA', 'SM', 'Reino Unido'], ['SN', 'ST', 'Alemania'], ['TA', 'TH', 'Suiza'], ['TJ', 'TP', 'Chequia'], ['TR', 'TV', 'Hungría'], ['VA', 'VE', 'Austria'], ['VF', 'VR', 'Francia'], ['VS', 'VW', 'España'], ['W0', 'W9', 'Alemania'], ['XL', 'XM', 'Países Bajos'], ['XT', 'XW', 'Rusia'], ['YA', 'YE', 'Bélgica'], ['YS', 'YW', 'Suecia'], ['ZA', 'ZR', 'Italia'], ['1', '1', 'EE. UU.'], ['4', '5', 'EE. UU.'], ['2', '2', 'Canadá'], ['3', '3', 'México'], ['6', '6', 'Australia'], ['9', '9', 'Brasil'], ['MA', 'ME', 'India'], ['NM', 'NM', 'Turquía'], ['UU', 'UU', 'Rumanía'], ['U5', 'U6', 'Eslovaquia']];
  const YEARS = 'ABCDEFGHJKLMNPRSTVWXY123456789';

  function decodeVIN(vin) {
    vin = String(vin || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (vin.length !== 17) return { vin, valid: false };
    const wmi = vin.slice(0, 3);
    const make = WMI[wmi] || WMI[wmi.slice(0, 2) + '?'] || null;
    let country = null;
    for (const [lo, hi, nm] of COUNTRY) { const k = lo.length; const p = vin.slice(0, k); if (p >= lo && p <= hi) { country = nm; break; } }
    const yi = YEARS.indexOf(vin[9]);
    let year = null;
    if (yi >= 0) { year = 2010 + yi; if (year > new Date().getFullYear() + 1) year -= 30; }
    // digito de control (solo fiable en EE. UU.), se informa pero no se exige
    const map = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
    const w = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
    let s = 0; for (let i = 0; i < 17; i++) s += (/\d/.test(vin[i]) ? +vin[i] : (map[vin[i]] || 0)) * w[i];
    const chk = s % 11 === 10 ? 'X' : String(s % 11);
    return { vin, valid: true, wmi, make, country, year, plant: vin[10], serial: vin.slice(11), checkOk: chk === vin[8] };
  }

  O.pids = { P, TXT, decodeMonitor, decodeVIN, READY };
})(globalThis.OBD = globalThis.OBD || {});
