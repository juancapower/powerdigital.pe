// Use a deployed HTTPS endpoint only. All Brevo credentials belong on the server.
export const contactEndpoint = process.env.PD_CONTACT_ENDPOINT || '';
if(contactEndpoint && !/^https:\/\/[a-z0-9.-]+\/consulta$/.test(contactEndpoint)) throw Error('PD_CONTACT_ENDPOINT no es válido');
export const site = 'https://powerdigital.pe';
export const whatsapp = 'https://wa.me/51920690260';
export const agenda = 'https://calendar.app.google/tU5gjpgEZKMTGP1h9';
export const mail = 'info@powerdigital.pe';
export const groups = [
  ['marca','Identidad de marca','IDENTIDAD','Quiero lanzar mi marca','Desde tu primer logo hasta un sistema visual para que tu equipo sepa cómo usarlo.','IDPOWER'],
  ['video','Video e IA','VIDEO AUDIO','Necesito contar una historia','Edición, voz y producción con IA para convertir una idea en una pieza que se entienda en segundos.','VMIX30'],
  ['web','Diseño web','WEB','Quiero recibir consultas','Una web, landing o catálogo que guíe a tus visitantes desde la primera pregunta hasta el contacto.','LAND'],
  ['contenido','Contenido y diseño','DISENO CONTENIDO','Busco publicar con constancia','Piezas, carruseles, presentaciones y planes mensuales con la misma voz y dirección visual.','PKCONT'],
  ['estrategia','Estrategia y pauta','CONSULTORIA PUBLICIDAD','Quiero atraer clientes','Priorizamos los canales y preparamos campañas para llegar a las personas que quieres atender.','GROW']
];
export const projects = [
  ['LEVITAS','Contenido para redes','El viaje empieza antes de subir.','¿Cómo se muestra la puntualidad en una imagen? Para esta empresa de transporte, pusimos el foco en la coordinación previa, la espera y el momento de recoger al pasajero.','Contenido bilingüe · Dirección de arte · Carruseles','contenido',65],
  ['Warmi Kapital','Identidad y web','Una ruta clara para hablar de finanzas.','Ordenamos los servicios de Warmi Kapital para que cada visitante pueda entender la propuesta y encontrar el camino hacia una primera conversación.','Identidad visual · Mensajes · Navegación web','web',68],
  ['Serna Estate','Producción audiovisual','La asesora, al centro de la historia.','En los videos de Karla Serna, cada pregunta inmobiliaria tiene una voz reconocible. La edición deja espacio a su explicación y usa imágenes de apoyo para aclarar los puntos clave.','Edición vertical · Subtítulos · Diseño en movimiento','video',53],
  ['JuanCa Power','Marca personal','La energía del escenario, en vertical.','Del escenario al teléfono. Seleccionamos gestos, reacciones y momentos de la conferencia para contar la experiencia de principio a fin en un reel.','Narrativa · Montaje · Producción para redes','video',28]
];
