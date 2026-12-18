# Libro de Reclamaciones de Power Digital

GitHub Pages publica el canal de atención y el formato de contingencia. El despliegue de Pages no crea el Worker, una base de datos ni un registro oficial de hojas. El simulador local usa datos ficticios y nunca se debe publicar.

## Puesta en servicio

1. Verificar establecimiento, serie exclusiva PD-WEB y último folio con el responsable. Si hay registros previos, preservar su numeración antes de admitir nuevas entradas. Acordar custodia, respaldo y atención de incidentes.
2. Usar una D1 exclusiva para el Libro con el enlace `BOOK_DB`. Aplicar `schema.sql` en una base nueva. Si se parte de la versión anterior sin `kind`, respaldar y validar la restauración, agregar a `follow_up` la columna `kind TEXT NOT NULL DEFAULT 'review' CHECK(kind IN ('review','response'))` y luego aplicar el esquema. Conservar los registros. Comprobar el disparador `record_progress`.
3. Configurar `BOOK_ENCRYPTION` y `BOOK_HMAC` como secretos independientes de 32 bytes aleatorios, codificados en hexadecimal. Resguardar copias de recuperación por separado. Sustituir claves sin migrar los expedientes impide leer o cotejar los datos.
4. Asociar el limitador aislado y Turnstile para powerdigital.pe con acción `pd_book`. Configurar `TURNSTILE_SECRET` y la credencial transaccional `BREVO_API_KEY` en el gestor de secretos. Desactivar trazas de cuerpos y cabeceras. Confirmar remitente, cuotas y entrega. Sin CRM, marketing o analítica.
5. Verificar con datos sintéticos el registro, la reimpresión y la restauración. Configurar el origen público dedicado y restringir CSP al servicio y al widget. La única operación pública es `POST /v1/complaints`. En reintentos, conservar los datos y el mismo UUID de solicitud, renovando el token de Turnstile.
6. Activar `APPROVED_SERIES=PD-WEB`, `BOOK_ENABLED=on` y `MAIL_ENABLED=on` solo tras verificar las condiciones anteriores. La interfaz debe ofrecer constancia descargable e imprimible aun cuando falle el correo. Conservar el canal de contingencia. Comprobar ambos destinatarios por separado.

## Operación restringida

En un entorno autenticado y reservado al responsable, `book().pending(cursor)` lista hasta 100 casos por página sin el texto de la hoja. Usar el último cursor para continuar. Incluye toda hoja sin respuesta y los casos con alguna notificación sin aceptación. Usar `recover(request_id)` para recuperar la copia y `history(request_id)` para revisar las acciones. No exponer estos métodos en una ruta pública ni registrar su resultado en logs.

Revisar a diario las hojas e identificar los vencimientos según el calendario hábil aplicable. Registrar acciones con `addFollowUp(id, nota)`. Cuando se haya respondido por un medio comprobable, registrar la referencia con `addFollowUp(id, evidencia, 'response')`. Esta anotación no envía un mensaje. La evidencia y el cambio de estado se guardan juntos.

`accepted` indica aceptación por el proveedor. Comprobar entrega en el proveedor. Conciliar `sending` y `unknown` antes de repetir un envío y resolver los estados `pending` o `failed` por el canal validado. Documentar la gestión en el expediente. Mantener las hojas según el plazo aplicable, con custodia independiente de la limpieza comercial.

## Contingencia

Si falla la recepción, conservar el acceso al formato y al correo de atención. Desactivar la entrada con `BOOK_ENABLED=off`. Si solo falla el correo, `MAIL_ENABLED=off` permite mantener el registro y conservar los avisos pendientes. Nunca reiniciar la serie ni borrar expedientes al revertir. Restablecer tras validar copia, continuidad y conciliación de los folios.
