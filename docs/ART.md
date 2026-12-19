# Recursos visuales de delapava.dev

## Ícono de pestaña

La D lleva el símbolo de terminal en relieve sobre una base de grafito. El diseño
parte de una silueta vectorial propia y un acabado metálico creado con ImageGen.
Los PNG de 16 y 32 píxeles y el ICO de 16, 32 y 48 se sirven desde el propio dominio.
El ícono para la pantalla de inicio mide 180 × 180 píxeles. La ruta anterior
`/favicon.svg` redirige al PNG de 32 píxeles.

## Retrato y enlaces compartidos

El [retrato](../src/assets/nicolas.jpg) es la [foto pública de GitHub de Nicolas](https://github.com/NicolasV7.png).
Se guardó el original de 460 × 460 píxeles. Astro genera los tamaños en WebP y la hoja de
estilos muestra el retrato en escala de grises. El sitio no consulta GitHub al cargar.

Las tarjetas de [español](../src/assets/social-es.png) e [inglés](../src/assets/social-en.png)
son capturas de una composición con la tipografía, el retrato y el nombre de la portada.
Se exportan como JPEG de 1200 × 630 píxeles para Open Graph y Twitter.

## Pokémon ML

Los ocho retratos son ilustraciones estáticas de la [Pokédex oficial](https://www.pokemon.com/pokedex/).
Cada enlace de origen corresponde al PNG consultado. El navegador recibe los recursos locales.
La atribución indica la procedencia. Sigue pendiente comprobar los permisos de publicación.

| Personaje | Archivo de origen |
| --- | --- |
| [Gengar](../src/assets/pokedex/gengar.png) | [Pokédex 094](https://www.pokemon.com/static-assets/content-assets/cms2/img/pokedex/full/094.png) |
| [Pikachu](../src/assets/pokedex/pikachu.png) | [Pokédex 025](https://www.pokemon.com/static-assets/content-assets/cms2/img/pokedex/full/025.png) |
| [Blastoise](../src/assets/pokedex/blastoise.png) | [Pokédex 009](https://www.pokemon.com/static-assets/content-assets/cms2/img/pokedex/full/009.png) |
| [Mewtwo](../src/assets/pokedex/mewtwo.png) | [Pokédex 150](https://www.pokemon.com/static-assets/content-assets/cms2/img/pokedex/full/150.png) |
| [Snorlax](../src/assets/pokedex/snorlax.png) | [Pokédex 143](https://www.pokemon.com/static-assets/content-assets/cms2/img/pokedex/full/143.png) |
| [Bulbasaur](../src/assets/pokedex/bulbasaur.png) | [Pokédex 001](https://www.pokemon.com/static-assets/content-assets/cms2/img/pokedex/full/001.png) |
| [Charmander](../src/assets/pokedex/charmander.png) | [Pokédex 004](https://www.pokemon.com/static-assets/content-assets/cms2/img/pokedex/full/004.png) |
| [Squirtle](../src/assets/pokedex/squirtle.png) | [Pokédex 007](https://www.pokemon.com/static-assets/content-assets/cms2/img/pokedex/full/007.png) |

## Visualización

La [proyección ortográfica](../src/scripts/projection.js) usa Three.js para convertir el ataque,
la defensa y la velocidad de cada registro en coordenadas del diagrama SVG. Los puntos
resaltados comparten el grupo de la muestra. El anillo identifica las coordenadas elegidas.
La gráfica se dibuja al abrir la demo y cuando se cambia un valor o se gira la vista.
Los personajes permanecen en el selector de ejemplos.

Astro genera también una versión estática con el grupo de Gengar en cada idioma.
No se necesita WebGL. Se incluye la [licencia de Three.js](../public/three-license.txt).
