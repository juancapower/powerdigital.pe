import {attention} from '../studio/attention.mjs';
import {legalPage} from '../studio/legal.mjs';

// Solo cambiar junto con la verificación real del servicio, la serie y la recuperación.
export const bookRelease={origin:'https://powerdigital-libro.juan-cabrera-1db.workers.dev',sitekey:'0x4AAAAAAG1Ibap1kMfwfh-u'};

export function bookPage(brand, config=bookRelease){
  if(config===null)return legalPage(attention,brand);
  const {origin,sitekey}=config;
  if(typeof origin!=='string'||!/^https:\/\/powerdigital-libro\.[a-z0-9-]+\.workers\.dev$/.test(origin)||
     typeof sitekey!=='string'||!/^[A-Za-z0-9_-]{16,75}$/.test(sitekey))throw Error('Destino del Libro inválido');
  const doc={...attention,intro:'Cuéntanos qué ocurrió y qué solución esperas. Al registrar tu solicitud podrás descargar una copia con el número de hoja.',
    sections:[attention.sections[3],attention.sections[2],['Si necesitas otra vía de atención',attention.sections[0][1]]]};
  const content=`<div id="pd-book" data-book-worker="${origin}" data-sitekey="${sitekey}">
    <p>Usamos tus datos para atender tu caso. <a href="/privacidad/#reclamos">Consulta la política de privacidad</a>. Evita incluir claves, datos bancarios o información médica.</p>
    <button type="button" id="open-sheet" disabled>Abrir hoja de reclamación</button>
    <noscript><p>Para registrar una hoja en línea, activa JavaScript. También puedes enviar el formato por correo.</p></noscript>
    <form hidden method="post" autocomplete="off">
<fieldset>
  <legend>01 &nbsp; Tus datos</legend>
  <label class="wide">Nombres y apellidos<input name="name" maxlength="120" required></label>
  <label>Documento<select name="documentType"><option>DNI</option><option>CE</option><option>Pasaporte</option><option>Otro</option></select></label>
  <label>Número de documento<input name="documentNumber" pattern="[0-9]{8}" inputmode="numeric" maxlength="24" required></label>
  <label class="wide">Domicilio<input name="address" maxlength="300" required></label>
  <label>Correo electrónico<input type="email" name="email" maxlength="254" required></label>
  <label>Teléfono<input type="tel" name="phone" minlength="7" maxlength="25" required></label>
  <label class="wide"><input name="minor" type="checkbox"> Soy menor de edad</label>
  <label class="wide" hidden>Nombre del padre, madre o representante<input name="guardian" maxlength="200"></label>
</fieldset>
<fieldset>
  <legend>02 &nbsp; Tu compra</legend>
  <label>Tipo<select name="item"><option>Servicio</option><option>Producto</option></select></label>
  <label>Descripción<input name="service" maxlength="300" required></label>
  <label>Moneda<select name="currency"><option>PEN</option><option>USD</option></select></label>
  <label>Monto reclamado (si no corresponde, escribe 0)<input name="amount" inputmode="decimal" type="number" step="0.01" min="0" max="999999999.99" required></label>
</fieldset>
<fieldset>
  <legend>03 &nbsp; Tu solicitud</legend>
  <label class="wide">Tipo de solicitud<select name="kind"><option value="Reclamo">Reclamo por el producto o servicio</option><option value="Queja">Queja por la atención u otro motivo</option></select></label>
  <label class="wide">¿Qué ocurrió?<textarea rows="4" name="detail" maxlength="2500" required></textarea></label>
  <label class="wide">¿Qué solución solicitas?<textarea rows="4" name="request" maxlength="2500" required></textarea></label>
</fieldset>
      <label hidden>Deja este espacio vacío<input tabindex="-1" name="website" autocomplete="off"></label>
      <p>El plazo máximo de respuesta es de 15 días hábiles improrrogables. Registrar tu solicitud no inicia un procedimiento sancionador ni limita otras vías de solución.</p>
      <div id="book-verify"></div>
      <button type="submit" disabled>Registrar solicitud</button>
    </form>
    <p role="status" aria-live="polite" tabindex="-1"></p>
    <div id="sheet-copy" hidden>
      <h2>Tu constancia</h2>
      <pre></pre>
      <a download="hoja.txt">Descargar constancia</a>
      <button type="button">Imprimir</button>
    </div>
  </div>`;
  return legalPage(doc,brand).replace('</head>','<link rel="stylesheet" href="/libro.css"><script defer src="/libro.js"></script></head>')
    .replace('<div class="reader">','<div class="reader">'+content);
}
