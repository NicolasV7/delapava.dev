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
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xml:lang="${params.language}" viewBox="0 0 440 410"
    role="img" aria-labelledby="title description" font-family="Arial,sans-serif" text-anchor="middle" fill="#181916">
    <title id="title">Pokémon ML · Nicolas De La Pava</title>
    <desc id="description">${title}. ${names.join(', ')}.</desc>
    <rect width="440" height="410" fill="#fbfbf9"/>
    <text x="220" y="24" font-size="16">Pokémon ML · K-means</text>
    <text x="220" y="46" font-size="13" fill="#145f67">${title}</text>
    <g transform="translate(0 50)">
      <path d="${grid}" fill="none" stroke="#deded9"/>
      <path d="${lines}" fill="none" stroke="#888a85"/>
      <path stroke="#bcbdb9" stroke-linecap="round" stroke-width="4" d="${paths.slice(0, 4).join('')}"/>
      <path stroke="#145f67" stroke-linecap="round" stroke-width="5" d="${paths[4]}"/>
      <circle cx="${x}" cy="${y}" r="8" fill="#fbfbf9" stroke="#181916" stroke-width="3"/>
      ${labels.map(([x, y], i) => `<text x="${x}" y="${y}" stroke="#fbfbf9" stroke-width="4" paint-order="stroke" font-size="13">${names[i]}</text>`).join('')}
    </g>
  </svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
};
