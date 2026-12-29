import {mail} from './config.mjs';

export const company = 'JC ESTRATEGIA Y DISEÑO INTEGRAL E.I.R.L.';
export const ruc = '20615315525';
export const address = 'Calle Marcabalito, Mz. I, lote 24, Urb. Santa Teresa de Ávila, Trujillo, La Libertad, Perú';
export const version = 'PD-2026-12-18.1';
const contact = `<a href="mailto:${mail}">${mail}</a>`;
export const privacySummary = `<h2>Tu consulta</h2>
<p>Power Digital es la marca de ${company} Usamos tu nombre, correo y mensaje para responderte y dar seguimiento a lo que pediste. Tu autorización se limita a esa consulta.</p>
<p>Para ejercer tus derechos o retirar tu autorización, escribe a ${contact}.</p>
<p><a href="/privacidad/">Ver la política completa</a></p>`;

export const pages = {
  privacidad: {
    title:'Política de privacidad',
    intro:'Tú decides qué compartir. Aquí puedes ver quién recibe tus datos, para qué los usa y cómo pedir cambios.',
    sections:[
      ['Responsable',`Power Digital es la marca de ${company} RUC ${ruc}. Nos encuentras en ${address}. Nuestro canal de atención es ${contact}.`],
      ['Consultas y citas',`Al marcar la casilla autorizas el uso de tu nombre, correo y mensaje para responder y dar seguimiento a tu solicitud. Los tres campos son necesarios para enviar el formulario. Evita incluir información sensible. Puedes navegar sin completarlo o escribirnos directamente.`],
      ['Dónde se registran',`El banco «Usuarios de la página web» tiene el código PJ-2026-7093. Incluye la atención de consultas y la coordinación de citas. Si agendas una reunión, Google Calendar solicita los datos de contacto necesarios para reservar el horario y enviarte la invitación. Ninguna de estas acciones te suscribe a publicidad.`],
      ['Proveedores y transferencias',`Cloudflare, Inc. (Estados Unidos) verifica el uso del formulario mediante Turnstile y procesa la solicitud. Brevo SAS (Francia) envía los correos de atención. Google LLC (Estados Unidos) proporciona servicios de correo, calendario y acceso a entregas. El tratamiento puede incluir transferencias internacionales. Al entrar a una carpeta, Google comprueba los permisos de tu cuenta.`],
      ['Al navegar',`GitHub Pages aloja el sitio. Cloudinary sirve imágenes y video, y Google proporciona las fuentes y el calendario de la agenda. Al cargar estos recursos, los proveedores pueden recibir tu dirección IP, datos del navegador y la hora de la solicitud. El procesamiento puede producirse fuera de Perú. Conoce <a href="/cookies/">cómo funcionan estos servicios</a>.`],
      ['Guías gratuitas','Puedes descargar los PDF sin dar tu correo. Si solicitas una copia por correo, Cloudflare verifica tu solicitud y Brevo te envía el enlace. Usamos tu correo para esa entrega y aplicamos límites de envío. No te suscribimos a publicidad. Guardamos solo referencias técnicas en la base de solicitudes durante siete días.','recursos'],
      ['Medición opcional',`Si das tu consentimiento, Metricool (España) y Google Analytics 4 (Estados Unidos) reciben datos de navegación para elaborar estadísticas y Meta (Estados Unidos) recibe visitas y descargas para medir publicidad, según las categorías que elijas. Esto puede implicar transferencias internacionales. Puedes retirar cada permiso desde <a href="/#preferencias">Preferencias de cookies</a>. Consulta los <a href="/cookies/">datos compartidos y controles</a>. Tu decisión es independiente del envío de consultas y de la reserva de citas.`],
      ['Reclamos y quejas',`Usamos tus datos de identificación y contacto y la información del caso para atenderlo y documentar la respuesta. Las hojas de reclamación se conservan durante dos años desde su registro, sin perjuicio de las obligaciones aplicables a una controversia. La atención es independiente de cualquier uso comercial. Para estas solicitudes, escribe a ${contact}.`,'reclamos'],
      ['Conservación',`Para evitar duplicados y comprobar la recepción, la referencia técnica caduca a los siete días. La limpieza automática se ejecuta cada cinco minutos. Esta base técnica no almacena tu nombre, correo ni mensaje. El plazo de siete días no se aplica a los correos de atención. Al terminar, corresponde eliminar o anonimizar los datos que ya no sean necesarios. Si existe un deber legal de conservarlos o una controversia, el acceso debe limitarse a ese fin durante el plazo aplicable.`],
      ['Tus derechos y cómo ejercerlos',`Puedes pedir información, acceso, rectificación, cancelación u oposición (ARCO) y retirar tu consentimiento sin costo. Escribe a ${contact} o presenta tu solicitud en nuestro domicilio. Indica tu nombre, qué pides, a qué solicitud te refieres y dónde responderte. Te indicaremos cómo acreditar tu identidad o representación de forma segura. Evita enviar contraseñas o documentos sensibles por correo abierto.`,'arco'],
      ['Plazos de respuesta',`Los plazos ordinarios se cuentan desde el día siguiente a la presentación. Son 8 días hábiles para información, 20 para acceso y 10 para rectificación, cancelación u oposición. Si corresponde subsanar, aportar información adicional o ampliar un plazo, te lo comunicaremos. Puedes acudir a la <a href="https://www.gob.pe/9251" rel="noreferrer">Autoridad Nacional de Protección de Datos Personales</a> si tu solicitud queda sin atender o es denegada.`]
    ]
  },
  cookies: {
    title:'Política de cookies',
    intro:'Puedes recorrer la web y conocer nuestros servicios sin aceptar publicidad.',
    sections:[
      ['Tú decides','<a href="/#preferencias">Abrir preferencias de cookies</a>. Ambas opciones empiezan desactivadas. Puedes aceptar, rechazar o cambiar cada una en el pie de la portada, Servicios, Consultoría TI y Recursos. Guardamos la elección y su fecha en el almacenamiento local del navegador durante 90 días. Si lo borras, volveremos a preguntarte. Si el navegador bloquea el almacenamiento, la medición permanece apagada.'],
      ['Analítica con Metricool','Si lo permites, enviamos a <a href="https://metricool.com/es/politica-privacidad/" rel="noreferrer">Metricool</a> la página comercial visitada y las dimensiones de la ventana para medir el tráfico y conocer qué servicios generan interés.'],
      ['Analítica con Google Analytics 4','Con tu permiso, <a href="https://policies.google.com/privacy?hl=es" rel="noreferrer">Google</a> recibe la ruta pública, visitas, consultas de planes, inicio y fin del diagnóstico, clics hacia WhatsApp o la agenda y descargas de guías. Estos clics indican interés. No confirman reservas ni mensajes enviados. No compartimos tus respuestas, el contenido de formularios ni datos de contacto. Las cookies propias pd_ga y pd_ga_* distinguen navegadores y sesiones durante un máximo de 90 días. Las eliminamos al retirar el permiso. La etiqueta se carga en una página interna sin formularios y sin personalización de anuncios. Google puede procesar estos datos en Estados Unidos.'],
      ['Publicidad con Meta','Si lo permites, enviamos al píxel de <a href="https://www.facebook.com/privacy/policy/" rel="noreferrer">Meta</a> la visita (PageView) y, si descargas una guía, su identificador público (DescargaRecurso) para evaluar anuncios. Meta puede relacionar esta señal con tu cuenta si tu navegador comparte sus cookies.'],
      ['Qué reciben los proveedores','Las solicitudes incluyen tu dirección IP y datos técnicos del navegador. Pueden procesarse fuera del Perú. Medimos visitas a la portada, Servicios, Consultoría TI y Recursos. Si descargas una guía desde Recursos, Metricool puede recibir la ruta pública del PDF y Meta el nombre de la guía. Contamos una descarga por guía y carga de página. Omitimos parámetros, página de origen, contenido de formularios y datos de citas, reclamos y entregas. Los proveedores pueden leer o establecer sus propias cookies según tu navegador y aplicar sus propios plazos de conservación. Los 90 días se refieren a tu elección. Retirar el permiso detiene las próximas mediciones. Para borrar cookies existentes, usa los ajustes del navegador.'],
      ['Contenido externo',`Al abrir la agenda se carga Google Calendar. Según tu cuenta y navegador, Google puede leer o guardar cookies para mostrar horarios e identificar tu sesión. Las fuentes, imágenes y videos requieren conexiones con sus proveedores. Revisa la <a href="/privacidad/">política de privacidad</a> para saber qué datos reciben.`],
      ['Enlaces y formularios','En las páginas de consulta, Turnstile de Cloudflare analiza señales técnicas del dispositivo y la conexión para prevenir envíos automatizados. Brevo gestiona los correos de atención. Si abres WhatsApp, Instagram, TikTok o Drive, visitas otro servicio con sus propias condiciones.'],
      ['Cómo elegir',`Puedes bloquear cookies de terceros o borrar cookies desde los ajustes del navegador. Si no ves los horarios, usa el enlace directo de la <a href="/agenda/">agenda</a> o escríbenos a ${contact}.`]
    ]
  },
  'aviso-legal': {
    title:'Aviso legal',
    intro:'Estos son los datos de la empresa que opera powerdigital.pe.',
    sections:[
      ['Identificación',`Power Digital es una marca de ${company} RUC ${ruc}, Perú. Consulta nuestro <a href="/privacidad/">domicilio y canales de atención</a>.`],
      ['Contacto',`Escríbenos a ${contact} o al <a href="https://wa.me/51920690260" rel="noreferrer">+51 920 690 260</a>. Para ejercer tus derechos sobre datos personales, revisa la <a href="/privacidad/#arco">guía de solicitudes ARCO</a>.`],
      ['Contenidos y marcas','Las marcas, imágenes y piezas del portafolio pertenecen a sus respectivos titulares. Su presentación en la web no concede una licencia de reproducción o explotación.']
    ]
  },
  terminos: {
    title:'Términos y condiciones',
    intro:'Conoce cómo trabajamos desde la primera conversación hasta la entrega.',
    sections:[
      ['Consultas y reservas','Explorar servicios, enviar una idea o reservar una conversación no genera una compra ni una obligación de pago. La recomendación del catálogo es orientativa.'],
      ['Propuesta y alcance','Antes de contratar, revisa los entregables, los plazos, el precio, los impuestos, las revisiones y las condiciones de uso de las piezas en la propuesta que acuerdes con el estudio.'],
      ['Acceso a entregas','Para entrar a tu carpeta, usa la cuenta de Google autorizada. Si cambiaste de correo, solicita que verifiquemos el acceso. Evita compartir enlaces de proyecto con terceros.'],
      ['Atención al cliente',`Si tienes una consulta sobre una entrega, escribe a ${contact}. Se mantienen tus derechos como consumidor y las vías de atención previstas por la normativa peruana.`]
    ]
  }
};
export const legalLinks = Object.entries(pages).map(([key, doc]) =>
  `<a href="/${key}/">${({privacidad:'Privacidad',cookies:'Cookies',terminos:'Términos'})[key] || doc.title}</a>`
).join('') + '<a href="/libro-de-reclamaciones/">Libro de Reclamaciones</a>';

export function legalPage(doc, brand) {
  const sections = doc.sections.map(([title, text, id], index) =>
    `<section id="${id || 'tema-'+index}"><h2>${title}</h2><p>${text}</p></section>`
  ).join('');
  return `<link rel="stylesheet" href="/studio.css"><link rel="stylesheet" href="/legal.css">
<script defer src="/brand.js"></script></head><body class="legal">
<div class="wrap bar">${brand.replace('#inicio','/')}<a href="/">Volver al inicio</a></div>
<main class="wrap">
  <div class="lead"><span>Power Digital &nbsp; / &nbsp; 18 dic 2026</span><h1>${doc.title}</h1><p>${doc.intro}</p></div>
  <div class="reader">${sections}<small>Versión ${version}${doc===pages.privacidad||doc===pages.cookies?' · Medición v3 · 29/12/2026':''}</small></div>
</main><footer><div class="wrap"><div class="legal-links">${legalLinks}</div></div></footer>
</body></html>`;
}
