---
title: "The little detail I noticed in Nequi’s login flow"
titleEmphasis: "Nequi’s login flow"
description: "I’d only entered my phone number. Why had Nequi’s API already sent the app my full email address?"
date: "2026-12-18"
tags: ["Nequi Colombia 7.2.1", "iOS", "API Security"]
---

I spent some time tinkering with Nequi’s iOS app the other day, looking at the requests it makes when I sign in.

One thing caught my eye. I’d <mark>only entered my phone number</mark>, and the API had already sent back quite a bit of information about my account.

During **pre-authentication**, the server’s response looked something like this.

```json
{
  "data": {
    "info": "oK4V8d3mQ2x7HzL9pR1cUw6aJ5sE0nBtYfGkZiMvNXo="
  },
  "success": true
}
```

## What the app received

Nequi uses Diffie-Hellman and AES to add a layer of encryption to some of the traffic between the app and its API. Here’s what the app saw inside `data.info`.

> *All the data in these examples is fictional.*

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

The first thing I recognized in all that JSON was my own email address. **The whole thing, with nothing masked.**

At that point, <mark>I hadn’t entered my Nequi PIN</mark> or verified my identity in any other way.

I started out in Postman. Later, I wrote a small Python script to save myself the trouble of repeating the same steps by hand. I got the same result.

Along with my email address, the response included two internal IDs, `cifId` and `clientId`, the type of ID document on the account, and the account status. A little further down, I found this.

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

The app could even tell which **biometric sign-in methods** were enabled and which ones I’d set up.

I also noticed that the response varied depending on whether the phone number was linked to an account. That difference makes [*user enumeration*][owasp] possible.

The part that still bothers me most is **the email address**.

Here in Colombia, I’ll give my [Nequi number][account] to just about anyone who wants to send me money. You’ll often see small businesses post theirs on social media, too.

Being able to tie those numbers to people’s personal email addresses worries me, especially given how useful that information could be for [phishing and social engineering][safety].

## What I could and couldn’t see

I don’t want to overstate what I found. The response didn’t include full names or ID numbers, and **I never had access to account balances or transaction histories**.

I didn’t measure *rate limiting*, so I don’t know how feasible this would be at scale.

I’m still curious why Nequi needs to send all that information so early in the login process. I get that the app needs to know what to do next, but it could [hold back several of those fields][minimization] until it’s verified who’s signing in.

I’ve got a couple more things about Nequi I’d like to write up. I’ll probably share them here soon.

## Further reading

- **Nequi** · [How your phone number identifies your account][account] (in Spanish)
- **Nequi** · [How to spot and report suspicious emails][safety] (in Spanish)
- **Nequi** · [Personal data policy][privacy] (in Spanish)
- **OWASP** · [Authentication responses and account privacy][owasp]
- **W3C** · [Data minimization][minimization]

[account]: https://www.nequi.com.co/personas/mi-nequi/cuentas-nequi/cuenta-de-ahorros
[safety]: https://www.nequi.com.co/personas/ayuda/tips-de-seguridad
[privacy]: https://www.nequi.com.co/legal/informacion/politica-para-el-tratamiento-de-datos-personales-de-nequi-s-a
[owasp]: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#authentication-responses
[minimization]: https://www.w3.org/TR/privacy-principles/#data-minimization
