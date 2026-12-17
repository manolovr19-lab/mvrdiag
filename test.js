require('./js/dtc.js');require('./js/pids.js');require('./js/elm.js');require('./js/sim.js');
const O=globalThis.OBD;
(async()=>{
  const e=new O.elm.ELM(new O.sim.SimTransport());
  await e.open();
  await e.init(m=>console.log('..',m));
  console.log('proto',e.proto,'v',e.version,'CAN',e.isCAN,'supported',[...e.supported].map(x=>x.toString(16)).join(','));
  console.log('VIN',await e.readVIN(), JSON.stringify(O.pids.decodeVIN(await e.readVIN())));
  for(const m of ['03','07','0A']){const c=await e.readDTC(m);console.log(m,c.map(x=>x+' '+O.dtc.lookup(x).name));}
  console.log('MIL',JSON.stringify(await e.monitorStatus()));
  for(const p of [0x0C,0x0D,0x05,0x14,0x24,0x42,0x5E,0x2F]) console.log(p.toString(16),O.pids.P[p].name,await e.readPid(p),O.pids.P[p].unit);
  console.log('fuel',await e.readText(0x51),await e.readText(0x1C));
  console.log('ECUs',JSON.stringify(await e.listECUs()));
  console.log('volt',await e.voltage());
  console.log('FF',JSON.stringify(await e.freezeFrame()));
  console.log('clear',await e.clearDTC(),await e.readDTC('03'),await e.readDTC('0A'));
  console.log('db size',O.dtc.count(),'lookup unknown',JSON.stringify(O.dtc.lookup('P1234',{make:'Renault'})));
  process.exit(0);
})().catch(e=>{console.error('FAIL',e);process.exit(1)});
