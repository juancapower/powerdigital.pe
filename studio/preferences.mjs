const panel = `<aside id="pd-choices" aria-labelledby="pd-choice-title" hidden>
  <span>POWER DIGITAL &nbsp; / &nbsp; PRIVACIDAD</span>
  <h2 id="pd-choice-title">Tu marca también necesita claridad.</h2>
  <p>Con tu permiso, en Power Digital medimos visitas, clics y descargas para mejorar tu experiencia y saber qué anuncios funcionan. Puedes seguir navegando sin aceptar. <a href="/cookies/">Ver política de cookies</a></p>
  <div id="pd-options" hidden>
    <label><input type="checkbox" id="pd-analytics"><span><b>Analítica</b><br>Saber qué páginas, botones y guías te interesan.</span></label>
    <label><input type="checkbox" id="pd-ads"><span><b>Publicidad</b><br>Medir qué anuncios generan interés.</span></label>
    <p>Recordamos tu elección durante 90 días en este navegador. Puedes cambiarla en el pie de página.</p>
  </div>
  <div class="pd-actions">
    <button type="button" id="pd-yes">Aceptar todo</button>
    <button type="button" id="pd-no">Rechazar todo</button>
    <button type="button" id="pd-edit" aria-controls="pd-options" aria-expanded="false">Configurar</button>
    <button type="button" id="pd-save" hidden>Guardar elección</button>
  </div>
</aside><p id="pd-choice-status" role="status" hidden></p>`;

export function withPreferences(html) {
  if(!html.includes('<body id="inicio"')||!html.includes('<div class="legal-links">')) throw Error('Solo en páginas comerciales');
  return html.replace('<div class="legal-links">','<div class="legal-links"><button type="button" id="pd-open" aria-controls="pd-choices" hidden>Preferencias de cookies</button>')
    .replace('</head>','<link rel="stylesheet" href="/preferences.css"></head>')
    .replace('</body>',panel+'<script defer src="/preferences.js"></script></body>');
}
