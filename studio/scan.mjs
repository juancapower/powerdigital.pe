import {execFileSync} from 'node:child_process';
import {readdirSync,readFileSync} from 'node:fs';

const indicators = [
  /(?:xkeysib-[\w-]{30,}|gh[pors]_[a-zA-Z0-9]{32,}|github_pat_[a-zA-Z0-9_]{40,}|AKIA[A-Z0-9]{16}|AIza[\w-]{34,}|sk-(?:proj-)?[\w-]{40,})/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /(?:api[_-]?key|api[_-]?secret|client[_-]?secret|secret[_-]?key|password|token|BREVO_API_KEY|TURNSTILE_SECRET)['"]?\s*[:=]\s*['"][a-z0-9/_+=.-]{16,}['"]/i,
  /https?:\/\/[\w.-]+:[^/\s]{8,}@/
];
const tracked = execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const dist = readdirSync('dist',{recursive:true,withFileTypes:true}).filter(x=>x.isFile())
  .map(x=>x.parentPath+'/'+x.name);
let hits=0;
for (const file of [...tracked, ...dist, 'PowerDigital.html']) {
  if (/(^|\/)(?:\.env(?!\.example$)|\.dev\.vars|.*\.(?:key|pem|p12|db|sqlite|har)$)/.test(file)) { hits++; continue; }
  const bytes = readFileSync(file);
  if (!bytes.includes(0) && indicators.some(pattern=>pattern.test(bytes.toString()))) hits++;
}
console.log('Escaneo de archivos versionados y compilados. Coincidencias:',hits);
if (hits) throw Error('Revisar en privado antes de continuar. No publicar valores en los logs.');
