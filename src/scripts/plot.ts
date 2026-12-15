import { project } from './projection.js';

export function createPlot(root: HTMLDialogElement) {
  const panel = root.querySelector<HTMLElement>('.interactive-plot')!;
  const fallback = root.querySelector<HTMLImageElement>('.static-plot')!;
  const svg = panel.querySelector<SVGSVGElement>('.plot')!;
  const controls = panel.querySelectorAll('button');
  const marker = svg.querySelector('.marker')!;
  const start = Math.PI / 4;
  let angle = start;
  let view: ReturnType<typeof project> | undefined;
  let limit: number;
  let current: number;
  let selection: [number, number, number];

  function draw(group: number) {
    const extent = Math.max(200, ...selection);
    const changed = !view || limit !== extent || current !== group;
    if (!view || limit !== extent) {
      limit = extent;
      view = project(angle, limit);
      svg.querySelector('.grid')!.setAttribute('d', view.grid);
      svg.querySelector('.axes')!.setAttribute('d', view.lines);
      svg.querySelectorAll('text').forEach((label, index) => {
        const [x, y] = view!.labels[index];
        label.setAttribute('x', String(x));
        label.setAttribute('y', String(y));
      });
    }
    const [x, y] = view.position(...selection);
    marker.setAttribute('cx', String(x));
    marker.setAttribute('cy', String(y));
    if (changed) {
      current = group;
      svg.querySelector('.others')!.setAttribute('d', view.paths.filter((_, i) => i !== group).join(''));
      svg.querySelector('.cluster')!.setAttribute('d', view.paths[group]);
    }
  }

  function rotate(value: number) {
    angle = value;
    view = undefined;
    draw(current);
  }
  controls[0].addEventListener('click', () => rotate(angle - Math.PI / 6));
  controls[1].addEventListener('click', () => rotate(angle + Math.PI / 6));

  let origin: { x: number; angle: number } | undefined;
  svg.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    svg.setPointerCapture(event.pointerId);
    origin = { x: event.clientX, angle };
  });
  svg.addEventListener('pointermove', (event) => {
    if (!origin || !svg.hasPointerCapture(event.pointerId)) return;
    rotate(origin.angle + (event.clientX - origin.x) * Math.PI / svg.getBoundingClientRect().width);
  });
  svg.addEventListener('lostpointercapture', () => { origin = undefined; });

  return {
    reset() {
      angle = start;
      view = undefined;
    },
    update(stats: number[], group: number) {
      selection = [stats[1], stats[2], stats[5]];
      draw(group);
      fallback.hidden = true;
      panel.hidden = false;
    },
  };
}
