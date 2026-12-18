---
title: "Keeping CSS out of Astro’s HTML"
description: "This site lets the browser load a stylesheet from its own domain. Put the exact same CSS inside the page and the browser blocks it."
date: "2026-12-18"
tags: ["Web security"]
---

Take the thin line above this paragraph. Its color comes from a CSS variable called `--line`. Whether the browser can draw it depends on where that rule ends up after the build.

On this site, Cloudflare sends a Content Security Policy with every page. The part that matters for that line is [`style-src 'self'`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/style-src). It allows stylesheets from the same origin. It doesn’t authorize an inline `<style>` block or a `style` attribute.

## One page, two places to check

Astro can [inline small stylesheets](https://docs.astro.build/en/reference/configuration-reference/#buildinlinestylesheets). I use the `inlineStylesheets` setting in `astro.config.mjs` to keep even the smallest stylesheet in its own file.

```js
build: {
  inlineStylesheets: 'never',
}
```

There’s a second source of CSS on this very page. A syntax highlighter can wrap each word of that example in a span with its own color. Moving the site’s stylesheets into files would leave those attributes in the HTML.

The blog uses `markdown: { syntaxHighlight: false }`. The examples keep their indentation, and a single rule in the external stylesheet sets their type and color.

## Check the page that ships

Open the source of this article and look for `rel="stylesheet"`. Follow the link and search for `.prose`. That’s where the border lives.

Then inspect the example above. You’ll find plain text inside `pre` and `code`. Both checks matter. The first tells you where the site put its CSS. The second tells you what the Markdown renderer added.
