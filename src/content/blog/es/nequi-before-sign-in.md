---
title: "El pequeño detalle que encontré en el login de Nequi"
titleEmphasis: "login de Nequi"
description: "Me llamó bastante la atención la cantidad de información que devuelve la API cuando uno apenas ingresa el número de celular."
date: "2026-12-18"
tags: ["Nequi Colombia 7.2.1", "iOS", "API Security"]
---

Estos días estuve cacharreando un poco con Nequi en iOS, revisando algunas de las peticiones que hace la aplicación y cómo funciona el proceso de login.

Entre varias cosas que encontré, me llamó bastante la atención la cantidad de información que devuelve la API cuando uno <mark>apenas ingresa el número de celular</mark>.

Durante la **preautenticación**, la respuesta del servidor se ve más o menos así.

```json
{
  "data": {
    "info": "oK4V8d3mQ2x7HzL9pR1cUw6aJ5sE0nBtYfGkZiMvNXo="
  },
  "success": true
}
```

## Lo que recibió la app

Nequi utiliza una capa adicional de cifrado con Diffie-Hellman y AES para algunas de las comunicaciones con su API. Una vez revisamos el contenido de `data.info` del lado del cliente, nos encontramos con esto.

> *Los datos de los ejemplos son inventados, obviamente.*

```json
{
  "accountType": "CATS",
  "attempts": "0",
  "biometry": "true",
  "cifId": "DEMO000004827391",
  "clientId": "48273915",
  "contingency": false,
  "email": "andres.rojas97@example.com",
  "firstNameTemp": "",
  "hasTempInfo": false,
  "idType": "CC",
  "state": "3",
  "timeUnblock": null
}
```

Lo primero que reconocí de todo ese JSON fue mi correo personal jajaja. **Completo, sin ningún tipo de enmascaramiento.**

Hasta ese momento <mark>todavía no había ingresado mi clave de Nequi</mark> ni había realizado ninguna verificación de identidad.

Inicialmente hice las pruebas desde Postman y después terminé armando un pequeño script en Python para no tener que repetir todo el proceso manualmente. El resultado fue el mismo.

Además del correo, tenemos un par de identificadores internos como `cifId` y `clientId`, el tipo de documento asociado a la cuenta, su estado y, un poco más abajo en la misma respuesta, esto.

```json
{
  "typesBiometrics": {
    "face": {
      "enabled": "true",
      "enrolled": "true"
    },
    "voice": {
      "enabled": "true",
      "enrolled": "false"
    }
  }
}
```

Por alguna razón también podemos conocer qué **métodos biométricos** tiene configurados el usuario.

Probando con otros números encontré que las respuestas también varían dependiendo de si el número tiene una cuenta asociada o no, lo que permite hacer [*user enumeration*][owasp].

De todo esto, personalmente lo que más ruido me hace sigue siendo **el correo**.

Acá en Colombia uno le pasa el [número de Nequi][cuenta] a prácticamente cualquier persona que le vaya a mandar plata. Incluso es bastante común encontrar números de Nequi publicados en redes sociales, negocios, emprendimientos, etc.

Poder relacionar esos números con los correos personales de sus propietarios me parece bastante delicado, especialmente por temas de [phishing e ingeniería social][seguridad].

## Hasta dónde llegaron las pruebas

Ahora, tampoco quiero exagerar el alcance del hallazgo. En esta respuesta no encontré nombres completos ni números de documento, y durante las pruebas **tampoco tuve acceso a saldos o movimientos**.

No llegué a medir el *rate limiting*, así que desconozco qué tan viable sería esto a gran escala.

Me queda la curiosidad de para qué necesita Nequi devolver todos estos datos en esta etapa del login. Entiendo que la aplicación necesite cierta información para decidir cómo continuar con el flujo, pero perfectamente se podrían [reservar varios de estos campos][minimizacion] para después de autenticar al usuario.

En fin, tengo un par de cosas más de Nequi pendientes por documentar. Seguramente las estaré publicando por acá más adelante.

<video controls preload="metadata" playsinline width="1920" height="1080" src="/video/nequi-poc.mp4" aria-label="Demostración de la preautenticación de Nequi"></video>

## Referencias de contexto

- **Nequi** · [El número de celular como identificador de la cuenta][cuenta]
- **Nequi** · [Cómo reconocer y reportar correos sospechosos][seguridad]
- **Nequi** · [Política de tratamiento de datos personales][privacidad]
- **OWASP** · [Respuestas de autenticación y privacidad de las cuentas][owasp]
- **W3C** · [Principio de minimización de datos][minimizacion]

[cuenta]: https://www.nequi.com.co/personas/mi-nequi/cuentas-nequi/cuenta-de-ahorros
[seguridad]: https://www.nequi.com.co/personas/ayuda/tips-de-seguridad
[privacidad]: https://www.nequi.com.co/legal/informacion/politica-para-el-tratamiento-de-datos-personales-de-nequi-s-a
[owasp]: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#authentication-responses
[minimizacion]: https://www.w3.org/TR/privacy-principles/#data-minimization
