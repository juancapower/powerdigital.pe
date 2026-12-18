// Solo se configura la URL y la clave pública del widget tras comprobar el servicio.
export const release={origin:'https://powerdigital-leads.juan-cabrera-1db.workers.dev',sitekey:'0x4AAAAAAG1IcDvgzAxbuHwx'};
export function integrate(html,settings=release){
  if (!settings || !html.includes('id="brief"'))return html;
  const {origin,sitekey}=settings;
  if(!/^https:\/\/powerdigital-leads\.[a-z0-9-]+\.workers\.dev$/.test(origin)||!/^[\w-]{16,75}$/.test(sitekey))throw Error('Configuración de recepción inválida');
  return html.replace(/action="https:\/\/a75923b4\.sibforms\.com\/[^"]+"/,
      'action="/#contacto" data-worker="'+origin+'" data-sitekey="'+sitekey+'"')
    .replace('<button class="btn primary" type="submit">Enviar consulta',
      '<div id="pd-check"></div><noscript>Para enviar el formulario, activa JavaScript. También puedes usar el correo, la agenda o WhatsApp.</noscript><button class="btn primary" type="submit" disabled>Enviar consulta')
    .replace('</body>','<script defer src="/leads.js"></script></body>');
}
