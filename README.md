# Generador de plantillas para joyería

Aplicación frontend estática, refactorizada desde el HTML V1.4. Autor: Luis Chanocua · Data → CX → Business Results.

## Desarrollo
Requiere Node.js 22.12+ y npm.

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

## Tipografías
- Copia archivos autorizados `.ttf`, `.otf`, `.woff`, `.woff2` a `public/fonts/` (también en subdirectorios). Guarda sus licencias en `public/fonts/licenses/`.
- Al ejecutar `npm run dev` o `npm run build`, el script genera `src/config/fonts.json`. No lo edites ni lo subas manualmente. Reinicia el servidor de desarrollo después de añadir fuentes.
- Aparecen en el grupo **Fuentes del proyecto**; se cargan bajo demanda con FontFace API desde el mismo sitio. No hay API de listado de directorios en Netlify; no se requiere backend.
- Cada fuente se registra con una familia interna estable derivada de su ruta; cada archivo de una variante es una opción independiente. La etiqueta se deriva del nombre del archivo, no de sus metadatos internos.
- No se distribuyen fuentes de terceros. WOFF2 suele ser preferible por tamaño. Asegúrate de contar con permiso de redistribución y embedding web; no basta con tener una licencia de escritorio. Todo archivo en `public/` es públicamente descargable.
- Las fuentes integradas, Google Fonts, las fuentes instaladas y la carga manual se conservan. Los nombres se dibujan en Canvas localmente; no se envían a un backend. Google Fonts sí genera solicitudes a Google si se selecciona.

## Arquitectura
- `index.html`: interfaz original, sin dependencias de UI.
- `src/css/`: estilos base, componentes e impresión.
- `src/js/main.js`: controlador y estado de la interfaz, edición de filas.
- `src/js/fonts.js`: catálogo y carga de fuentes; `alphabet.js`: trazos integrados.
- `src/js/renderer.js`: dibujo SVG y rasterizado Canvas con recorte real de tinta. Se conserva el comportamiento V1.4 (ancho y alto independientes).
- `src/js/dimensions.js`, `layout.js`: cálculos y paginación en mm.
- `src/js/storage.js`, `printing.js`: persistencia, exportación de JSON e impresión.
- `scripts/generate-fonts.mjs`: escaneo en tiempo de build; `tests/`: pruebas unitarias Node.

## Netlify
Conecta el repositorio de Git. `netlify.toml` indica `npm run build`, directorio `dist` y Node 22. No requiere variables secretas ni servidor. Alternativamente ejecuta el build local y sube **dist/** (no el código fuente) a Netlify Drop. Un nuevo commit de fuentes genera un nuevo catálogo en cada despliegue.

## Migración y validación
Los JSON V1 se mantienen compatibles. Exporta los proyectos desde el HTML anterior antes de migrar: localStorage depende del origen y no se transfiere automáticamente a Netlify. Las filas ya generadas guardan el dibujo; para editar con una fuente personalizada no instalada necesitarás tenerla disponible. Si cambias la ruta de una fuente del proyecto, cambiará su ID.

Pruebas manuales pendientes: abrir la aplicación en Chrome/Edge y Safari; seleccionar una fuente del proyecto; ajustar grosor, ancho y alto; crear filas, editar, exportar/importar JSON, excluir figuras; imprimir al 100 % y comprobar con regla el cuadrado de referencia y el contorno del nombre. La exactitud física depende también de la impresora y sus opciones de escala. No se usa automatización de navegador.
