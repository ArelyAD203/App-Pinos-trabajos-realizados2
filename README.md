<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/b46f1a75-29df-4ee3-b6a9-359e4832c294

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`


## Actualización de registros

En Utilidades: A prepara la importación de Excel, B exporta todos los registros y C vacía la base tras confirmar. El archivo se valida completo antes de reemplazar datos. Se admiten columnas Mes, Año (o Ano), Persona, Trabajo Realizado y Categoría (opcional). No es necesario limpiar antes de importar.

El reemplazo reutiliza documentos y se confirma en un único batch junto con la fecha de actualización. Por seguridad se rechazan reemplazos que requieran más de 499 documentos de registros; se conserva la base original. Los totales y gráficas siempre consideran todos los resultados filtrados, no solo la página visible.

Las categorías se guardan en `workEntries.categoria`. La fecha se guarda en `appMetadata/workEntries.updatedAt` usando la hora del servidor. Las reglas de Firestore deben permitir las operaciones previstas sobre ambas rutas; las reglas desplegadas no se modifican al publicar el frontend. No se crean cuentas ni se incorpora autenticación.

Para una revisión aislada, compilar con `VITE_REVIEW_MODE=true`. Ese modo completa categorías faltantes de registros coincidentes usando el Excel de revisión, mantiene las modificaciones de datos solo en memoria y no escribe en Firebase. No usar esta variable en producción: los registros reales se categorizan al importar el Excel aprobado.

Verificación: `npx tsc --noEmit`, `node --test tests/filter-entries.test.cjs` y `npm run build`.

## Rediseño visual (rama redesign-ui-v2)

- La página conserva la consulta centralizada, los filtros múltiples, la tabla, categorías, totales, formularios y acciones existentes. El menú lateral permite saltar a las secciones y las gráficas usan los mismos datos filtrados.
- Al entrar o recargar se inicia arriba, sin filtros ni búsqueda, en la primera página de 25 registros. El estilo visual y el modo claro/oscuro sí se conservan por navegador.
- Navegación adaptable para teléfonos y tabletas: el menú se cierra al seleccionar una sección, estilo o tema, al tocar fuera o al pulsar Escape. El fondo permanece inmóvil mientras está abierto y las pantallas compactas incluyen un botón para volver arriba sin restablecer filtros. Los controles táctiles se adaptan al ancho disponible.
- Vista aislada: `VITE_DESIGN_MODE=true npm run build` y `npm run preview`. En Windows PowerShell: `$env:VITE_DESIGN_MODE='true'; npm run build`. Se muestran 96 registros sintéticos; cualquier modificación permanece en memoria. El selector de tres paletas y los modos claro/oscuro están disponibles también en producción.
- Netlify: los branch deploys y deploy previews usan datos ficticios; el contexto production usa Firebase real. No es necesario combinar con main: al autorizar la publicación, seleccionar `redesign-ui-v2` como rama de producción del sitio existente. No usar un deploy de prueba como versión pública. El acceso y las reglas de Firebase no se cambian.

## Publicación y retorno a la versión anterior

1. Mantener `main` sin cambios; conserva la versión anterior (commit `062c4460f250bb385da4844f1b39e5753cd42a1a`).
2. Antes de publicar, exportar los registros reales desde Utilidades > B en la aplicación actual y guardar el Excel como respaldo. Identificar en Netlify > Deploys el último despliegue publicado de la aplicación original.
3. En Netlify, configurar la rama de producción como `redesign-ui-v2` y generar un despliegue de producción (`npm run build`, carpeta `dist`). No habilitar VITE_DESIGN_MODE ni VITE_REVIEW_MODE en producción.
4. Comprobar que no aparezca el aviso de vista de diseño, que el total coincida con el respaldo, que se descargue el Excel y que se muestre la última modificación. No importar ni vaciar datos para validar la publicación.
5. Para volver atrás, seleccionar nuevamente `main` como rama de producción y publicar el despliegue anterior desde su detalle (Publish Deploy). Si hay despliegues en curso, detener la publicación automática temporalmente para evitar que sustituyan la versión restaurada.
6. Volver a un despliegue anterior recupera el código, no revierte los cambios de la base de datos. El Excel es respaldo independiente de la información. No se necesita vaciar antes de importar; Utilidades > A valida el archivo y pide confirmación antes del reemplazo. Revisar el límite vigente de 499 documentos por operación antes de importar.

La publicación se realiza manualmente por la administradora. Esta rama no cambia la configuración del sitio Netlify ni las reglas de Firebase por sí sola.

### Validación previa a publicar

- Compilación TypeScript y Vite, 7 pruebas de lógica: correctas.
- Pruebas en navegador con Excel real: exportación completa aun con filtros, validación de filas vacías/incompletas, cancelación, reemplazo, reimportación, categorías y fecha, vaciado con confirmación y exportación sin registros.
- Se comprobó también la ruta de producción con un sustituto local de Firestore: escritura conjunta de registros y metadatos, rechazo de permisos simulado sin cambios, límite de 499 registros y confirmaciones. No hubo peticiones externas ni escrituras sobre Firebase real.
- Pendiente al publicar: verificar conexión, permisos efectivos y total real de registros. No realizar operaciones destructivas para probar.
