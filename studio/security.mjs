import {createHash} from 'node:crypto';
import {brevoForm, calendar} from './config.mjs';

// Aplicar a las páginas servidas. La copia HTML local es independiente.
export function protect(html) {
  if (/\son[a-z]+\s*=|javascript:/i.test(html)) throw Error('Manejador en línea inesperado');
  const bridge=html.includes('<script defer src="/medicion/ga.js"></script>')&&!html.includes('<form')&&!html.includes('id="inicio"');
  const endpoint = html.match(/data-worker="(https:\/\/powerdigital-leads\.[a-z0-9-]+\.workers\.dev)"/)?.[1];
  const book = html.match(/data-book-worker="(https:\/\/powerdigital-libro\.[a-z0-9-]+\.workers\.dev)"/)?.[1];
  if(book&&endpoint)throw Error('El Libro y las consultas requieren páginas separadas');
  const service=book||endpoint;
  const commercial=html.includes('<body id="inicio"') && html.includes('id="pd-choices"') && !book;
  const pixels=commercial?' https://tracker.metricool.com/c3po.jpg https://www.facebook.com/tr https://www.facebook.com/tr/':'';
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
  const sources = new Set();
  for (const [, attrs, code] of scripts) {
    if (attrs.includes('src=')) {
      if (bridge&&attrs.trim()==='defer src="/medicion/ga.js"'){
        sources.add('https://powerdigital.pe/medicion/ga.js');
        sources.add('https://www.googletagmanager.com/gtag/js');
        continue;
      }
      if (commercial&&['defer src="/preferences.js"','defer src="/resources.js"'].includes(attrs.trim())){sources.add("'self'");continue;}
      if (book&&attrs.trim()==='defer src="/libro.js"'){sources.add("'self'");continue;}
      if (!/src="\/(?:site|growth|sculpture|brand|leads)\.js"/.test(attrs)) throw Error('Script externo inesperado');
      sources.add("'self'");
    } else {
      if (!attrs.includes('application/ld+json') && !code.startsWith('const timer=setTimeout(')) {
        throw Error('Script en línea sin revisar');
      }
      const hash = createHash('sha256').update(code.replace(/\r\n?/g, '\n')).digest('base64');
      sources.add("'sha256-" + hash + "'");
    }
  }
  if(service)sources.add('https://challenges.cloudflare.com');
  const noReferrer = html.includes('name="referrer"');
  const frames=[service?'https://challenges.cloudflare.com':html.includes('<iframe')?new URL(calendar).origin:'',
    commercial?'https://powerdigital.pe/medicion/':''].filter(Boolean);
  const analytics='https://www.google-analytics.com https://region1.google-analytics.com https://analytics.google.com';
  const policy = [
    "default-src 'none'", "base-uri 'none'", "object-src 'none'",
    'script-src ' + ([...sources].join(' ') || "'none'"), "script-src-attr 'none'",
    "style-src 'self' https://fonts.googleapis.com",
    "style-src-attr " + (html.includes(' style=') ? "'unsafe-inline'" : "'none'"),
    "font-src https://fonts.gstatic.com", "img-src 'self' data: https://res.cloudinary.com"+pixels+(bridge?' '+analytics:''),
    "media-src 'self' https://res.cloudinary.com",
    'frame-src ' + (frames.join(' ')||"'none'"),
    'connect-src ' + (bridge?analytics:service ? service+' https://challenges.cloudflare.com' : "'none'") + (endpoint&&html.includes('src="/resources.js"')?" 'self'":''),
    'form-action ' + (!service && html.includes('id="brief"') ? new URL(brevoForm).origin : "'none'"),
    'upgrade-insecure-requests'
  ].join('; ');
  // Meta debe ir antes de cualquier recurso. HSTS y frame-ancestors exigen una cabecera HTTP.
  if (!html.includes('<head>')) throw Error('Página sin cabecera');
  return html.replace(/<head>(\s*<meta charset="utf-8">)?/, head => head +
    '<meta http-equiv="Content-Security-Policy" content="' + policy + '">' +
    (noReferrer ? '' : '<meta name="referrer" content="strict-origin-when-cross-origin">'));
}
