# delapava.dev

Sitio personal de Nicolas De La Pava, investigador de seguridad en Cali.
Está construido con Astro y genera archivos estáticos para Cloudflare Workers.
La portada bilingüe reúne su presentación, los últimos artículos y el contacto.

## Qué se puede explorar

- El Worker elige entre `/es/` y `/en/` a partir de `Accept-Language` al visitar `/`.
  La navegación y los artículos funcionan sin JavaScript. Al cambiar de idioma se abre la
  página equivalente sin conservar fragmentos de una visita anterior.
- Los proyectos están en `/es/proyectos/` y `/en/projects/`. La trayectoria y las
  publicaciones están en `/es/experiencia/` y `/en/experience/`.
- El sitio usa siempre el modo oscuro. El retrato, las imágenes de los
  ejemplos y los recursos de la demo se sirven desde el propio dominio.
- Si el navegador admite transiciones entre documentos, la cabecera permanece estable
  mientras cambia el contenido. Se respeta la preferencia del dispositivo de reducir movimiento.
- En **Pokémon ML**, elige un ejemplo y ajusta las seis estadísticas para probar el modelo
  K-means. La predicción se calcula en el navegador. El botón para restablecer recupera
  los valores del ejemplo seleccionado y la vista inicial.
- La gráfica de ataque, defensa y velocidad se gira con el puntero o las flechas de la demo.
  Three.js se descarga al abrirla. Sin JavaScript se ofrece una gráfica estática por idioma.
- Los [datos y referencias](docs/SOURCES.md) y el [origen de los recursos visuales](docs/ART.md) están documentados.

## Escribir en el blog

El índice en inglés está en `/blog/` y el de español en `/es/blog/`. Se leen sin JavaScript.
La portada muestra hasta dos artículos por idioma. El menú y la portada solo muestran
el blog si hay al menos un artículo publicado en el idioma seleccionado.

1. Crea un archivo Markdown en `src/content/blog/` con un nombre corto en inglés,
   en minúsculas y con guiones. El nombre se convierte en la ruta del artículo.
2. Usa el [artículo sobre Nequi](src/content/blog/nequi-before-sign-in.md) como ejemplo.
   El [esquema](src/content.config.ts) exige `title`, `description`, `date` entre comillas
   en formato `AAAA-MM-DD` y una lista de `tags`. Añade `draft: true` para excluirlo
   de la portada, el índice y las rutas generadas.
3. Guarda la versión en español en `src/content/blog/es/` con el mismo nombre que
   la versión en inglés. Así el selector cambia el idioma del artículo. Si falta una
   versión, el selector lleva al índice del otro idioma.
4. Ejecuta `npm run check` y revisa ambas versiones con `npm run preview`.

### Me gusta

Cada artículo publicado tiene un contador compartido entre idiomas. El corazón junto
a la fecha y el botón al final registran el mismo voto. Al pulsar por primera vez, el
navegador guarda un identificador aleatorio en `IndexedDB` para ese artículo.
El Worker usa un Durable Object de Cloudflare por artículo y guarda el identificador
y el total en una sola transacción. El contador no guarda direcciones IP ni huellas
del dispositivo. Las lecturas anónimas no generan identificadores.

El límite es un voto por perfil del navegador mientras se conserven los datos del
sitio. Otro navegador, una nueva sesión privada o borrar esos datos permite votar
de nuevo. Sin JavaScript se puede leer el artículo completo.

## Desarrollo y verificación

Requiere Node.js ≥ 22.12 y npm.

| Comando | Uso |
| --- | --- |
| `npm ci` | Instala las dependencias del archivo de bloqueo. |
| `npm run dev` | Inicia el servidor local en http://localhost:4321. |
| `npm run check` | Verifica tipos con Astro y compila el sitio en `dist/`. |
| `node scripts/check-worker.mjs` | Comprueba las redirecciones, las cabeceras y los datos de las visitas sin conectarse a producción. |
| `node scripts/check-likes.mjs` | Tras compilar, comprueba los votos concurrentes y repetidos con almacenamiento local desechable. |
| `npm run preview` | Sirve la compilación estática sin el contador del Worker. |
| `npx wrangler dev --local` | Tras compilar, permite probar los botones y el contador en local. |

En PowerShell, usa `npm.cmd` si la política de ejecución bloquea `npm`.

## Despliegue en delapava.dev

Cada push a `main` activa [GitHub Actions](.github/workflows/deploy.yml).
El flujo instala las versiones del archivo de bloqueo, ejecuta `npm run check` y
prueba el Worker antes de publicar `dist/` con Wrangler. Solo publica el último commit de `main`.
Después compara las páginas en ambos idiomas con la compilación y comprueba las
cabeceras HTTPS de cada página y de las redirecciones de idioma, dominio e ícono.
Las otras ramas y los pull requests quedan fuera del despliegue.

En **Settings → Secrets and variables → Actions** del repositorio, guarda dos secretos.

- `CLOUDFLARE_API_TOKEN` con permiso de edición sobre el Worker `delapava-dev`.
- `CLOUDFLARE_ACCOUNT_ID` con el identificador de la cuenta que aloja el Worker.

Los secretos se usan únicamente en el paso de publicación. Git ignora los archivos
locales `.env*` y `.dev.vars*`. El dominio ya está conectado y el flujo conserva las
rutas y los registros DNS existentes.

Para repetir el despliegue, abre **Actions → Deploy delapava.dev → Run workflow**
y selecciona `main`. El dominio y los recursos están en `wrangler.jsonc`.
Cloudflare aplica `public/_headers` a los archivos estáticos. Las respuestas del
Worker usan `worker/security-headers.js`. Si las dos políticas difieren, las pruebas
detienen el despliegue antes de publicar.

## Dominio y métricas

El Worker recibe todas las solicitudes para redirigir el subdominio
`delapava-dev.xz5zcpvkdr.workers.dev` a `https://delapava.dev` con un 308.
Se conservan la ruta y los parámetros. Cada solicitud cuenta como una invocación.

En **Workers & Pages → delapava-dev → Metrics** se consultan solicitudes, errores
y tiempos de ejecución. El conjunto `delapava_page_views` de Analytics Engine
registra en `blob1` solo la ruta de las respuestas HTML correctas a navegaciones
del navegador. No incluye parámetros, cookies ni identificadores de visitantes.
Las visitas repetidas cuentan por separado.

## Trabajo con agentes

Consulta [AGENTS.md](AGENTS.md) para las reglas y [CLAUDE.md](CLAUDE.md)
para la orquestación. Respeta el stack cerrado de [docs/STACK.md](docs/STACK.md),
las decisiones de [docs/DECISIONS.md](docs/DECISIONS.md) y la referencia visual
de [docs/design/reference.md](docs/design/reference.md).
Aplica la skill correspondiente de [.agents/skills](.agents/skills/).
