// Lectura pública. Nunca sigue enlaces externos ni escribe datos de clientes.
import {readFileSync} from 'node:fs';
import {connect} from 'node:tls';
import {site} from './config.mjs';
import {createHash} from 'node:crypto';
import {resolve4,resolveCname,resolveMx,resolveNs,resolveTxt} from 'node:dns/promises';

const host = new URL(site).hostname;
const hosts = [host, 'www.' + host];
const deliveries = Object.keys(JSON.parse(readFileSync(new URL('deliveries.json', import.meta.url))));
const routes = ['', 'agenda', 'servicios', ...deliveries, 'p0-ruta-inexistente'];
const summary = new Map();
async function dnsSnapshot() {
  const queries = [[resolve4,host],[resolveCname,hosts[1]],[resolveNs,host],[resolveMx,host],
    [resolveTxt,host],[resolveTxt,'_dmarc.'+host],[resolveTxt,'google._domainkey.'+host],
    ...['brevo1','brevo2'].map(key=>[resolveCname,key+'._domainkey.'+host])];
  const data = await Promise.all(queries.map(async ([lookup,name]) => (await lookup(name)).map(x=>JSON.stringify(x)).sort()));
  return createHash('sha256').update(JSON.stringify(data)).digest('hex');
}
try { console.log('DNS SHA256', await dnsSnapshot()); }
catch (e) { console.warn('DNS no verificable',e.code);process.exitCode=1; }
for (const hostname of hosts) {
  await new Promise(resolve => {
    const socket = connect({host:hostname, port:443, servername:hostname, timeout:10000}, () => {
      console.log(hostname, socket.getProtocol(), socket.getPeerCertificate().valid_to);
      socket.end();resolve();
    });
    socket.on('timeout',()=>socket.destroy(Error('timeout')));
    socket.on('error',e=>{ console.error(hostname,e.code || 'TLS');process.exitCode=1;resolve(); });
  });
}
async function check(hostname, path, protocol) {
  const expected = path.startsWith('/p0-') ? 404 : 200;
  const canonical = path.endsWith('/') ? path : path + '/';
  let url = new URL(protocol + '//' + hostname + path + '?pd_check=1#inicio');
  const statuses = [];
  let ok = true;
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url, {redirect:'manual', signal:AbortSignal.timeout(10000)});
    statuses.push(r.status);
    if (r.status >= 300 && r.status < 400) {
      const location = r.headers.get('location');
      await r.body?.cancel();
      if (!location) return 'sin destino';
      const next = new URL(location,url);
      if (!hosts.includes(next.hostname) || next.port || next.username || next.password ||
          !['https:', 'http:'].includes(next.protocol)) return 'destino inesperado';
      if (next.protocol !== 'https:') ok = false;
      if (!location.includes('#')) next.hash = url.hash;
      url = next;
      continue;
    }
    const body = await r.text();
    const safe = !/\b(?:href|src|action)=["']http:\/\//i.test(body);
    const privatePage = deliveries.includes(path.split('/')[1]);
    ok &&= url.origin === site && url.search === '?pd_check=1' && url.hash === '#inicio' &&
      (expected === 404 || url.pathname === canonical) && r.status === expected && safe &&
      (!privatePage || (body.includes('noindex') && body.includes('noreferrer')));
    if (path==='/' && protocol==='https:' && hostname===host) {
      console.log('Cabeceras HTTPS', ['strict-transport-security','content-security-policy','referrer-policy','x-frame-options'].filter(k=>r.headers.has(k)));
    }
    return (ok ? 'OK ' : 'REVISAR ') + statuses.join('→');
  }
  return 'demasiadas redirecciones';
}
const tasks = [];
for (const route of routes) for (const hostname of hosts) for (const protocol of ['http:', 'https:']) {
  for (const path of (route && !route.startsWith('p0-') ? ['/'+route,'/'+route+'/'] : ['/'+route])) {
    tasks.push(async () => {
      const status = await check(hostname,path,protocol).catch(e=>e.cause?.code || e.name);
      const key = protocol+'//'+hostname+' '+status;
      summary.set(key,(summary.get(key)||0)+1);
      if (!status.startsWith('OK')) process.exitCode=1;
    });
  }
}
await Promise.all(Array.from({length:4},async()=>{while(tasks.length) await tasks.shift()();}));
console.log(Object.fromEntries(summary));
