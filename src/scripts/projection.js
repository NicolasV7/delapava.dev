import { Euler, Matrix4, Vector3 } from 'three';
import points from '../data/points.json' with { type: 'json' };

// Orthographic view of attack (x), defense (y) and speed (z).
// The same projection produces the static SVG and the interactive diagram.
export function project(angle = Math.PI / 4, limit = 200) {
  const view = new Matrix4().makeRotationFromEuler(new Euler(0.43, -angle, 0));
  const vector = new Vector3();
  const half = limit / 2;
  const scale = 94 / half;
  function position(x, y, z) {
    vector.set(x - half, y - half, z - half).applyMatrix4(view).multiplyScalar(scale);
    return [Math.round(220 + vector.x), Math.round(177 - vector.y)];
  }

  const paths = ['', '', '', '', ''];
  for (const [x, y, z, group] of points) {
    paths[group] += `M${position(x, y, z)}h.01`;
  }

  const axes = [position(limit, 0, 0), position(0, limit, 0), position(0, 0, limit)];
  const origin = position(0, 0, 0);
  let grid = '';
  for (let i = 50; i <= limit; i += 50) {
    grid += `M${position(0, 0, i)}L${position(limit, 0, i)}`;
    grid += `M${position(i, 0, 0)}L${position(i, 0, limit)}`;
  }
  const lines = axes.map((end) => `M${origin}L${end}`).join('');
  const labels = axes.map(([x, y], i) => [x, y + (i === 1 ? -12 : 20)]);
  return { paths, grid, lines, labels, position };
}
