import {company,ruc,address} from './legal.mjs';
import {mail} from './config.mjs';

// Descarga estática. Ningún dato del visitante pasa por la URL ni se guarda en el navegador.
export const sheet = `POWER DIGITAL · SOLICITUD DE ATENCIÓN AL CONSUMIDOR
${company}
RUC ${ruc}
${address}
Establecimiento virtual powerdigital.pe

Fecha de la solicitud _________________________
N.º de hoja y fecha de recepción (para el proveedor) ____________________

1. IDENTIFICACIÓN DEL CONSUMIDOR
Nombres y apellidos _________________________________________________
Domicilio __________________________________________________________
Tipo y número de documento __________________________________________
Teléfono _____________________ Correo _______________________________
Nombre del padre, madre o representante si eres menor de edad
____________________________________________________________________

2. PRODUCTO O SERVICIO
[ ] Producto     [ ] Servicio
Descripción _________________________________________________________
Monto reclamado y moneda ____________________________________________

3. DETALLE Y PEDIDO
[ ] Reclamo por el producto o servicio
[ ] Queja por la atención u otro aspecto ajeno al producto o servicio
¿Qué ocurrió?
____________________________________________________________________
¿Qué solución solicitas?
____________________________________________________________________

4. OBSERVACIONES Y ACCIONES DEL PROVEEDOR
Fecha de comunicación de respuesta ___________________________________
____________________________________________________________________

Envía la solicitud a ${mail}. Guarda el mensaje y pide la constancia.
Descargar o completar este archivo no registra una hoja automáticamente.
El plazo de respuesta es de hasta 15 días hábiles improrrogables.
Se mantienen las demás vías de solución. La presentación de esta hoja no
inicia por sí misma un procedimiento administrativo sancionador.
Consulta el tratamiento de tus datos en https://powerdigital.pe/privacidad/
`;

export const attention = {
  title:'Libro de Reclamaciones',
  intro:'Si tienes un reclamo o una queja, escribe a nuestro equipo de atención. El registro automático de hojas aún no está disponible.',
  sections:[
    ['Cómo solicitar atención',`<a href="/solicitud-de-atencion.txt" download>Descarga el formato en texto</a>, complétalo en tu dispositivo y envíalo como adjunto a <a href="mailto:${mail}?subject=Solicitud%20de%20atenci%C3%B3n">${mail}</a>. También puedes escribirnos directamente. Guarda tu mensaje y solicita la constancia de recepción. La descarga por sí sola no registra un reclamo.`],
    ['Qué incluir','Indica el servicio o producto, qué ocurrió, el monto si corresponde y la solución que solicitas. Incluye un medio de contacto. Evita adjuntar documentos de identidad, datos bancarios o información sensible.'],
    ['Reclamo o queja','Un reclamo expresa disconformidad con un producto o servicio. Una queja se refiere a la atención recibida u otro aspecto ajeno al producto o servicio. El plazo máximo de respuesta es de 15 días hábiles improrrogables. Puedes acudir a otras vías de solución.'],
    ['Quién te atiende',`Power Digital es una marca de ${company} RUC ${ruc}. ${address}. Usamos tus datos para atender tu solicitud y conservar la evidencia que corresponda. Consulta la <a href="/privacidad/#reclamos">política de privacidad</a>.`]
  ]
};
