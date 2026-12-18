# delapava.dev

Sitio personal de Nicolas De La Pava, investigador de seguridad en Cali.
Está construido con Astro y genera archivos estáticos para Cloudflare Workers.
La portada bilingüe reúne su presentación y sus datos de contacto.

## Qué se puede explorar

- El Worker elige entre `/es/` y `/en/` a partir de `Accept-Language` al visitar `/`.
  La navegación funciona sin JavaScript. Al cambiar de idioma se abre la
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

## Desarrollo y verificación

Requiere Node.js ≥ 22.12 y npm.

| Comando | Uso |
| --- | --- |
| `npm ci` | Instala las dependencias del archivo de bloqueo. |
| `npm run dev` | Inicia el servidor local en http://localhost:4321. |
| `npm run check` | Verifica tipos con Astro y compila el sitio en `dist/`. |
| `npm run preview` | Sirve la compilación local para revisarla. |

En PowerShell, usa `npm.cmd` si la política de ejecución bloquea `npm`.

## Despliegue manual

El despliegue se realiza solo por petición explícita del usuario, tras pasar
`npm run check`. Autentícate con `npx wrangler login` si hace falta y ejecuta
`npx wrangler deploy` para publicar la compilación verificada de `dist/`.
`wrangler.jsonc` configura los assets y el dominio `delapava.dev`.
Las cabeceras de seguridad se mantienen en `public/_headers`.
No hay CI: un push no despliega.

## Trabajo con agentes

Consulta [AGENTS.md](AGENTS.md) para las reglas y [CLAUDE.md](CLAUDE.md)
para la orquestación. Respeta el stack cerrado de [docs/STACK.md](docs/STACK.md),
las decisiones de [docs/DECISIONS.md](docs/DECISIONS.md) y la referencia visual
de [docs/design/reference.md](docs/design/reference.md).
Aplica la skill correspondiente de [.agents/skills](.agents/skills/).
