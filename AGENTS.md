# Publicación de Power Digital

- Trabaja en una rama de revisión y abre un PR hacia `main`. La web se genera desde `studio/`. Mantén el selector interno de espacios fuera de `dist/`.
- Cuando JuanCa indique en el chat «lanza a producción» o dé una instrucción equivalente para powerdigital.pe, publica el PR de la versión indicada. Si hay varios candidatos y el contexto no identifica uno, aclara cuál. No publiques por el mero hecho de pasar las pruebas.
- Consulta en GitHub el estado del PR, su destino, sus cambios y el resultado de «Validar web del estudio» para el último commit. Resuelve fallos antes de fusionar. Pasa el borrador a listo y haz merge con el SHA comprobado como condición. Respeta las protecciones de la rama.
- El merge en `main` dispara «Deploy to GitHub Pages». Sigue los trabajos del commit de merge hasta comprobar el resultado de «Comprobar powerdigital.pe». Si falla, distingue entre despliegue fallido y sitio publicado con verificación pendiente. Informa del dominio y el resultado con enlaces al PR y a Actions.
- La publicación web no requiere cambiar permisos de Drive, activar automatizaciones de correo ni enviar mensajes de prueba.
