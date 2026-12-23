import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
new vm.Script(html.match(/<script>([\s\S]*)<\/script>/)[1]); // throws on a syntax error
const pure = html.match(/\/\* PURE-START \*\/([\s\S]*?)\/\* PURE-END \*\//)[1];
const { altHit, sliderOk, starTap, stampsAgree, seqHit, snakeStep, freeCells } = vm.runInNewContext(`${pure};({ altHit, sliderOk, starTap, stampsAgree, seqHit, snakeStep, freeCells })`);

let st = { count: 0, last: null };
for (let i = 0; i < 30; i++) st = altHit(st, i % 2);
assert.equal(st.count, 30);
assert.equal(altHit(st, st.last).count, 28);
assert.equal(altHit({ count: 1, last: 0 }, 0).count, 0);

for (const v of [24.12, 23.82, 24.42]) assert.ok(sliderOk(v, 24.12, 0.3), String(v));
for (const v of [23.81, 24.43, 0, 100]) assert.ok(!sliderOk(v, 24.12, 0.3), String(v));

const taps = ts => ts.reduce((r, t) => starTap(r.times, t), { times: [], hit: false }).hit;
assert.ok(taps([0, 500, 1000, 1500, 3000]));
assert.ok(!taps([0, 500, 1000, 1500]));
assert.ok(!taps([0, 1000, 2000, 3000, 4000]));

assert.ok(stampsAgree(1000, 1400, 400));
assert.ok(!stampsAgree(1000, 1401, 400));
assert.ok(!stampsAgree(null, 1000, 400));

// Kung fu pairs use the same check with their own window.
assert.ok(stampsAgree(1500, 1000, 500));
assert.ok(!stampsAgree(1000, 1501, 500));

assert.equal(seqHit([4, 1, 7], 0, 4), 'ok');
assert.equal(seqHit([4, 1, 7], 1, 7), 'bad');
assert.equal(seqHit([4, 1, 7], 2, 7), 'done');

const cells = s => s.split(' ').map(c => ({ x: +c[0], y: +c[1] }));
const str = b => b.map(c => `${c.x}${c.y}`).join(' ');
const right = { x: 1, y: 0 }, left = { x: -1, y: 0 }, up = { x: 0, y: -1 };
assert.equal(str(snakeStep(cells('41 31 21'), right, 5, 4, false).body), '01 41 31');
assert.equal(str(snakeStep(cells('00 10 20'), left, 5, 4, true).body), '40 00 10 20');
assert.equal(str(snakeStep(cells('20 21'), up, 5, 4, false).body), '23 20');
const square = cells('11 12 22 21'); // the head is about to enter the tail cell
assert.ok(!snakeStep(square, right, 5, 4, false).bit);
assert.ok(snakeStep(square, right, 5, 4, true).bit);
assert.ok(snakeStep(cells('11 12 22 21 20'), right, 5, 4, false).bit);

assert.equal(str(freeCells(3, 2, cells('00 11 21'))), '10 20 01');
assert.equal(freeCells(1, 1, cells('00')).length, 0);

const { turnAround } = vm.runInNewContext(`${pure};({ turnAround })`);
const plain = v => JSON.parse(JSON.stringify(v));
const row = [3, 2, 1, 0].map(x => ({ x, y: 2 }));
assert.deepEqual(plain(turnAround(row, 10, 6)), { body: [...row].reverse(), dir: { x: -1, y: 0 } });
assert.deepEqual(plain(turnAround([{ x: 1, y: 2 }, { x: 0, y: 2 }, { x: 9, y: 2 }], 10, 6).dir), { x: -1, y: 0 }); // across the edge
const hook = [[1, 1], [2, 1], [3, 1], [3, 2], [2, 2], [1, 2], [0, 2], [0, 1], [0, 0], [1, 0]].map(([x, y]) => ({ x, y }));
assert.notDeepEqual(plain(turnAround([{ x: 2, y: 0 }, ...hook], 10, 6).dir), { x: 1, y: 0 }); // own body straight ahead

assert.ok(!/—/.test(html), 'no em dashes');
console.log('ok');
