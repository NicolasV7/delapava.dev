---
title: "Gengar cambia de grupo sin moverse"
description: "Sube la salud de Gengar un punto, de 103 a 104. Cambian los puntos resaltados en la gráfica, pero el círculo sigue en el mismo sitio."
date: "2026-12-18"
tags: ["Aprendizaje automático"]
---

Entra a [Pokémon ML](/es/proyectos/#pokemon-ml), elige «Probar modelo» y deja a Gengar seleccionado. Arranca con 60 puntos de salud. Sube la salud a 103 y luego súmale un punto más. Si tienes teclado, puedes usar las flechas para ajustar el valor de uno en uno.

En 103 el modelo elige el grupo 4. En 104 elige el 2. Si llegas a 148, aparece una tercera respuesta, el grupo 3. En las tres pruebas el círculo queda exactamente en el mismo lugar.

## Lo que ve la gráfica

La gráfica tiene tres ejes. Las coordenadas de Gengar son 65 de ataque, 60 de defensa y 110 de velocidad. Las tres siguen iguales después de cambiar la salud. Girar la gráfica solo cambia el ángulo desde el que las ves.

Al modelo le llegan seis números. Estos son los valores a lado y lado del primer cambio, en el orden en que los lee el modelo.

```text
Salud  Atq  Def  AtE  DeE  Vel
  103   65   60  130   75  110
  104   65   60  130   75  110
```

## Dónde está el límite

El [modelo](https://github.com/NicolasV7/pokemon-ml/tree/7a3f9286d40db272869e0cb451eec38e8d77b256/models) usa la media y la desviación estándar de cada estadística para ponerlas todas en una escala común. Luego busca el más cercano de cinco centros en ese espacio de seis dimensiones.

Con los otros cinco valores fijos, el centro más cercano cambia entre 103 y 104 de salud. Si ajustas una segunda estadística, ese límite también puede cambiar.

Restablece los valores de Gengar y esta vez sube el ataque especial de 167 a 168. Vas a ver el mismo salto del grupo 4 al 2. Es otra dirección que el modelo puede medir y que la gráfica no alcanza a mostrar.
