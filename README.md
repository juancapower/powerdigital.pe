# Power Digital

Web de [powerdigital.pe](https://powerdigital.pe), preparada para GitHub Pages en la raíz del dominio. Node 22 o superior genera HTML independiente para cada URL. El dibujo de la portada se calcula en el navegador con WebGL y tiene una alternativa en Canvas 2D.

## Prueba local

Desde PowerShell en la raíz del repositorio, con Node instalado, ejecuta `npm.cmd run dev` o `./Iniciar-Web.ps1` y abre [la vista local](http://127.0.0.1:4376/). Para salir usa Ctrl+C. También puedes ejecutar `node studio/build.mjs` y abrir `PowerDigital.html` con doble clic. El archivo único contiene la portada, las marcas, los objetivos y el formulario real de Brevo. Necesita internet para las fotos, las fuentes y el video. Las rutas de Drive se generan únicamente en `dist`.

- `npm test` comprueba las recomendaciones por objetivo, los campos de Brevo, los logos, las URL y el SEO. Las pruebas del controlador alternativo de correo utilizan respuestas simuladas.
- `npm run build` genera `dist` y la vista autónoma. No requiere instalar dependencias para la nueva web.
- `npm run dev:legacy` mantiene disponible la implementación React anterior con sus dependencias. La nueva compilación no incluye esas pantallas.
- GitHub Actions prueba los flujos en Chrome a 320, 390, 768 y 1440 px y adjunta una vista descargable durante siete días.

## Contenido

La carpeta `studio` contiene los archivos de trabajo.

- `config.mjs` organiza las cinco metas y recomendaciones, la agenda de Google, los datos de contacto, la URL pública de Brevo y las 30 marcas. `media.json` guarda las rutas de Cloudinary y `social.json` los iconos de redes.
- `layout.mjs` y `build.mjs` generan la portada, el selector de objetivos, las cinco páginas por tema, los accesos a Drive, el error 404, las etiquetas sociales, los datos estructurados y el sitemap. `site.js` y `sculpture.js` activan interacciones sin librerías de ejecución.
- El visitante elige una meta y recibe una sugerencia con un enlace para reservar 45 minutos con JuanCa Power. WhatsApp y la consulta admiten texto editable. Las rutas antiguas de catálogo y brochure conducen al selector. `services.json` queda como referencia y se excluye de los HTML y del contenido publicado en Pages.
- Los enlaces existentes de `deliveries.json` ya eran públicos en la versión anterior. No se anuncian en el menú ni en el sitemap. Cada ruta muestra una bienvenida de marca. Solo el botón «Ir a mi espacio» abre Google Drive. **Drive controla quién tiene acceso.** No añadir carpetas sensibles al repositorio público. Para nuevas entregas restringe permisos en Drive y utiliza una ruta de servidor autenticada si necesitas ocultar identificadores.

## Espacios de clientes

Usa `node studio/review-spaces.mjs` para generar `Espacios-Power-Digital.html`. Esta vista de revisión interna permite alternar entre marcas y probar el formato móvil. Contiene los destinos de todas las cuentas. Guárdala fuera de Pages y comparte con cada cliente únicamente su URL individual.

- `studio/deliveries.json` asigna cada ruta al ID de su carpeta. Las dos variantes de Anatolia generan la misma página y apuntan a la misma carpeta.
- `studio/identities.json` define el saludo, la marca, el logo, cuatro colores (tinta, papel, acento y luz), fuentes y motivo de fondo. Los identificadores numéricos usan Cloudinary. Los nombres de archivo usan `studio/marks`. Registra los PNG nuevos en la copia de recursos de `build.mjs`. Un logo nulo presenta el nombre de la marca.
- `space.mjs` genera HTML y líneas SVG estáticas. `space.css` adapta cada portada al tamaño de pantalla y respeta la preferencia de movimiento reducido. La página comercial y el sitemap omiten las rutas de entregas. Los accesos no llevan scripts, píxeles, analítica, datos estructurados ni redirección. Incluyen `noindex` y `no-referrer`. Mantenerlas accesibles al rastreador para que pueda leer la directiva.
- Los controles de Chrome prueban las 14 URL con scripts deshabilitados. Solo comprueban el destino de los enlaces, sin abrir Drive ni enviar mensajes. Si agregas un espacio, actualiza los recuentos en las pruebas y verifica que el ID sea el de entregas.

## Consultas en Brevo

El formulario funciona con el HTML simple de Brevo. Envía un POST directamente a la acción pública que Brevo genera para «Power Digital · Consultas web». No hay claves ni servidores intermedios. El correo de contacto de la izquierda es un enlace independiente.

- Los campos son `PD_NOMBRE`, `EMAIL`, `PD_CONSULTA` (hasta 500 caracteres) y `PD_RESPUESTA` (autorización de respuesta). Se conservan el campo antispam, el idioma y el tipo de envío del HTML original. No se asigna el consentimiento de publicidad.
- La lista de consultas es independiente de las listas de marketing. Para cambiar el destino, comprobar la acción HTML y los nombres de los campos en el editor del formulario de Brevo. El navegador recibe la respuesta de Brevo directamente. La web no simula un envío exitoso.
- El aviso «Power Digital · Aviso de consulta web» se administra en Brevo. El disparador es la entrega de este formulario y el destinatario interno es info@powerdigital.pe. El borrador permite nuevas entradas del mismo contacto al finalizar. No se activa al publicar la web.
- Antes del lanzamiento, revisar los registros de autenticación en el proveedor DNS, verificar el estado del dominio en Brevo y revisar el aviso antes de activarlo. Para la prueba real hará falta una consulta autorizada. Las pruebas de Chrome interceptan el envío antes de salir del navegador y comprueban los campos sin crear contactos.
- El controlador experimental `worker.mjs` y su configuración se conservan fuera del sitio estático como referencia de integración alternativa y no intervienen en este flujo.

## Revisión y publicación

Al pedir «lanza a producción» en el chat, el agente comprueba el PR y fusiona la revisión validada en `main`. GitHub Actions ejecuta las pruebas de Node y Chrome, construye y publica `dist` en Pages y contrasta los archivos publicados por HTTPS con la compilación. La verificación también puede ejecutarse con `node studio/verify-production.mjs` tras compilar desde el mismo commit. Si la comprobación final falla, el despliegue puede estar activo. Revisa el trabajo de verificación antes de repetirlo. Revisa la vista y los permisos de las carpetas antes de fusionar. Verifica el dominio principal, la redirección de www, HTTPS y el sitemap en Search Console al publicar. El despliegue, DNS y Search Console quedan fuera de la rama de revisión.

La dirección de arte toma como referencias de 21st.dev la [portada con video](https://21st.dev/community/sites?site=www.framer.com&section=02-section), el [selector de servicios](https://21st.dev/community/sites?site=www.krea.ai&section=05-section) y la [franja de marcas](https://21st.dev/community/sites?site=readymag.com&section=07-section). La composición, el código de la escultura y las animaciones son propios.


El [carrusel continuo](https://21st.dev/@ddoemonn/components/logo-marquee) inspira una implementación propia con dos filas, pausa, flechas, arrastre y movimiento reducido. Las tarjetas de objetivo usan cinco imágenes generadas en Higgsfield y alojadas en Cloudinary. El sonido del botón flotante se sintetiza al hacer clic con Web Audio. Los estilos de estas secciones se integran desde `interactions.css`. Los iconos de [Instagram](https://svgl.app/library/instagram-icon.svg), [TikTok](https://svgl.app/library/tiktok-icon-light.svg) y [WhatsApp](https://svgl.app/library/whatsapp-icon.svg) proceden de SVGL vía 21st.dev y se adaptan al fondo del sitio.

## Recorrido comercial

La portada presenta Growth y Consultoría TI. La página `/servicios/` permite entrar por `#diagnostico`, `#packs`, `#planes`, `#comparar` o `#soluciones`. El catálogo en `/servicios/catalogo/` reúne los servicios individuales y adicionales (`#puntuales`) y los proyectos (`#soluciones`). El enlace anterior `#extras` abre la selección y `#automation` abre la categoría de CRM. El antiguo enlace `/servicios/#flex` lleva a Flex Pro. Las consultas del catálogo y TI viajan por el canal aprobado de Servicios.

Edita únicamente información pública en `studio/offer.json` (packs y planes) y `studio/services.json` (servicios por categoría). El módulo `studio/offer.mjs` combina los datos para las fichas, las recomendaciones y el comparador. Conserva los identificadores de los productos al cambiar el orden o el texto. Las preguntas de `studio/diagnosis.mjs` apuntan a otras preguntas o a esos identificadores. Las pruebas recorren todas las rutas al ejecutar `npm test`. Los fotogramas de proyectos se extraen por tiempo del reel del estudio. Revisa los encuadres si cambia la edición.

El diagnóstico se calcula en memoria. Solo una acción explícita añade texto editable a la consulta. El visitante conserva el control del consentimiento y del envío. Los eventos `power:journey` viven en el documento y describen acciones, planes o familias. No se envían a terceros. El inicio de una consulta o una reserva no acredita una conversión.

### Siguiente etapa para aliados

Reservar `/partners/` para agencias, consultores y profesionales independientes. «Tu marca al frente. Nuestro equipo detrás». Presentar capacidades complementarias, coordinación, confidencialidad y una invitación a conversar. Mantener esta propuesta separada de la oferta directa hasta tener casos y autorización de publicación.
