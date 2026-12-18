---
title: "Por qué separo el CSS del HTML en Astro"
description: "Esta página puede cargar una hoja de estilos de su propio dominio. Si pongo ese mismo CSS dentro del HTML, el navegador lo bloquea."
date: "2026-12-18"
tags: ["Seguridad web"]
---

La línea delgada que está encima de este párrafo toma su color de una variable de CSS llamada `--line`. Que el navegador pueda dibujarla depende de dónde quede esa regla al compilar el sitio.

Cloudflare envía una política de seguridad de contenido (CSP) con cada página. La parte que nos interesa es [`style-src 'self'`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/style-src). Permite cargar hojas de estilo del mismo origen. Un bloque `<style>` o un atributo `style` dentro del HTML quedan por fuera de ese permiso.

## Dos lugares para revisar

Astro puede [insertar hojas de estilo pequeñas en el HTML](https://docs.astro.build/en/reference/configuration-reference/#buildinlinestylesheets). Para que hasta la hoja más pequeña quede en un archivo aparte, uso la opción `inlineStylesheets` de `astro.config.mjs`.

```js
build: {
  inlineStylesheets: 'never',
}
```

Hay otra fuente de CSS en esta misma página. Para darle color al ejemplo de arriba, un resaltador de sintaxis puede envolver cada palabra en un `span` con su propio estilo. Sacar las hojas de estilo del HTML deja esos atributos intactos.

En el blog uso `markdown: { syntaxHighlight: false }`. El ejemplo conserva la sangría y una sola regla en la hoja de estilos define la tipografía y el color.

## Revisa lo que recibe el navegador

Abre el código fuente de este artículo y busca `rel="stylesheet"`. Sigue el enlace y busca `.prose`. Ahí está el borde.

Ahora inspecciona el ejemplo de arriba. Vas a encontrar texto plano dentro de `pre` y `code`. La primera revisión te dice dónde quedó el CSS del sitio. La segunda te muestra qué agregó el procesador de Markdown.
