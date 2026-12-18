---
title: "Una portada, dos idiomas"
description: "La portada puede abrir en español o en inglés. Si compartes un artículo, el enlace conserva el idioma que elegiste."
date: "2026-12-18"
tags: ["HTTP"]
---

Si le mandas a alguien un enlace a [la portada](/), puede que cada uno vea una página distinta. Si le mandas la dirección de este artículo, los dos van a leer el mismo texto en español.

La diferencia está en una sola ruta. Un Worker de Cloudflare elige el idioma únicamente cuando alguien pide `/`. El resto de las páginas ya tiene una dirección propia.

## Tres preferencias, dos opciones

Esta es la [lista de idiomas](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Language) que podría enviar el navegador de alguien que habla francés, español e inglés.

```http
Accept-Language: fr, es-CO;q=0.9, en;q=0.7
```

El francés viene primero. Como el sitio no tiene una versión en francés, el Worker revisa la siguiente opción. El español de Colombia tiene más peso que el inglés. Esta es la respuesta que recibe el navegador.

```http
HTTP/1.1 302 Found
Location: /es/
Vary: Accept-Language
Cache-Control: no-store
```

Si ninguna preferencia coincide, el Worker elige inglés. Esa decisión vale para la visita a la portada y no queda guardada en el navegador.

## La última palabra la tiene quien lee

Prueba el enlace EN de la cabecera. La versión en inglés tiene su propia dirección. Recarga la página, copia el enlace o ábrelo desde un celular configurado en español. La dirección sigue apuntando al texto en inglés.

El idioma viaja en el enlace. Por eso el selector funciona con JavaScript desactivado y sin guardar una cookie.
