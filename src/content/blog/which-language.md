---
title: "One homepage, two languages"
description: "My homepage can open in English or Spanish. When you share an article, the link keeps the language you chose."
date: "2026-12-18"
tags: ["HTTP"]
---

Send someone a link to [the homepage](/) and you might see different pages. Send them the address of this article and you’ll both read the same English text.

The difference is one route. On this site, a Cloudflare Worker chooses a language only for requests to `/`. Everything else already has an address.

## Three preferences, two options

Here’s a browser’s [language preference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Language) for a reader who speaks French, Spanish and English.

```http
Accept-Language: fr, es-CO;q=0.9, en;q=0.7
```

French comes first. This site has no French edition, so the Worker looks at the next choice. Colombian Spanish has a higher weight than English. The response points the browser to the Spanish homepage.

```http
HTTP/1.1 302 Found
Location: /es/
Vary: Accept-Language
Cache-Control: no-store
```

If the browser sends no preference that matches, the Worker picks English. The next time you open the homepage, the Worker checks your preferences again.

## Give the reader the last word

Try the ES link in the header. The Spanish translation has its own address. Reload it, copy the link, or open it in a browser set to English. The URL still points to Spanish.

The language choice is in the link itself. That’s why the switch works with JavaScript turned off and without a cookie.
