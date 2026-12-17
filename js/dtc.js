/* MVR Diag - base de datos de codigos de averia (DTC) en espanol */
(function (O) {
  'use strict';
  const D = {};   // code -> [nombre, gravedad 1-3, familia]
  const add = (c, n, s, f) => { D[c] = [n, s, f]; };
  const hx = (n, w) => n.toString(16).toUpperCase().padStart(w || 4, '0');
  // genera 5 codigos consecutivos: circuito, rango, bajo, alto, intermitente
  const five = (base, name, fam, sev) => {
    const lab = ['circuito', 'rango/funcionamiento', 'señal baja', 'señal alta', 'intermitente'];
    lab.forEach((l, i) => add('P' + hx(base + i), name + ' – ' + l, sev || 2, fam));
  };

  /* ---------- Aire / combustible ---------- */
  add('P0001', 'Regulador de volumen de combustible – circuito abierto', 2, 'RAIL');
  add('P0002', 'Regulador de volumen de combustible – rango/funcionamiento', 2, 'RAIL');
  add('P0003', 'Regulador de volumen de combustible – señal baja', 2, 'RAIL');
  add('P0004', 'Regulador de volumen de combustible – señal alta', 2, 'RAIL');
  add('P0005', 'Válvula de corte de combustible A – circuito abierto', 2, 'RAIL');
  add('P0010', 'Actuador árbol de levas A (admisión) banco 1 – circuito', 2, 'VVT');
  add('P0011', 'Árbol de levas A (admisión) banco 1 – distribución sobreavanzada', 2, 'VVT');
  add('P0012', 'Árbol de levas A (admisión) banco 1 – distribución sobreretrasada', 2, 'VVT');
  add('P0013', 'Actuador árbol de levas B (escape) banco 1 – circuito', 2, 'VVT');
  add('P0014', 'Árbol de levas B (escape) banco 1 – distribución sobreavanzada', 2, 'VVT');
  add('P0015', 'Árbol de levas B (escape) banco 1 – distribución sobreretrasada', 2, 'VVT');
  add('P0016', 'Correlación cigüeñal / árbol de levas A banco 1', 3, 'CKP');
  add('P0017', 'Correlación cigüeñal / árbol de levas B banco 1', 3, 'CKP');
  add('P0018', 'Correlación cigüeñal / árbol de levas A banco 2', 3, 'CKP');
  add('P0019', 'Correlación cigüeñal / árbol de levas B banco 2', 3, 'CKP');
  add('P0020', 'Actuador árbol de levas A (admisión) banco 2 – circuito', 2, 'VVT');
  add('P0021', 'Árbol de levas A (admisión) banco 2 – distribución sobreavanzada', 2, 'VVT');
  add('P0022', 'Árbol de levas A (admisión) banco 2 – distribución sobreretrasada', 2, 'VVT');
  add('P0023', 'Actuador árbol de levas B (escape) banco 2 – circuito', 2, 'VVT');
  add('P0024', 'Árbol de levas B (escape) banco 2 – distribución sobreavanzada', 2, 'VVT');
  add('P0025', 'Árbol de levas B (escape) banco 2 – distribución sobreretrasada', 2, 'VVT');
  [['B1S1', 30], ['B1S2', 36], ['B2S1', 50], ['B2S2', 56]].forEach(([n, b]) => {
    add('P' + hx(b), 'Calentador sonda lambda ' + n + ' – circuito de control', 2, 'O2H');
    add('P' + hx(b + 1), 'Calentador sonda lambda ' + n + ' – circuito bajo', 2, 'O2H');
    add('P' + hx(b + 2), 'Calentador sonda lambda ' + n + ' – circuito alto', 2, 'O2H');
  });
  add('P0069', 'Presión del colector (MAP) vs presión barométrica – correlación', 2, 'MAP');
  five(0x70, 'Sensor temperatura ambiente', 'IAT', 1);
  add('P0087', 'Presión del raíl de combustible demasiado baja', 3, 'RAIL');
  add('P0088', 'Presión del raíl de combustible demasiado alta', 3, 'RAIL');
  add('P0089', 'Regulador de presión de combustible 1 – rendimiento', 2, 'RAIL');
  add('P0090', 'Regulador de presión de combustible 1 – circuito', 2, 'RAIL');
  add('P0091', 'Regulador de presión de combustible 1 – señal baja', 2, 'RAIL');
  add('P0092', 'Regulador de presión de combustible 1 – señal alta', 2, 'RAIL');
  add('P0093', 'Fuga de combustible en el sistema (fuga grande)', 3, 'RAIL');
  add('P0094', 'Fuga de combustible en el sistema (fuga pequeña)', 2, 'RAIL');

  /* ---------- Sensores de admision / temperatura ---------- */
  five(0x100, 'Sensor de masa de aire (MAF)', 'MAF');
  five(0x105, 'Sensor de presión del colector (MAP)', 'MAP');
  five(0x110, 'Sensor temperatura aire de admisión (IAT)', 'IAT');
  five(0x115, 'Sensor temperatura refrigerante (ECT)', 'ECT');
  five(0x120, 'Sensor posición mariposa / pedal A (TPS)', 'TPS');
  add('P0125', 'Temperatura de refrigerante insuficiente para el control en lazo cerrado', 2, 'ECT');
  add('P0128', 'Temperatura de refrigerante por debajo de la del termostato', 2, 'THERM');
  add('P0129', 'Presión barométrica demasiado baja', 1, 'MAP');

  /* ---------- Sondas lambda ---------- */
  [['B1S1', 0x130], ['B1S2', 0x136], ['B1S3', 0x142], ['B2S1', 0x150], ['B2S2', 0x156], ['B2S3', 0x162]].forEach(([n, b]) => {
    const sev = /S2|S3/.test(n) ? 1 : 2;
    add('P' + hx(b), 'Sonda lambda ' + n + ' – circuito', sev, 'O2');
    add('P' + hx(b + 1), 'Sonda lambda ' + n + ' – tensión baja', sev, 'O2');
    add('P' + hx(b + 2), 'Sonda lambda ' + n + ' – tensión alta', sev, 'O2');
    add('P' + hx(b + 3), 'Sonda lambda ' + n + ' – respuesta lenta', sev, 'O2');
    add('P' + hx(b + 4), 'Sonda lambda ' + n + ' – sin actividad detectada', sev, 'O2');
    add('P' + hx(b + 5), 'Sonda lambda ' + n + ' – fallo del calentador', 2, 'O2H');
  });
  add('P0170', 'Corrección de combustible – avería banco 1', 2, 'TRIM');
  add('P0171', 'Mezcla demasiado POBRE (banco 1)', 2, 'LEAN');
  add('P0172', 'Mezcla demasiado RICA (banco 1)', 2, 'RICH');
  add('P0173', 'Corrección de combustible – avería banco 2', 2, 'TRIM');
  add('P0174', 'Mezcla demasiado POBRE (banco 2)', 2, 'LEAN');
  add('P0175', 'Mezcla demasiado RICA (banco 2)', 2, 'RICH');
  five(0x176, 'Sensor de composición del combustible', 'FUELQ');
  five(0x180, 'Sensor temperatura combustible A', 'ECT', 1);
  five(0x190, 'Sensor presión del raíl de combustible', 'RAIL', 3);
  five(0x195, 'Sensor temperatura aceite motor', 'ECT', 1);

  /* ---------- Inyectores ---------- */
  add('P0200', 'Circuito de inyectores – avería', 3, 'INJ');
  for (let i = 1; i <= 8; i++) {
    add('P' + hx(0x200 + i), 'Inyector cilindro ' + i + ' – circuito', 3, 'INJ');
    add('P' + hx(0x261 + 3 * (i - 1)), 'Inyector cilindro ' + i + ' – circuito bajo', 3, 'INJ');
    add('P' + hx(0x262 + 3 * (i - 1)), 'Inyector cilindro ' + i + ' – circuito alto', 3, 'INJ');
    add('P' + hx(0x300 + i), 'Fallo de encendido en el cilindro ' + i, 3, 'MISF');
    add('P' + hx(0x350 + i), 'Bobina de encendido ' + 'ABCDEFGH'[i - 1] + ' (cilindro ' + i + ') – circuito primario/secundario', 3, 'IGN');
    add('P' + hx(0x670 + i), 'Bujía de precalentamiento cilindro ' + i + ' – circuito', 2, 'GLOW');
  }
  add('P0217', 'Sobretemperatura del motor', 3, 'COOL');
  add('P0218', 'Sobretemperatura de la transmisión', 3, 'TRANS');
  add('P0219', 'Condición de sobrerrevolucionado del motor', 3, 'ECU');
  five(0x220, 'Sensor posición mariposa / pedal B (TPS B)', 'TPS');
  five(0x225, 'Sensor posición mariposa / pedal C (TPS C)', 'TPS');
  add('P0230', 'Circuito primario de la bomba de combustible', 3, 'FPUMP');
  add('P0231', 'Circuito secundario bomba de combustible – bajo', 3, 'FPUMP');
  add('P0232', 'Circuito secundario bomba de combustible – alto', 3, 'FPUMP');
  add('P0233', 'Circuito secundario bomba de combustible – intermitente', 3, 'FPUMP');
  add('P0234', 'Sobrepresión del turbo / sobrealimentación', 3, 'BOOST');
  five(0x235, 'Sensor presión turbo A', 'BOOST');
  D['P0239'] = ['Sensor presión turbo B – circuito', 2, 'BOOST'];
  D['P0240'] = ['Sensor presión turbo B – rango/funcionamiento', 2, 'BOOST'];
  add('P0243', 'Electroválvula wastegate A – avería', 2, 'BOOST');
  add('P0244', 'Electroválvula wastegate A – rango/funcionamiento', 2, 'BOOST');
  add('P0245', 'Electroválvula wastegate A – señal baja', 2, 'BOOST');
  add('P0246', 'Electroválvula wastegate A – señal alta', 2, 'BOOST');
  add('P0299', 'Turbo / sobrealimentación por debajo de lo esperado (falta de presión)', 3, 'BOOST');
  add('P0300', 'Fallos de encendido aleatorios / múltiples cilindros', 3, 'MISF');

  /* ---------- Encendido / cigueñal / levas / detonacion ---------- */
  five(0x320, 'Sensor régimen motor (CKP/distribuidor)', 'CKP', 3);
  five(0x325, 'Sensor de detonación (picado) 1 banco 1', 'KNOCK');
  five(0x330, 'Sensor de detonación (picado) 2 banco 2', 'KNOCK');
  five(0x335, 'Sensor posición cigüeñal A', 'CKP', 3);
  five(0x340, 'Sensor posición árbol de levas A banco 1', 'CMP', 3);
  five(0x345, 'Sensor posición árbol de levas A banco 2', 'CMP', 3);
  add('P0350', 'Bobina de encendido – circuito primario/secundario', 3, 'IGN');
  five(0x365, 'Sensor posición árbol de levas B banco 1', 'CMP', 3);
  five(0x385, 'Sensor posición cigüeñal B', 'CKP', 3);
  five(0x390, 'Sensor posición árbol de levas B banco 2', 'CMP', 3);
  add('P0380', 'Circuito de bujías de precalentamiento A (diésel)', 2, 'GLOW');
  add('P0381', 'Testigo de precalentamiento – circuito', 1, 'GLOW');

  /* ---------- Emisiones auxiliares ---------- */
  add('P0400', 'Flujo de recirculación de gases (EGR) – avería', 2, 'EGR');
  add('P0401', 'Flujo EGR insuficiente', 2, 'EGR');
  add('P0402', 'Flujo EGR excesivo', 2, 'EGR');
  add('P0403', 'Circuito de control de la válvula EGR', 2, 'EGR');
  add('P0404', 'Válvula EGR – rango/funcionamiento', 2, 'EGR');
  add('P0405', 'Sensor posición EGR A – señal baja', 2, 'EGR');
  add('P0406', 'Sensor posición EGR A – señal alta', 2, 'EGR');
  add('P0407', 'Sensor posición EGR B – señal baja', 2, 'EGR');
  add('P0408', 'Sensor posición EGR B – señal alta', 2, 'EGR');
  add('P0409', 'Sensor posición EGR A – circuito', 2, 'EGR');
  add('P0486', 'Sensor de posición de la mariposa EGR B – circuito', 2, 'EGR');
  add('P0487', 'Control de la mariposa (flap) de EGR – circuito abierto', 2, 'EGRT');
  add('P0488', 'Control de la mariposa (flap) de EGR – rango/funcionamiento', 2, 'EGRT');
  add('P0489', 'Control de la válvula EGR A – circuito bajo', 2, 'EGR');
  add('P0490', 'Control de la válvula EGR A – circuito alto', 2, 'EGR');
  add('P2141', 'Control de la mariposa (flap) de EGR – circuito bajo', 2, 'EGRT');
  add('P2142', 'Control de la mariposa (flap) de EGR – circuito alto', 2, 'EGRT');
  add('P2413', 'Sistema EGR – rendimiento (funciona mal)', 2, 'EGR');
  add('P0410', 'Sistema de aire secundario – avería', 1, 'AIRINJ');
  add('P0411', 'Sistema de aire secundario – flujo incorrecto', 1, 'AIRINJ');
  add('P0412', 'Válvula de conmutación aire secundario A – circuito', 1, 'AIRINJ');
  add('P0413', 'Válvula de conmutación aire secundario A – circuito abierto', 1, 'AIRINJ');
  add('P0414', 'Válvula de conmutación aire secundario A – cortocircuito', 1, 'AIRINJ');
  add('P0418', 'Relé de la bomba de aire secundario A – circuito', 1, 'AIRINJ');
  const cats = [['', 0x420, 'banco 1'], ['', 0x430, 'banco 2']];
  cats.forEach(([_, b, bk]) => {
    add('P' + hx(b), 'Eficiencia del catalizador por debajo del umbral (' + bk + ')', 2, 'CAT');
    add('P' + hx(b + 1), 'Eficiencia del catalizador en calentamiento por debajo del umbral (' + bk + ')', 2, 'CAT');
    add('P' + hx(b + 2), 'Sistema de calentamiento del catalizador – avería (' + bk + ')', 2, 'CAT');
    add('P' + hx(b + 3), 'Catalizador calentado – eficiencia baja (' + bk + ')', 2, 'CAT');
    add('P' + hx(b + 4), 'Temperatura del catalizador calentado por debajo del umbral (' + bk + ')', 2, 'CAT');
  });
  add('P0440', 'Sistema de control de emisiones evaporativas (EVAP) – avería', 1, 'EVAP');
  add('P0441', 'EVAP – flujo de purga incorrecto', 1, 'EVAP');
  add('P0442', 'EVAP – fuga pequeña detectada', 1, 'EVAP');
  add('P0443', 'EVAP – válvula de purga: circuito', 1, 'EVAP');
  add('P0444', 'EVAP – válvula de purga: circuito abierto', 1, 'EVAP');
  add('P0445', 'EVAP – válvula de purga: cortocircuito', 1, 'EVAP');
  add('P0446', 'EVAP – circuito de control de ventilación', 1, 'EVAP');
  add('P0447', 'EVAP – ventilación: circuito abierto', 1, 'EVAP');
  add('P0448', 'EVAP – ventilación: cortocircuito', 1, 'EVAP');
  add('P0449', 'EVAP – válvula de ventilación: circuito', 1, 'EVAP');
  five(0x450, 'Sensor presión sistema EVAP', 'EVAP', 1);
  add('P0455', 'EVAP – fuga grande detectada (¿tapón de combustible?)', 1, 'EVAP');
  add('P0456', 'EVAP – fuga muy pequeña detectada', 1, 'EVAP');
  add('P0457', 'EVAP – fuga detectada (tapón de combustible suelto o ausente)', 1, 'EVAP');
  five(0x460, 'Sensor nivel de combustible', 'FUELLVL', 1);
  five(0x470, 'Sensor presión gases de escape', 'EXHP', 2);
  add('P0475', 'Válvula de control presión de escape – circuito', 2, 'EXHP');
  add('P0480', 'Ventilador de refrigeración 1 – circuito de control', 2, 'FAN');
  add('P0481', 'Ventilador de refrigeración 2 – circuito de control', 2, 'FAN');
  add('P0482', 'Ventilador de refrigeración 3 – circuito de control', 2, 'FAN');
  add('P0483', 'Ventilador de refrigeración – comprobación de racionalidad', 2, 'FAN');
  add('P0484', 'Ventilador de refrigeración – sobrecorriente', 2, 'FAN');
  add('P0485', 'Ventilador de refrigeración – alimentación/masa', 2, 'FAN');
  add('P0491', 'Aire secundario banco 1 – flujo insuficiente', 1, 'AIRINJ');
  add('P0492', 'Aire secundario banco 2 – flujo insuficiente', 1, 'AIRINJ');
  add('P0496', 'EVAP – flujo durante estado sin purga', 1, 'EVAP');

  /* ---------- Velocidad, ralenti, auxiliares ---------- */
  add('P0500', 'Sensor de velocidad del vehículo A – avería', 2, 'VSS');
  add('P0501', 'Sensor de velocidad del vehículo A – rango/funcionamiento', 2, 'VSS');
  add('P0502', 'Sensor de velocidad del vehículo A – señal baja', 2, 'VSS');
  add('P0503', 'Sensor de velocidad del vehículo A – intermitente/errática', 2, 'VSS');
  add('P0504', 'Interruptor de freno A/B – correlación', 2, 'BRKSW');
  add('P0505', 'Sistema de control de ralentí – avería', 2, 'IDLE');
  add('P0506', 'Ralentí por debajo de lo esperado', 1, 'IDLE');
  add('P0507', 'Ralentí por encima de lo esperado', 1, 'IDLE');
  add('P0508', 'Control de aire de ralentí – circuito bajo', 2, 'IDLE');
  add('P0509', 'Control de aire de ralentí – circuito alto', 2, 'IDLE');
  add('P0510', 'Interruptor de posición de mariposa cerrada', 1, 'TPS');
  add('P0513', 'Llave del inmovilizador incorrecta', 3, 'IMMO');
  add('P0520', 'Sensor / interruptor presión de aceite – circuito', 2, 'OILP');
  add('P0521', 'Sensor presión de aceite – rango/funcionamiento', 2, 'OILP');
  add('P0522', 'Sensor presión de aceite – señal baja', 3, 'OILP');
  add('P0523', 'Sensor presión de aceite – señal alta', 2, 'OILP');
  add('P0524', 'Presión de aceite del motor demasiado baja', 3, 'OILP');
  five(0x530, 'Sensor presión refrigerante del A/C', 'AC', 1);
  five(0x550, 'Sensor presión dirección asistida', 'PS', 1);
  add('P0560', 'Tensión del sistema eléctrico – avería', 2, 'BATT');
  add('P0561', 'Tensión del sistema inestable', 2, 'BATT');
  add('P0562', 'Tensión del sistema baja (batería/alternador)', 2, 'BATT');
  add('P0563', 'Tensión del sistema alta (regulador/alternador)', 2, 'BATT');
  add('P0565', 'Control de crucero – señal ON', 1, 'CRUISE');
  add('P0566', 'Control de crucero – señal OFF', 1, 'CRUISE');
  add('P0571', 'Control de crucero / interruptor de freno A – circuito', 1, 'BRKSW');
  add('P0572', 'Interruptor de freno A – señal baja', 1, 'BRKSW');
  add('P0573', 'Interruptor de freno A – señal alta', 1, 'BRKSW');

  /* ---------- Ordenador y salidas ---------- */
  add('P0600', 'Enlace de comunicación serie – avería', 2, 'ECU');
  add('P0601', 'ECU – error de checksum de memoria', 3, 'ECU');
  add('P0602', 'ECU – error de programación', 3, 'ECU');
  add('P0603', 'ECU – error de memoria KAM', 2, 'ECU');
  add('P0604', 'ECU – error de memoria RAM', 3, 'ECU');
  add('P0605', 'ECU – error de memoria ROM', 3, 'ECU');
  add('P0606', 'ECU – fallo del procesador', 3, 'ECU');
  add('P0607', 'ECU – rendimiento del módulo de control', 3, 'ECU');
  add('P0610', 'ECU – error de opciones del vehículo', 2, 'ECU');
  add('P0615', 'Relé del motor de arranque – circuito', 2, 'STARTER');
  add('P0616', 'Relé del motor de arranque – señal baja', 2, 'STARTER');
  add('P0617', 'Relé del motor de arranque – señal alta', 2, 'STARTER');
  add('P0620', 'Control del generador (alternador) – circuito', 2, 'ALT');
  add('P0621', 'Control del generador – lámpara L', 2, 'ALT');
  add('P0622', 'Control del generador – campo F', 2, 'ALT');
  add('P0627', 'Bomba de combustible – circuito de control abierto', 3, 'FPUMP');
  add('P0628', 'Bomba de combustible – circuito de control bajo', 3, 'FPUMP');
  add('P0629', 'Bomba de combustible – circuito de control alto', 3, 'FPUMP');
  add('P0630', 'VIN no programado o incompatible en la ECU', 2, 'ECU');
  add('P0633', 'Llave del inmovilizador no programada', 3, 'IMMO');
  add('P0634', 'Temperatura interna de la ECU demasiado alta', 2, 'ECU');
  add('P0638', 'Actuador de mariposa banco 1 – rango/funcionamiento', 3, 'TPS');
  add('P0640', 'Calentador del aire de admisión A – circuito', 1, 'GLOW');
  add('P0641', 'Tensión de referencia de sensores A – circuito', 2, 'REF');
  add('P0642', 'Tensión de referencia de sensores A – baja', 2, 'REF');
  add('P0643', 'Tensión de referencia de sensores A – alta', 2, 'REF');
  add('P0645', 'Relé del embrague del A/C – circuito', 1, 'AC');
  add('P0650', 'Testigo MIL – avería en el circuito', 1, 'ECU');
  add('P0651', 'Tensión de referencia de sensores B – circuito', 2, 'REF');
  add('P0652', 'Tensión de referencia de sensores B – baja', 2, 'REF');
  add('P0653', 'Tensión de referencia de sensores B – alta', 2, 'REF');
  add('P0657', 'Alimentación del actuador de mariposa – circuito', 3, 'TPS');
  five(0x666, 'Sensor temperatura interna de la ECU', 'ECU', 1);
  add('P0670', 'Módulo de bujías de precalentamiento – circuito', 2, 'GLOW');
  add('P0683', 'Módulo de precalentamiento – comunicación con ECU', 2, 'GLOW');
  add('P0685', 'Relé de alimentación de la ECU – circuito', 3, 'ECU');
  add('P0686', 'Relé de alimentación de la ECU – señal baja', 3, 'ECU');
  add('P0687', 'Relé de alimentación de la ECU – señal alta', 3, 'ECU');

  /* ---------- Transmision ---------- */
  add('P0700', 'Sistema de control de transmisión – avería (consulta código TCM)', 2, 'TRANS');
  add('P0701', 'Control de transmisión – rango/funcionamiento', 2, 'TRANS');
  add('P0702', 'Control de transmisión – fallo eléctrico', 2, 'TRANS');
  add('P0703', 'Interruptor de freno B – circuito', 1, 'BRKSW');
  add('P0704', 'Interruptor del pedal de embrague – circuito', 1, 'CLUTCH');
  five(0x705, 'Sensor de rango de transmisión (palanca/PRNDL)', 'TRANS');
  five(0x710, 'Sensor temperatura aceite de transmisión', 'TRANS');
  add('P0715', 'Sensor velocidad entrada/turbina – circuito', 2, 'TRANS');
  add('P0716', 'Sensor velocidad entrada/turbina – rango/funcionamiento', 2, 'TRANS');
  add('P0717', 'Sensor velocidad entrada/turbina – sin señal', 2, 'TRANS');
  add('P0718', 'Sensor velocidad entrada/turbina – intermitente', 2, 'TRANS');
  add('P0720', 'Sensor velocidad de salida – circuito', 2, 'TRANS');
  add('P0721', 'Sensor velocidad de salida – rango/funcionamiento', 2, 'TRANS');
  add('P0722', 'Sensor velocidad de salida – sin señal', 2, 'TRANS');
  add('P0723', 'Sensor velocidad de salida – intermitente', 2, 'TRANS');
  add('P0730', 'Relación de marcha incorrecta', 3, 'TRANS');
  ['1ª', '2ª', '3ª', '4ª', '5ª', '6ª'].forEach((g, i) => add('P' + hx(0x731 + i), 'Relación incorrecta en ' + g + ' marcha', 3, 'TRANS'));
  add('P0740', 'Embrague del convertidor de par – circuito', 3, 'TRANS');
  add('P0741', 'Embrague del convertidor – rendimiento / atascado desconectado', 3, 'TRANS');
  add('P0742', 'Embrague del convertidor – atascado conectado', 3, 'TRANS');
  add('P0743', 'Embrague del convertidor – fallo eléctrico', 3, 'TRANS');
  add('P0745', 'Solenoide de control de presión A – avería', 3, 'TRANS');
  add('P0746', 'Solenoide de control de presión A – rendimiento / atascado', 3, 'TRANS');
  add('P0748', 'Solenoide de control de presión A – fallo eléctrico', 3, 'TRANS');
  add('P0750', 'Solenoide de cambio A – avería', 3, 'TRANS');
  add('P0751', 'Solenoide de cambio A – rendimiento / atascado abierto', 3, 'TRANS');
  add('P0752', 'Solenoide de cambio A – atascado cerrado', 3, 'TRANS');
  add('P0753', 'Solenoide de cambio A – fallo eléctrico', 3, 'TRANS');
  add('P0755', 'Solenoide de cambio B – avería', 3, 'TRANS');
  add('P0756', 'Solenoide de cambio B – rendimiento / atascado abierto', 3, 'TRANS');
  add('P0757', 'Solenoide de cambio B – atascado cerrado', 3, 'TRANS');
  add('P0758', 'Solenoide de cambio B – fallo eléctrico', 3, 'TRANS');
  add('P0760', 'Solenoide de cambio C – avería', 3, 'TRANS');
  add('P0765', 'Solenoide de cambio D – avería', 3, 'TRANS');
  add('P0770', 'Solenoide de cambio E – avería', 3, 'TRANS');
  add('P0775', 'Solenoide de control de presión B – avería', 3, 'TRANS');
  add('P0780', 'Fallo de cambio de marcha', 3, 'TRANS');
  add('P0781', 'Fallo de cambio 1-2', 3, 'TRANS');
  add('P0782', 'Fallo de cambio 2-3', 3, 'TRANS');
  add('P0783', 'Fallo de cambio 3-4', 3, 'TRANS');
  add('P0784', 'Fallo de cambio 4-5', 3, 'TRANS');
  add('P0785', 'Solenoide de sincronización de cambio – avería', 3, 'TRANS');
  add('P0790', 'Interruptor de modo normal/rendimiento – circuito', 1, 'TRANS');
  add('P0805', 'Sensor de posición del embrague – circuito', 2, 'CLUTCH');
  add('P0806', 'Sensor de posición del embrague – rango/funcionamiento', 2, 'CLUTCH');
  add('P0830', 'Interruptor del pedal de embrague A – circuito', 1, 'CLUTCH');
  add('P0850', 'Interruptor punto muerto/estacionamiento – circuito', 2, 'TRANS');
  add('P0868', 'Presión del fluido de transmisión baja', 3, 'TRANS');
  add('P0869', 'Presión del fluido de transmisión alta', 3, 'TRANS');
  add('P0894', 'Componente de transmisión patinando', 3, 'TRANS');
  add('P0897', 'Fluido de transmisión deteriorado', 2, 'TRANS');

  /* ---------- P2xxx ---------- */
  add('P2002', 'Eficiencia del filtro de partículas (DPF) por debajo del umbral – banco 1', 2, 'DPF');
  add('P2003', 'Eficiencia del filtro de partículas (DPF) por debajo del umbral – banco 2', 2, 'DPF');
  add('P2004', 'Actuador del colector de admisión – atascado abierto (banco 1)', 2, 'SWIRL');
  add('P2006', 'Actuador del colector de admisión – atascado cerrado (banco 1)', 2, 'SWIRL');
  add('P2008', 'Control de colector de admisión (flaps) – circuito banco 1', 2, 'SWIRL');
  add('P2015', 'Sensor posición colector de admisión – rango/funcionamiento (banco 1)', 2, 'SWIRL');
  add('P2031', 'Sensor temperatura gases de escape B1S2 – circuito', 2, 'EGT');
  add('P2096', 'Mezcla demasiado pobre tras el catalizador (banco 1)', 2, 'LEAN');
  add('P2097', 'Mezcla demasiado rica tras el catalizador (banco 1)', 2, 'RICH');
  add('P2098', 'Mezcla demasiado pobre tras el catalizador (banco 2)', 2, 'LEAN');
  add('P2099', 'Mezcla demasiado rica tras el catalizador (banco 2)', 2, 'RICH');
  add('P2100', 'Motor del actuador de mariposa A – circuito abierto', 3, 'TPS');
  add('P2101', 'Motor del actuador de mariposa A – rango/funcionamiento', 3, 'TPS');
  add('P2102', 'Motor del actuador de mariposa A – señal baja', 3, 'TPS');
  add('P2103', 'Motor del actuador de mariposa A – señal alta', 3, 'TPS');
  add('P2104', 'Control de mariposa – ralentí forzado (modo seguro)', 3, 'TPS');
  add('P2105', 'Control de mariposa – parada forzada del motor', 3, 'TPS');
  add('P2106', 'Control de mariposa – potencia limitada', 3, 'TPS');
  add('P2110', 'Control de mariposa – régimen limitado forzado', 3, 'TPS');
  add('P2111', 'Actuador de mariposa – atascado abierto', 3, 'TPS');
  add('P2112', 'Actuador de mariposa – atascado cerrado', 3, 'TPS');
  add('P2119', 'Actuador de mariposa – rango de carcasa', 3, 'TPS');
  add('P2122', 'Sensor posición pedal D – señal baja', 3, 'TPS');
  add('P2123', 'Sensor posición pedal D – señal alta', 3, 'TPS');
  add('P2127', 'Sensor posición pedal E – señal baja', 3, 'TPS');
  add('P2128', 'Sensor posición pedal E – señal alta', 3, 'TPS');
  add('P2135', 'Sensores de mariposa/pedal A/B – correlación de tensión', 3, 'TPS');
  add('P2138', 'Sensores de pedal D/E – correlación de tensión', 3, 'TPS');
  add('P2177', 'Sistema demasiado pobre fuera de ralentí (banco 1)', 2, 'LEAN');
  add('P2178', 'Sistema demasiado rico fuera de ralentí (banco 1)', 2, 'RICH');
  add('P2179', 'Sistema demasiado pobre fuera de ralentí (banco 2)', 2, 'LEAN');
  add('P2180', 'Sistema demasiado rico fuera de ralentí (banco 2)', 2, 'RICH');
  add('P2187', 'Sistema demasiado pobre a ralentí (banco 1)', 2, 'LEAN');
  add('P2188', 'Sistema demasiado rico a ralentí (banco 1)', 2, 'RICH');
  add('P2189', 'Sistema demasiado pobre a ralentí (banco 2)', 2, 'LEAN');
  add('P2190', 'Sistema demasiado rico a ralentí (banco 2)', 2, 'RICH');
  add('P2195', 'Sonda lambda B1S1 – señal atascada en pobre', 2, 'O2');
  add('P2196', 'Sonda lambda B1S1 – señal atascada en rico', 2, 'O2');
  add('P2197', 'Sonda lambda B2S1 – señal atascada en pobre', 2, 'O2');
  add('P2198', 'Sonda lambda B2S1 – señal atascada en rico', 2, 'O2');
  add('P2200', 'Sensor NOx banco 1 – circuito', 2, 'NOX');
  add('P2201', 'Sensor NOx banco 1 – rango/funcionamiento', 2, 'NOX');
  add('P2202', 'Sensor NOx banco 1 – señal baja', 2, 'NOX');
  add('P2203', 'Sensor NOx banco 1 – señal alta', 2, 'NOX');
  add('P2204', 'Sensor NOx banco 1 – intermitente', 2, 'NOX');
  add('P2227', 'Sensor presión barométrica – rango/funcionamiento', 1, 'MAP');
  add('P2228', 'Sensor presión barométrica – señal baja', 1, 'MAP');
  add('P2229', 'Sensor presión barométrica – señal alta', 1, 'MAP');
  add('P2262', 'Presión de sobrealimentación no detectada – problema mecánico', 3, 'BOOST');
  add('P2263', 'Rendimiento del sistema turbo / sobrealimentación', 3, 'BOOST');
  add('P2270', 'Sonda lambda B1S2 – señal atascada en pobre', 1, 'O2');
  add('P2271', 'Sonda lambda B1S2 – señal atascada en rica', 1, 'O2');
  add('P2279', 'Fuga de aire en el sistema de admisión', 2, 'MAF');
  add('P2291', 'Presión de control de inyectores demasiado baja en arranque', 3, 'RAIL');
  [['A', 0x2300], ['B', 0x2303], ['C', 0x2306], ['D', 0x2309], ['E', 0x2312], ['F', 0x2315]].forEach(([l, b]) => {
    add('P' + hx(b), 'Bobina de encendido ' + l + ' – circuito primario bajo', 3, 'IGN');
    add('P' + hx(b + 1), 'Bobina de encendido ' + l + ' – circuito primario alto', 3, 'IGN');
  });
  add('P2401', 'Bomba de detección de fugas EVAP – circuito bajo', 1, 'EVAP');
  add('P2402', 'Bomba de detección de fugas EVAP – circuito alto', 1, 'EVAP');
  add('P2422', 'Válvula de ventilación EVAP – atascada cerrada', 1, 'EVAP');
  add('P2428', 'Temperatura de gases de escape excesiva (banco 1)', 3, 'EGT');
  add('P2440', 'Válvula aire secundario banco 1 – atascada abierta', 1, 'AIRINJ');
  add('P2441', 'Válvula aire secundario banco 1 – atascada cerrada', 1, 'AIRINJ');
  add('P2452', 'Sensor de presión diferencial del DPF – circuito', 2, 'DPF');
  add('P2453', 'Sensor de presión diferencial del DPF – rango/funcionamiento', 2, 'DPF');
  add('P2454', 'Sensor de presión diferencial del DPF – señal baja', 2, 'DPF');
  add('P2455', 'Sensor de presión diferencial del DPF – señal alta', 2, 'DPF');
  add('P2458', 'Duración del ciclo de regeneración del DPF', 2, 'DPF');
  add('P2459', 'Frecuencia de regeneración del DPF excesiva', 2, 'DPF');
  add('P2463', 'DPF – acumulación excesiva de hollín', 3, 'DPF');
  add('P2533', 'Interruptor de encendido (contacto) – circuito', 2, 'BATT');
  add('P2A00', 'Sonda lambda B1S1 (lineal) – rango/funcionamiento', 2, 'O2');
  add('P20EE', 'Eficiencia del catalizador SCR (NOx) por debajo del umbral – banco 1', 3, 'SCR');
  add('P204F', 'Sistema de reductor (AdBlue) – rendimiento', 3, 'SCR');
  add('P203A', 'Sensor de nivel de reductor (AdBlue) – circuito', 2, 'SCR');
  add('P2047', 'Inyector de reductor (AdBlue) – circuito abierto', 2, 'SCR');

  /* ---------- Red / comunicaciones (U) ---------- */
  const U = {
    U0001: 'Bus CAN de alta velocidad – comunicación', U0002: 'Bus CAN de alta velocidad – rango/funcionamiento',
    U0073: 'Bus de comunicación de módulos A – desconectado (bus off)', U0074: 'Bus de comunicación de módulos B – desconectado',
    U0100: 'Pérdida de comunicación con la ECU del motor (ECM/PCM)', U0101: 'Pérdida de comunicación con la unidad de la transmisión (TCM)',
    U0102: 'Pérdida de comunicación con la caja de transferencia', U0103: 'Pérdida de comunicación con el módulo de cambio de marchas',
    U0104: 'Pérdida de comunicación con el control de crucero', U0105: 'Pérdida de comunicación con el módulo de inyección de combustible',
    U0106: 'Pérdida de comunicación con el módulo de bujías de precalentamiento', U0107: 'Pérdida de comunicación con el actuador de mariposa',
    U0109: 'Pérdida de comunicación con el módulo de la bomba de combustible', U0110: 'Pérdida de comunicación con el control del motor eléctrico de propulsión',
    U0111: 'Pérdida de comunicación con el módulo de la batería', U0114: 'Pérdida de comunicación con el módulo de tracción total',
    U0115: 'Pérdida de comunicación con la ECU del motor B', U0121: 'Pérdida de comunicación con el módulo ABS',
    U0122: 'Pérdida de comunicación con el control de estabilidad (ESP)', U0123: 'Pérdida de comunicación con el sensor de guiñada',
    U0124: 'Pérdida de comunicación con el sensor de aceleración lateral', U0126: 'Pérdida de comunicación con el sensor de ángulo de volante',
    U0127: 'Pérdida de comunicación con el módulo de presión de neumáticos (TPMS)', U0128: 'Pérdida de comunicación con el freno de estacionamiento',
    U0129: 'Pérdida de comunicación con el sistema de frenos', U0131: 'Pérdida de comunicación con la dirección asistida',
    U0132: 'Pérdida de comunicación con la suspensión neumática', U0140: 'Pérdida de comunicación con el módulo de carrocería (BCM)',
    U0141: 'Pérdida de comunicación con el BCM A', U0142: 'Pérdida de comunicación con el BCM B', U0146: 'Pérdida de comunicación con la pasarela (gateway) A',
    U0151: 'Pérdida de comunicación con el módulo de airbag (SRS)', U0155: 'Pérdida de comunicación con el cuadro de instrumentos',
    U0159: 'Pérdida de comunicación con el módulo de asistencia al aparcamiento', U0164: 'Pérdida de comunicación con el módulo de climatización (HVAC)',
    U0167: 'Pérdida de comunicación con el inmovilizador / antirrobo', U0184: 'Pérdida de comunicación con la radio / multimedia',
    U0199: 'Pérdida de comunicación con el módulo de puerta A', U0214: 'Pérdida de comunicación con la entrada sin llave',
    U0300: 'Incompatibilidad de versión de software ECM/PCM', U0301: 'Incompatibilidad de versión de software TCM',
    U0401: 'Datos no válidos recibidos de la ECU del motor (ECM/PCM)', U0402: 'Datos no válidos recibidos de la TCM',
    U0415: 'Datos no válidos recibidos del ABS', U0422: 'Datos no válidos recibidos del BCM', U1000: 'Bus CAN – avería (específico del fabricante)'
  };
  Object.keys(U).forEach(c => add(c, U[c], /^U0(0|1(00|01|15)|40[12]|30)/.test(c) ? 3 : 2, 'CAN'));

  // correcciones de los generados en bloque
  ['P066A', 'P0324', 'P0389', 'P0394', 'P0369'].forEach(c => { if (!/^P03(69)$/.test(c)) delete D[c]; });
  add('P0534', 'Pérdida de carga de refrigerante del A/C', 1, 'AC');
  add('P0322', 'Sensor régimen motor (CKP/distribuidor) – sin señal', 3, 'CKP');
  add('P0323', 'Sensor régimen motor (CKP/distribuidor) – intermitente', 3, 'CKP');
  add('P0524', 'Presión de aceite del motor demasiado baja', 3, 'OILP');

  /* ---------- Familias: sistema, causas probables, consejo ---------- */
  const F = {
    MAF: ['Admisión de aire', ['Sensor MAF sucio o averiado', 'Fugas de aire tras el MAF (manguitos, juntas del colector)', 'Filtro de aire obstruido o mal montado', 'Cableado o conector en mal estado'], 'Limpia el MAF con spray específico y revisa manguitos antes de cambiarlo.'],
    MAP: ['Admisión de aire', ['Sensor MAP defectuoso o sucio', 'Manguera de vacío rota o desconectada', 'Fuga en el colector de admisión', 'Conector o cableado dañado'], 'Comprueba la manguera de vacío del sensor y su conector.'],
    IAT: ['Sensores de temperatura', ['Sensor de temperatura defectuoso', 'Conector corroído o flojo', 'Cable en cortocircuito o abierto'], 'Mide la resistencia del sensor con el polímetro y compárala con la tabla del fabricante.'],
    ECT: ['Refrigeración / temperaturas', ['Sensor de temperatura defectuoso', 'Conector oxidado o cableado dañado', 'Nivel de refrigerante bajo', 'Termostato abierto'], 'Verifica nivel de refrigerante y el sensor antes de nada.'],
    TPS: ['Mariposa / pedal del acelerador', ['Cuerpo de mariposa sucio o con holgura', 'Sensor del pedal o de la mariposa defectuoso', 'Cableado o conector dañado', 'Motor de la mariposa averiado'], 'Limpia el cuerpo de mariposa y realiza el reaprendizaje (adaptación) con el equipo adecuado.'],
    THERM: ['Refrigeración / temperaturas', ['Termostato abierto o con fuga', 'Sensor de temperatura descalibrado', 'Nivel o mezcla de refrigerante incorrecto'], 'Lo más habitual es el termostato; comprueba que el motor llega a unos 90 °C.'],
    O2: ['Sondas lambda', ['Sonda lambda envejecida o contaminada', 'Fugas de escape cerca de la sonda', 'Cableado quemado o conector dañado', 'Mezcla incorrecta que la afecta'], 'Revisa el escape (fugas) y los datos en vivo de la sonda antes de sustituirla.'],
    O2H: ['Sondas lambda', ['Calentador de la sonda quemado', 'Fusible o relé del calentador', 'Cableado o conector dañado'], 'Mide la resistencia del calentador y revisa el fusible.'],
    TRIM: ['Mezcla aire/combustible', ['Fuga de aire de admisión', 'Inyectores sucios o con goteo', 'Presión de combustible incorrecta', 'MAF/MAP defectuoso'], 'Mira los ajustes de combustible (STFT/LTFT) en datos en vivo.'],
    LEAN: ['Mezcla aire/combustible', ['Fuga de aire de admisión (manguitos, juntas)', 'MAF sucio o defectuoso', 'Presión de combustible baja (filtro/bomba)', 'Inyectores obstruidos', 'Fuga de vacío o de escape antes de la sonda'], 'Haz una prueba de humo en admisión; es la causa más común.'],
    RICH: ['Mezcla aire/combustible', ['Inyectores con goteo', 'Presión de combustible alta (regulador)', 'MAF defectuoso', 'Filtro de aire obstruido', 'Válvula de purga EVAP atascada abierta'], 'Revisa inyectores y regulador; un MAF sucio también puede enriquecer.'],
    FUELQ: ['Combustible', ['Sensor de composición defectuoso', 'Combustible de mala calidad o mezcla etanol inadecuada'], 'Prueba con otro repostaje de calidad.'],
    RAIL: ['Alimentación de combustible', ['Bomba de alta presión o de baja desgastada', 'Filtro de combustible obstruido', 'Regulador o válvula reguladora defectuosa', 'Fuga en el circuito de combustible', 'Sensor de presión del raíl defectuoso'], 'Revisa filtro y presión real con el equipo antes de cambiar la bomba.'],
    FPUMP: ['Alimentación de combustible', ['Bomba de combustible averiada', 'Relé o fusible de la bomba', 'Cableado o conector dañado', 'Módulo de control de la bomba'], 'Escucha la bomba al dar contacto y mide la tensión en ella.'],
    INJ: ['Inyección', ['Inyector averiado o bobina interna abierta', 'Cableado o conector del inyector', 'Fallo del driver en la ECU'], 'Mide la resistencia del inyector y revisa conector y cableado.'],
    MISF: ['Encendido / combustión', ['Bujía desgastada', 'Bobina de encendido averiada', 'Inyector obstruido', 'Baja compresión (válvulas, segmentos)', 'Fuga de vacío'], 'Cambia de sitio la bobina con la de otro cilindro: si el fallo se mueve, es la bobina.'],
    IGN: ['Encendido / combustión', ['Bobina de encendido averiada', 'Conector o cableado de la bobina', 'Bujía en mal estado'], 'Intercambia bobinas entre cilindros para localizar la defectuosa.'],
    CKP: ['Sensores de giro del motor', ['Sensor de cigüeñal / levas defectuoso o sucio', 'Rueda fónica dañada', 'Distribución saltada o mal calada', 'Cableado o conector dañado'], 'Si es correlación (P0016/17), revisa el calado de la distribución: puede ser grave.'],
    CMP: ['Sensores de giro del motor', ['Sensor de árbol de levas defectuoso', 'Cableado o conector dañado', 'Distribución desfasada'], 'Verifica el sensor, su conector y la correa/cadena de distribución.'],
    KNOCK: ['Sensores de detonación', ['Sensor de picado defectuoso', 'Par de apriete incorrecto del sensor', 'Cableado apantallado dañado', 'Combustible de bajo octanaje'], 'Comprueba el apriete del sensor y su cableado.'],
    VVT: ['Distribución variable', ['Aceite sucio o nivel bajo', 'Electroválvula VVT obstruida o averiada', 'Variador de levas desgastado', 'Distribución estirada'], 'Cambia el aceite y limpia/prueba la electroválvula VVT.'],
    CAT: ['Catalizador y escape', ['Catalizador agotado o dañado', 'Sondas lambda envejecidas', 'Fugas de escape', 'Mezcla rica o fallos de encendido que lo dañan'], 'Corrige primero fallos de encendido y mezcla; compara sondas pre y post catalizador.'],
    EVAP: ['Emisiones evaporativas', ['Tapón de combustible flojo o junta defectuosa', 'Manguera EVAP agrietada', 'Válvula de purga o de ventilación averiada', 'Canister dañado'], 'Empieza apretando bien el tapón del depósito y borra: suele ser eso.'],
    EGRT: ['Recirculación de gases (EGR)', ['Mariposa/flap de EGR pegada por carbonilla', 'Actuador o motor del flap averiado', 'Cableado o conector del actuador dañado', 'Válvula EGR obstruida o atascada'], 'Muy habitual en diésel con muchos kilómetros: suele resolverse limpiando o cambiando la válvula EGR.'],
    EGR: ['Recirculación de gases (EGR)', ['Válvula EGR atascada por carbonilla', 'Conductos obstruidos', 'Enfriador EGR con fugas', 'Actuador o sensor de posición defectuoso'], 'Limpia la válvula y conductos EGR; comprueba el actuador.'],
    AIRINJ: ['Aire secundario', ['Bomba de aire secundario averiada', 'Válvula de aire secundario atascada', 'Manguera rota', 'Relé o fusible'], 'Revisa relé, fusible y mangueras.'],
    FUELLVL: ['Depósito de combustible', ['Aforador (sensor de nivel) defectuoso', 'Cableado o conector en el depósito'], 'Revisa el aforador en la bomba de combustible.'],
    EXHP: ['Catalizador y escape', ['Sensor de presión de escape defectuoso', 'Manguera del sensor obstruida', 'Escape obstruido'], 'Comprueba mangueras y obstrucción del escape.'],
    FAN: ['Refrigeración / temperaturas', ['Motor del ventilador averiado', 'Relé o fusible del ventilador', 'Resistencia o módulo de control', 'Cableado o conector'], 'Fuerza el ventilador con la herramienta o mide tensión en el conector.'],
    VSS: ['Velocidad del vehículo', ['Sensor de velocidad / ABS defectuoso', 'Cableado o conector', 'Rueda fónica sucia o dañada'], 'Revisa sensores de rueda y su anillo.'],
    BRKSW: ['Interruptores', ['Interruptor de freno desajustado o averiado', 'Cableado o conector', 'Luces de freno fundidas (señal inconsistente)'], 'Comprueba que las luces de freno se encienden y el ajuste del interruptor.'],
    CLUTCH: ['Interruptores', ['Interruptor del pedal de embrague defectuoso', 'Cableado o conector', 'Sensor de posición del embrague'], 'Revisa el interruptor y su ajuste.'],
    IDLE: ['Ralentí', ['Mariposa o válvula IAC sucia', 'Fuga de aire de admisión', 'Sensor MAP/MAF/ECT con valores erróneos', 'Carga eléctrica elevada'], 'Limpia la mariposa y haz el reaprendizaje de ralentí.'],
    IMMO: ['Inmovilizador', ['Llave sin programar o transponder dañado', 'Antena del inmovilizador', 'Comunicación con la ECU'], 'Prueba con la llave de repuesto.'],
    OILP: ['Lubricación', ['Nivel de aceite bajo', 'Presión real baja (bomba o desgaste)', 'Sensor/manocontacto defectuoso', 'Aceite incorrecto'], 'No sigas conduciendo si el testigo de aceite está rojo: mide la presión real.'],
    AC: ['Climatización', ['Falta de gas refrigerante', 'Sensor de presión defectuoso', 'Relé del compresor', 'Cableado'], 'Revisa la carga del gas y el compresor.'],
    PS: ['Dirección asistida', ['Sensor de presión defectuoso', 'Nivel de líquido bajo', 'Cableado o conector'], 'Revisa el nivel de líquido y el conector.'],
    BATT: ['Sistema eléctrico', ['Batería descargada o agotada', 'Alternador o regulador defectuoso', 'Bornes sulfatados o sueltos', 'Masas defectuosas'], 'Mide la tensión: ~12,6 V parado y 13,8–14,5 V con motor en marcha.'],
    CRUISE: ['Control de crucero', ['Mando del volante defectuoso', 'Interruptor de freno', 'Cableado'], 'Revisa el mando y el interruptor de freno.'],
    ECU: ['Unidad de control (ECU)', ['Fallo interno de la ECU', 'Alimentación o masas defectuosas', 'Software desactualizado o corrupto', 'Humedad en la ECU'], 'Revisa alimentaciones y masas primero; consulta con taller el software.'],
    REF: ['Sistema eléctrico', ['Cortocircuito en un sensor que comparte la referencia de 5 V', 'Cableado o conector', 'ECU'], 'Desconecta sensores uno a uno hasta que la referencia vuelva a la normalidad.'],
    STARTER: ['Arranque', ['Relé del motor de arranque', 'Cableado', 'Motor de arranque'], 'Revisa relé y alimentación del arranque.'],
    ALT: ['Sistema eléctrico', ['Alternador o regulador defectuoso', 'Correa de accesorios floja', 'Cableado del campo/lámpara'], 'Mide la tensión de carga y revisa la correa.'],
    GLOW: ['Precalentamiento (diésel)', ['Bujía de precalentamiento quemada', 'Módulo o relé de precalentamiento', 'Cableado o fusible'], 'Mide la resistencia de cada bujía de precalentamiento.'],
    COOL: ['Refrigeración / temperaturas', ['Nivel de refrigerante bajo o fugas', 'Termostato o ventilador averiado', 'Bomba de agua', 'Radiador obstruido', 'Junta de culata'], 'Para el motor y deja que se enfríe: seguir circulando puede dañarlo gravemente.'],
    TRANS: ['Transmisión / caja de cambios', ['Nivel o estado del aceite de la caja', 'Electroválvula (solenoide) averiada', 'Sensor de velocidad o temperatura', 'Mecatrónica / cuerpo de válvulas', 'Desgaste interno'], 'Revisa nivel y estado del aceite; el diagnóstico profundo requiere el equipo de la marca.'],
    BOOST: ['Turbo / sobrealimentación', ['Fugas en tubos o manguitos de turbo', 'Válvula wastegate/geometría variable pegada', 'Electroválvula de control de presión', 'Turbo desgastado', 'Sensor de presión de turbo defectuoso'], 'Haz prueba de presión en el circuito de admisión y revisa manguitos y abrazaderas.'],
    DPF: ['Filtro de partículas (DPF)', ['DPF saturado de hollín', 'Regeneraciones incompletas (trayectos cortos)', 'Sensor de presión diferencial defectuoso', 'Inyector o aditivo (FAP) con problemas'], 'Haz un trayecto largo a ritmo constante (regeneración) o regeneración forzada en taller.'],
    EGT: ['Catalizador y escape', ['Sensor de temperatura de escape defectuoso', 'Cableado o conector', 'Sobrecalentamiento del escape'], 'Revisa el sensor y su cableado.'],
    SWIRL: ['Admisión de aire', ['Actuador de flaps/colector atascado', 'Carbonilla en el colector', 'Varilla o membrana rota'], 'Limpia el colector y revisa el actuador.'],
    NOX: ['Postratamiento de gases', ['Sensor NOx defectuoso', 'Cableado o conector', 'Contaminación del sensor'], 'Revisa conector y estado del sensor.'],
    SCR: ['Sistema AdBlue / SCR', ['AdBlue de mala calidad o depósito vacío', 'Bomba o inyector de AdBlue obstruido (cristalización)', 'Sensor NOx o de nivel defectuoso', 'Catalizador SCR degradado'], 'Revisa nivel y calidad del AdBlue; es un sistema delicado: mejor taller especializado.'],
    CAN: ['Red de comunicaciones (CAN)', ['Batería con tensión baja', 'Cable CAN dañado o conector corroído', 'Un módulo averiado que bloquea el bus', 'Fallo de masa'], 'Comprueba batería y masas primero; después, aísla módulos uno a uno.']
  };


  /* ---------- Que puede probar el propio usuario (nivel: 1 fácil, 2 media, 3 taller) ---------- */
  const W = 'Si el coche pierde potencia, tiembla fuerte, huele a quemado, el testigo parpadea o se enciende uno rojo: no sigas conduciendo y llama a la grúa o al taller.';
  const DIY = {
    MAF: [1, ['Con el motor parado, revisa que el filtro de aire está limpio y bien cerrado.', 'Mira el manguito entre el filtro y el motor: sin grietas y con las abrazaderas apretadas.', 'Limpia el MAF solo con spray específico para MAF (no toques el hilo con nada), deja secar y vuelve a montarlo.', 'Comprueba que su conector está bien metido y sin óxido.']],
    MAP: [1, ['Revisa la mangueriita de vacío que va al sensor: que no esté suelta, partida o aplastada.', 'Desconecta y vuelve a conectar el conector; limpia con spray de contactos si hay óxido.', 'Mira que no haya fugas de aire en el colector de admisión (siseo con el motor al ralentí).']],
    IAT: [1, ['Desconecta y vuelve a conectar el sensor; límpiale el conector con spray de contactos.', 'Comprueba que el cable no está pelado ni rozando con una pieza caliente.']],
    ECT: [1, ['Con el motor FRÍO, mira el nivel del vaso de expansión de refrigerante y rellénalo si falta.', 'Revisa el conector del sensor (óxido, holgura).', 'Si el nivel baja a menudo, hay fuga: taller.']],
    TPS: [2, ['Con el motor parado, limpia el cuerpo de mariposa con limpiador específico y un trapo (no fuerces la aleta con la mano).', 'Revisa el conector del pedal y de la mariposa.', 'Tras limpiar, el ralentí puede oscilar unos minutos hasta que la centralita se reajuste; en algunos coches hace falta reaprendizaje con máquina.']],
    THERM: [2, ['Comprueba con el motor frío que el nivel de refrigerante es correcto.', 'Si tarda mucho en calentar o la calefacción sale tibia, lo normal es el termostato; cambiarlo es asequible pero hay que purgar el circuito: valóralo.']],
    O2: [2, ['Busca fugas en el escape, sobre todo junto al colector o antes de la sonda (hollín negro, ruido de soplido).', 'Revisa el conector y el cable de la sonda: que no estén fundidos ni pelados.', 'Si la sonda es antigua (más de 100.000 km), cambiarla suele resolverlo; necesitas llave de sondas.']],
    O2H: [2, ['Revisa el fusible del calentador de las sondas (mira el manual para localizarlo).', 'Comprueba el conector de la sonda.', 'Si el fusible está bien, el calentador de la sonda está quemado: hay que cambiar la sonda.']],
    LEAN: [1, ['Revisa manguitos de admisión, abrazaderas y mangueras de vacío: busca grietas o piezas sueltas.', 'Comprueba que la varilla del aceite y el tapón del aceite están bien puestos.', 'Limpia el MAF con spray específico y cambia el filtro de aire si está sucio.', 'Si sigue, puede ser presión de combustible baja: taller.']],
    RICH: [1, ['Cambia el filtro de aire si está sucio.', 'Limpia el MAF con spray específico.', 'Si persiste, inyectores o regulador de presión: taller.']],
    TRIM: [1, ['Mira primero fugas de aire (manguitos y mangueras de vacío) y filtro de aire.', 'Limpia el MAF con spray específico.']],
    MISF: [2, ['Anota qué cilindro falla (P0301 = cilindro 1…).', 'Revisa o cambia las bujías si te tocan por kilómetros (según manual); es el arreglo más típico.', 'Intercambia la bobina de ese cilindro con la de otro, borra el fallo y mira si el código «se mueve»: si se mueve, la bobina es la culpable.', W]],
    IGN: [2, ['Intercambia la bobina con la de otro cilindro, borra y mira si el fallo se mueve con ella.', 'Revisa que el conector de la bobina está bien encajado.', 'Cambia las bujías si te tocan por kilómetros.', W]],
    CAT: [2, ['Antes de pensar en el catalizador, comprueba que no hay otros fallos (mezcla, encendido, sondas).', 'Busca fugas de escape antes y después del catalizador.', 'No lo cambies a ciegas: es caro. Un trayecto largo a ritmo vivo (20–30 min) puede ayudar solo si el catalizador está sucio, no estropeado.']],
    EVAP: [1, ['Aprieta bien el tapón del depósito hasta que haga clic varias veces.', 'Mira su junta de goma: si está agrietada, cambia el tapón (es barato).', 'Borra el fallo y conduce unos días. Si vuelve, revisa las mangueras cerca del depósito o la válvula de purga: taller.']],
    EGR: [2, ['Con el motor frío, desmonta y limpia la válvula EGR con limpiador específico (carbonilla); monta junta nueva.', 'Revisa que la manguera de vacío (si la tiene) está conectada.', 'Si el actuador es eléctrico y no se mueve, hay que cambiarla.']],
    VVT: [1, ['Comprueba con la varilla el nivel de aceite y rellena si hace falta.', 'Cambia el aceite y el filtro con el aceite exacto que pide tu marca.', 'Si sigue, taller (electroválvula o variador).']],
    BATT: [1, ['Mide la batería con un polímetro: unos 12,6 V parado y 13,8–14,5 V con el motor en marcha.', 'Limpia los bornes (sulfato blanco/verde) y apriétalos bien.', 'Si carga bien pero el fallo sigue, mira las masas del motor y de la carrocería.']],
    ALT: [2, ['Revisa que la correa de accesorios está tensa, sin grietas y no resbala.', 'Mide la tensión con el motor en marcha (debe pasar de 13,5 V).']],
    FAN: [1, ['Comprueba el fusible y el relé del ventilador (mira el manual).', 'Con el motor caliente al ralentí el ventilador debe arrancar; si no, revisa su conector.']],
    GLOW: [2, ['Revisa el fusible y el relé del precalentamiento.', 'Con un polímetro mide la resistencia de cada bujía (suele ser menos de 2 ohmios); la que marque infinito está quemada.']],
    BRKSW: [1, ['Comprueba que se encienden las luces de freno al pisar el pedal (cambia las bombillas fundidas).', 'Revisa el conector del interruptor, bajo el pedal.']],
    CLUTCH: [1, ['Revisa el conector del interruptor del pedal de embrague.', 'Comprueba que el pedal pulsa bien el interruptor.']],
    IDLE: [2, ['Limpia el cuerpo de mariposa con limpiador específico.', 'Revisa mangueras de vacío y fugas de aire.', 'Puede hacer falta reaprendizaje del ralentí (máquina).']],
    OILP: [1, ['Con el motor parado y en llano, comprueba el nivel de aceite con la varilla y rellena si falta.', 'Si el testigo rojo de aceite se enciende: PARA el motor de inmediato.', 'Si el nivel es correcto y el fallo sigue, mide la presión real en taller.']],
    COOL: [1, ['Con el motor FRÍO, comprueba el nivel del vaso de expansión. Nunca abras el tapón con el motor caliente.', 'Mira bajo el coche y en las mangueras si hay manchas o goteos de refrigerante.', 'Si se recalienta, PARA el motor y no sigas conduciendo.']],
    CAN: [1, ['Comprueba la batería (12,4 V mínimo parado) y limpia y aprieta bornes.', 'Revisa los fusibles de la caja principal.', 'Desconecta la batería 10 minutos, vuelve a conectar y comprueba si el fallo reaparece.']],
    DPF: [1, ['Haz un trayecto de 20–30 minutos a velocidad constante (autovía, unos 2.500 rpm) para provocar la regeneración, si no hay otros fallos.', 'Comprueba el nivel de aceite: si SUBE sin que lo hayas rellenado, se mezcla con gasoil: taller.', 'Los trayectos cortos y fríos son los que más lo obstruyen.']],
    BOOST: [2, ['Revisa los tubos y manguitos del turbo y del intercooler: grietas, aceite, abrazaderas sueltas.', 'Cambia el filtro de aire si está sucio.', 'Escucha silbidos o pérdida de empuje, y mira si hay humo azul o negro.']],
    SCR: [1, ['Comprueba el nivel de AdBlue y rellena con AdBlue homologado.', 'Evita rellenos de dudosa calidad.', 'El resto (bomba, inyector, sensor NOx) es delicado: taller.']],
    EXHP: [3, ['Busca obstrucciones o golpes en el escape; el resto es de taller.']],
    VSS: [2, ['Revisa el cableado del sensor de la rueda y su conector.', 'Limpia el sensor y su anillo dentado si están sucios.']],
    FPUMP: [2, ['Comprueba el fusible y el relé de la bomba (manual).', 'Escucha un zumbido de la bomba unos segundos al dar contacto.', 'Con poco combustible en el depósito, las bombas fallan más: rellena.']],
    TRANS: [2, ['Revisa el nivel y el estado del aceite de la caja si tu modelo tiene varilla (según el manual; muchas son selladas).', 'Un aceite oscuro o con olor a quemado indica desgaste: taller.', 'El resto necesita máquina específica de tu marca.']],
    EGRT: [2, ['Con el motor frío, desmonta la mariposa/flap de EGR y la válvula EGR: suelen estar llenas de carbonilla y pegadas.', 'Límpialas con limpiador específico de EGR o de admisión (no uses líquidos abrasivos) y comprueba que el flap se mueve libre.', 'Revisa el conector y el cableado del actuador (óxido, cables pelados por el calor).', 'Si tras limpiar el fallo vuelve, hay que cambiar la válvula o el actuador.']],
    SWIRL: [2, ['Revisa si el actuador de las flaps se mueve (varilla o manguera rota).', 'Limpieza de colector con carbonilla: mejor en taller.']],
    FUELLVL: [3, ['El sensor de nivel está en el depósito; el cambio es de taller.']],
    AC: [3, ['Comprobar la carga de gas y el compresor es de taller.']],
    PS: [1, ['Revisa el nivel del líquido de la dirección asistida y rellena con el tipo correcto.', 'Mira el conector del sensor.']]
  };
  const DIYLV = ['', 'Fácil', 'Media', 'Taller'];

  /* ---------- Resolucion de un codigo ---------- */
  const SYS = {
    P0: 'Aire y combustible / emisiones', P1: 'Fabricante', P2: 'Aire y combustible / emisiones (ampliado)', P3: 'Fabricante / híbridos',
    B: 'Carrocería (airbag, climatización, confort)', C: 'Chasis (ABS, suspensión, dirección)', U: 'Red de comunicaciones'
  };
  const SUB = {
    '0': 'Medición de aire/combustible y control de emisiones', '1': 'Medición de aire/combustible', '2': 'Circuito de inyectores', '3': 'Encendido y fallos de encendido',
    '4': 'Control de emisiones auxiliares', '5': 'Velocidad, ralentí y auxiliares', '6': 'Ordenador y circuitos de salida', '7': 'Transmisión', '8': 'Transmisión', '9': 'Transmisión'
  };
  const SEV = ['', 'Leve', 'Moderada', 'Grave'];

  function normalize(code) { return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }

  function lookup(code, vin) {
    code = normalize(code);
    const t = code[0], d1 = code[1];
    const e = D[code];
    const out = { code, known: !!e, std: (d1 === '0' || d1 === '2' || (t === 'U' && d1 === '0')) ? 'Genérico (SAE/ISO) – igual en todas las marcas' : 'Específico del fabricante', make: vin && vin.make || null };
    if (e) {
      const f = F[e[2]] || ['', [], ''];
      Object.assign(out, { name: e[0], sev: e[1], sys: f[0], causes: f[1], tip: f[2] });
      const dy = DIY[e[2]];
      out.diy = dy ? { lvl: dy[0], lvlText: DIYLV[dy[0]], steps: dy[1] } : { lvl: 3, lvlText: DIYLV[3], steps: ['Este fallo necesita diagnóstico con equipo: mejor llévalo a taller.'] };
    } else {
      let sys = t === 'P' ? ((d1 === '0' || d1 === '2') ? (SUB[code[2]] || SYS.P0) : SYS.P1) : (SYS[t] || '');
      const kind = out.std.startsWith('Gen') ? 'genérico' : 'específico del fabricante';
      out.name = 'Código ' + kind + ' no incluido en la base local' + (out.make ? ' (' + out.make + ')' : '');
      out.sev = 2;
      out.sys = sys;
      out.causes = [];
      out.tip = 'Busca el código con la marca y modelo exacto (botón de abajo). Los códigos específicos de fabricante cambian de significado entre marcas.';
    }
    out.sevText = SEV[out.sev];
    if (!out.diy) out.diy = { lvl: 3, lvlText: DIYLV[3], steps: ['Busca el código con tu marca y modelo antes de tocar nada; si no hay una solución clara, taller.'] };
    return out;
  }

  /* decodifica 2 bytes OBD en texto de codigo */
  function fromBytes(a, b) {
    const t = 'PCBU'[a >> 6], d = (a >> 4) & 3;
    return t + d + (a & 15).toString(16).toUpperCase() + (b >> 4).toString(16).toUpperCase() + (b & 15).toString(16).toUpperCase();
  }

  O.dtc = { lookup, fromBytes, normalize, count: () => Object.keys(D).length, SEV };
})(globalThis.OBD = globalThis.OBD || {});
