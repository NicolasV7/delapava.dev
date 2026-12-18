import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { predictGroup } from '../src/scripts/classifier.ts';
import points from '../src/data/points.json' with { type: 'json' };

const file = process.argv[2];
assert.ok(file, 'Pass the path to models/pokedex_cluster.csv from NicolasV7/pokemon-ml.');
const [header, ...records] = (await readFile(file, 'utf8')).trim().split(/\r?\n/);
assert.equal(header.split(',').slice(5, 11).join(','), 'HP,Attack,Defense,Sp. Atk,Sp. Def,Speed');
assert.equal(records.length, 800);
assert.equal(points.length, records.length);

// This specific dataset has no quoted fields and includes alternative forms.
const counts = [0, 0, 0, 0, 0];
for (const [index, row] of records.entries()) {
  const cells = row.split(',');
  assert.equal(cells.length, 14);
  const features = cells.slice(5, 11).map(Number);
  const group = predictGroup(features);
  assert.equal(group, Number(cells[13]), cells[1]);
  assert.deepEqual(points[index], [features[1], features[2], features[5], group], cells[1]);
  counts[group]++;
}
assert.deepEqual(counts, [281, 103, 118, 113, 185]);
console.log(`Matched all ${records.length} rows in the five clusters.`);
