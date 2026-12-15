import type { APIRoute } from 'astro';
import { project } from '../../scripts/projection.js';

export function getStaticPaths() {
  return ['es', 'en'].map((language) => ({ params: { language } }));
}

export const GET: APIRoute = ({ params }) => {
  const es = params.language === 'es';
  const names = es ? ['Ataque', 'Defensa', 'Velocidad'] : ['Attack', 'Defense', 'Speed'];
  const { paths, grid, lines, labels, position } = project();
  const title = es ? 'Gengar y su grupo · 185 de 800 registros' : 'Gengar and its group · 185 of 800 records';
  const [x, y] = position(65, 60, 110);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xml:lang="${params.language}"
    role="img" aria-labelledby="title description" font-family="Arial,sans-serif" text-anchor="middle" fill="#f3f3ef">
    <title id="title">Pokémon ML · Nicolas De La Pava</title>
    <desc id="description">${title}. ${names.join(', ')}.</desc>
    <rect width="100%" height="100%" fill="#151614"/>
    <svg viewBox="0 0 440 410">
      <text x="220" y="24" font-size="16">Pokémon ML · K-means</text>
      <text x="220" y="46" font-size="13" fill="#93cace">${title}</text>
      <g transform="translate(0 50)">
        <path d="${grid}" fill="none" stroke="#393b37"/>
        <path d="${lines}" fill="none" stroke="#aaaca5"/>
        <path stroke="#535650" stroke-linecap="round" stroke-width="4" d="${paths.slice(0, 4).join('')}"/>
        <path stroke="#93cace" stroke-linecap="round" stroke-width="5" d="${paths[4]}"/>
        <circle cx="${x}" cy="${y}" r="8" fill="#151614" stroke="#f3f3ef" stroke-width="3"/>
        ${labels.map(([x, y], i) => `<text x="${x}" y="${y}" stroke="#151614" stroke-width="4" paint-order="stroke" font-size="13">${names[i]}</text>`).join('')}
      </g>
    </svg>
  </svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
};
