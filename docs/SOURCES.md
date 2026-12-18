# Fuentes del perfil

Se revisaron los perfiles públicos y los proyectos el 14 de diciembre de 2026.
La página no sincroniza datos con redes sociales. Se puede actualizar el contenido en
[landing.ts](../src/content/landing.ts) y [projects.ts](../src/content/projects.ts).

## Identidad y trayectoria

- [Sitio anterior](https://github.com/NicolasV7/delapava.dev/blob/14c61273c9eef78b4fb08a7c35a5bbae74a8c6a7/src/content/landing.ts).
  Se mantienen el énfasis en seguridad, la disponibilidad remota y los puestos y fechas de Visbl y ÁREA 4 Market.
- [Perfil de GitHub](https://github.com/NicolasV7) e [ilustración del perfil](https://github.com/NicolasV7/NicolasV7/blob/main/dark_mode.svg).
  De allí provienen el retrato, el énfasis en seguridad y la referencia a Gengar.
- [LinkedIn de Nicolas](https://co.linkedin.com/in/nicolasdlp/es).
  Desarrollo de aplicaciones web desde 2022, experiencia en DevOps, participación en PADIA y primer puesto en HackDay 2026.
  La [publicación compartida por un compañero](https://co.linkedin.com/in/sebastiandosman/es) identifica el proyecto como FlowSense 2.0.
- [Datos a la U 2024](https://usbcali.edu.co/flowsense-entre-los-mejores-16-finalistas-del-concurso-nacional-datos-a-la-u-2024/).
  La Universidad de San Buenaventura Cali documentó el proyecto de seguridad vial y los 16 finalistas de 283 equipos.
- [Ética e IA](https://usbcali.edu.co/etica-e-ia-el-dilema-de-las-decisiones-automatizadas/).
  Artículo del semillero publicado en enero de 2025.

## Proyectos

- [valoox](https://github.com/NicolasV7/valoox) y su [aplicación](https://valoox.store).
  Inicio de sesión por QR, cifrado de las sesiones y acceso de lectura a la tienda de VALORANT.
- [UPTC EcoEnergy](https://github.com/NicolasV7/uptc-ecoenergy).
  Predicción de consumo y detección de anomalías en cuatro sedes universitarias con más de 275.000 mediciones.
- [Pokémon ML](https://github.com/NicolasV7/pokemon-ml/tree/7a3f9286d40db272869e0cb451eec38e8d77b256).
  Se usaron los archivos de [modelos y datos](https://github.com/NicolasV7/pokemon-ml/tree/7a3f9286d40db272869e0cb451eec38e8d77b256/models) de esta revisión.

## Reproducir la clasificación

El CSV contiene 800 filas y 721 números de Pokédex distintos porque incluye formas alternativas.
La demo aplica las medias y escalas del normalizador a sus seis entradas. Elige el centro de
K-means más cercano por distancia euclidiana. Los identificadores van del 0 al 4 y no indican
una clasificación de mejor a peor. La explicación de cada grupo compara un promedio redondeado
con el de las 800 filas.

[El clasificador](../src/scripts/classifier.ts) contiene los parámetros numéricos.
[Los puntos de la gráfica](../src/data/points.json) conservan las columnas de ataque, defensa,
velocidad y grupo del CSV en el orden original. La predicción usa las seis estadísticas.
La demostración funciona en el navegador y no envía datos fuera del dispositivo.
Para comprobarlo, descarga [el CSV de referencia](https://raw.githubusercontent.com/NicolasV7/pokemon-ml/7a3f9286d40db272869e0cb451eec38e8d77b256/models/pokedex_cluster.csv)
y ejecuta desde la raíz del proyecto el siguiente comando con la ruta del archivo.

```sh
node --experimental-strip-types scripts/check-model.mjs /ruta/pokedex_cluster.csv
```

La prueba coteja los 800 puntos y las etiquetas con el archivo. Verifica que los grupos contengan 281, 103, 118, 113 y 185 registros. Mide fidelidad al modelo publicado.
Para evaluar la calidad de la agrupación haría falta un análisis aparte.
