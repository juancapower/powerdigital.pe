# Power Digital

Web de [powerdigital.pe](https://powerdigital.pe), preparada para GitHub Pages en la raíz del dominio. Node 22 o superior genera HTML independiente para cada URL. El dibujo de la portada se calcula en el navegador con WebGL y tiene una alternativa en Canvas 2D.

## Prueba local

Desde PowerShell en la raíz del repositorio, con Node instalado, ejecuta `npm.cmd run dev` o `./Iniciar-Web.ps1` y abre [la vista local](http://127.0.0.1:4376/). Para salir usa Ctrl+C. También puedes ejecutar `node studio/build.mjs` y abrir `PowerDigital.html` con doble clic. El archivo único contiene el catálogo y la web comercial. Necesita internet para las fotos, las fuentes y el video. Las rutas de Drive se generan únicamente en `dist`.

- `npm test` comprueba catálogo, rutas, SEO y el flujo de correo con respuestas simuladas.
- `npm run build` genera `dist` y la vista autónoma. No requiere instalar dependencias para la nueva web.
- `npm run dev:legacy` mantiene disponible la implementación React anterior con sus dependencias. La nueva compilación no incluye esas pantallas.
- GitHub Actions prueba los flujos en Chrome a 320, 390, 768 y 1440 px y adjunta una vista descargable durante siete días.

## Contenido

La carpeta `studio` contiene los archivos de trabajo.

- `services.json` recoge el código, categoría, nombre y descripción de cada servicio. Es una adaptación de los campos comerciales del catálogo maestro de diciembre de 2026. Los cambios en la hoja no se sincronizan solos. Ajusta el conteo esperado en ambas pruebas al añadir productos.
- `config.mjs` organiza las cinco categorías, proyectos, agenda y datos de contacto. `media.json` guarda las rutas oficiales de Cloudinary. Los proyectos muestran aplicaciones ilustrativas de logos y material audiovisual real.
- `layout.mjs` y `build.mjs` generan la portada, catálogo, categorías, accesos, página de error, etiquetas sociales, datos estructurados y sitemap. `site.js` y `sculpture.js` activan interacciones sin librerías de ejecución.
- El catálogo guarda temporalmente los servicios seleccionados en la pestaña. WhatsApp y el enlace de correo incluyen el resumen. El botón de correo abre el borrador cuando el servicio transaccional está apagado.
- Los enlaces existentes de `deliveries.json` ya eran públicos en la versión anterior. No se anuncian en el menú ni en el sitemap. Cada ruta incluye `noindex`, redirección cancelable y un botón manual. **Drive controla quién tiene acceso.** No añadir carpetas sensibles al repositorio público. Para nuevas entregas restringe permisos en Drive y utiliza una ruta de servidor autenticada si necesitas ocultar identificadores.

## Activación de Brevo

La publicación en Pages funciona sin el servidor de correo. El Worker de referencia vive fuera de `dist` y solo acepta solicitudes desde el origen de producción. No se ha desplegado ni se ha enviado correo real.

1. En Brevo, valida un remitente de Power Digital y una plantilla de doble confirmación con el enlace de confirmación de Brevo. Comprueba que la cuenta corresponda a las listas de Power Digital, 11 para Marcas Personales y 12 para Negocios.
2. Despliega `studio/worker.mjs` con la configuración `studio/wrangler.jsonc` en Cloudflare Workers o adapta el controlador a tu plataforma. Configura `BREVO_API_KEY` únicamente como secreto del servidor, `BREVO_SENDER` como remitente validado y `BREVO_DOI_TEMPLATE` como ID numérico de la plantilla. Mantén el límite de solicitudes activado.
3. Define la variable de repositorio `PD_CONTACT_ENDPOINT` con la URL HTTPS desplegada que termina en `/consulta`. Vuelve a generar la web. El formulario activará el envío y la suscripción opcional.
4. Verifica el flujo con direcciones de prueba autorizadas. Las consultas van solo a info@powerdigital.pe. Si el visitante marca la casilla de novedades, Brevo le solicita confirmar su correo antes del alta. Un fallo de suscripción no repite la consulta. Para volver a los borradores elimina la variable de endpoint y recompila.

Referencias de la API de Brevo para [envío transaccional](https://developers.brevo.com/reference/send-transac-email) y [doble confirmación](https://developers.brevo.com/reference/create-doi-contact).

## Revisión y publicación

El flujo de producción existente publica desde `main`. Revisa la vista y los permisos de las carpetas antes de fusionar. Verifica el dominio principal, la redirección de www, HTTPS y el sitemap en Search Console al publicar. El despliegue, DNS y Search Console quedan fuera de la rama de revisión.

La dirección de arte toma como referencias de 21st.dev la [portada con video](https://21st.dev/community/sites?site=www.framer.com&section=02-section), el [selector de servicios](https://21st.dev/community/sites?site=www.krea.ai&section=05-section) y la [franja de marcas](https://21st.dev/community/sites?site=readymag.com&section=07-section). La composición, el código de la escultura y las animaciones son propios.
