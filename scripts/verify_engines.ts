import assert from 'node:assert/strict';
import { evaluateGuess, validateHardMode } from '../src/utils/wordleEngine';
import { stepAbsurdle } from '../src/utils/absurdleEngine';
import { generateEquation, validateEquation } from '../src/utils/nerdleEngine';
import { evaluateWaffleColors, generateWaffle, isWaffleHole, isWaffleSolved } from '../src/utils/waffleEngine';
import { areAdjacent8, buildRandomSnakePuzzle, buildSnakePuzzle, matchSnakeTrace } from '../src/utils/snakeEngine';
import { COMMON_4, COMMON_5, COMMON_6, COMMON_7 } from '../src/data/commonWords';
import { LADDER_THEMES } from '../src/data/ladderThemes';
import { SNAKE_THEMES } from '../src/data/snakeThemes';
import { generateWeaverPuzzle, isOneLetterDiff } from '../src/utils/weaverEngine';

console.log('1) Testing evaluateGuess & validateHardMode...');
assert.deepEqual(evaluateGuess('MAMMA', 'AMARE'), ['present', 'present', 'absent', 'absent', 'present']);
assert.deepEqual(evaluateGuess('PALLA', 'LALLA'), ['absent', 'correct', 'correct', 'correct', 'correct']);
assert.deepEqual(evaluateGuess('NOTTE', 'TORTA'), ['absent', 'correct', 'present', 'correct', 'absent']);
assert.deepEqual(evaluateGuess('AMORE', 'AMORE'), ['correct', 'correct', 'correct', 'correct', 'correct']);
assert.equal(validateHardMode('CUORE', ['AMORE'], [evaluateGuess('AMORE', 'ATORE')]), 'La 1ª lettera deve essere A');
assert.equal(validateHardMode('ATORE', ['AMORE'], [evaluateGuess('AMORE', 'ATORE')]), null);
console.log('   OK!');

console.log('2) Testing Absurdle...');
const ta0 = Date.now();
const step1 = stepAbsurdle('SERIO', COMMON_5);
assert.ok(step1.nextCandidates.length > 0 && step1.nextCandidates.length <= COMMON_5.length);
assert.equal(step1.solved, false);
const step2 = stepAbsurdle('PASTA', step1.nextCandidates);
assert.ok(step2.nextCandidates.length > 0 && step2.nextCandidates.length <= step1.nextCandidates.length);
console.log(`   OK! (${COMMON_5.length} -> ${step1.nextCandidates.length} -> ${step2.nextCandidates.length} in ${Date.now() - ta0}ms)`);

console.log('3) Testing Nerdle (50 equations + rejections)...');
for (let i = 0; i < 50; i++) {
  const eq = generateEquation();
  assert.equal(eq.length, 8, `Equation length != 8: ${eq}`);
  const res = validateEquation(eq);
  assert.equal(res.valid, true, `Generated invalid equation: ${eq} (${res.error})`);
}
assert.equal(validateEquation('12+34=45').valid, false);
assert.equal(validateEquation('05+10=15').valid, false);
assert.equal(validateEquation('10/03=03').valid, false);
assert.equal(validateEquation('2+3*4=14').valid, true);
console.log('   OK!');

console.log('4) Testing Waffle (20 waffles)...');
const t0 = Date.now();
for (let i = 0; i < 20; i++) {
  const w = generateWaffle(COMMON_5);
  assert.equal(w.words.length, 6);
  assert.equal(new Set(w.words).size, 6, `Duplicate words in waffle: ${w.words}`);
  const [h0, h2, h4, v0, v2, v4] = w.words;
  assert.equal(h0[0], v0[0]);
  assert.equal(h0[2], v2[0]);
  assert.equal(h0[4], v4[0]);
  assert.equal(h2[0], v0[2]);
  assert.equal(h2[2], v2[2]);
  assert.equal(h2[4], v4[2]);
  assert.equal(h4[0], v0[4]);
  assert.equal(h4[2], v2[4]);
  assert.equal(h4[4], v4[4]);
  assert.equal(isWaffleSolved(w.solution, w.solution), true);
  const solColors = evaluateWaffleColors(w.solution, w.solution);
  for (let c = 0; c < 25; c++) {
    if (!isWaffleHole(c)) assert.equal(solColors[c], 'correct');
  }
  // Ensure initial is scrambled and solvable by having same multiset of letters
  const s1 = w.solution.filter((_, idx) => !isWaffleHole(idx)).sort().join('');
  const s2 = w.initial.filter((_, idx) => !isWaffleHole(idx)).sort().join('');
  assert.equal(s1, s2, 'Waffle letter multiset mismatch');
}
const waffleMs = Date.now() - t0;
console.log(`   OK! (20 waffles generated in ${waffleMs}ms)`);
assert.ok(waffleMs < 2000, `Waffle too slow: ${waffleMs}ms`);

console.log(`5) Testing Snake (${SNAKE_THEMES.length} themed + 25 random grids)...`);
assert.ok(SNAKE_THEMES.length >= 160, `Expected >= 160 snake themes, got ${SNAKE_THEMES.length}`);
for (const theme of SNAKE_THEMES) {
  const p = buildSnakePuzzle(theme);
  const total = p.rows * p.cols;
  const covered = new Set<number>();
  for (const pl of p.placements) {
    assert.equal(pl.cells.length, pl.word.length);
    for (let i = 0; i < pl.cells.length; i++) {
      const cell = pl.cells[i];
      assert.equal(p.letters[cell], pl.word[i]);
      assert.equal(covered.has(cell), false, `Overlapping cell in ${theme.id}`);
      covered.add(cell);
      if (i > 0) assert.equal(areAdjacent8(pl.cells[i - 1], cell, p.cols), true);
    }
    const m = matchSnakeTrace(pl.cells, p, new Set());
    assert.ok(m && m.word === pl.word, `Failed matchSnakeTrace for ${pl.word}`);
  }
  assert.equal(covered.size, total, `Not all cells covered in ${theme.id}`);
}
for (let i = 0; i < 25; i++) {
  const p = buildRandomSnakePuzzle(6, 5, { 4: COMMON_4, 5: COMMON_5, 6: COMMON_6, 7: COMMON_7 });
  const covered = new Set<number>();
  for (const pl of p.placements) {
    for (let j = 0; j < pl.cells.length; j++) {
      covered.add(pl.cells[j]);
      if (j > 0) assert.equal(areAdjacent8(pl.cells[j - 1], pl.cells[j], p.cols), true);
    }
  }
  assert.equal(covered.size, 30);
}
console.log('   OK!');

console.log('6) Checking Ladder themes...');
assert.ok(LADDER_THEMES.length >= 220, `Expected >= 220 ladder themes, got ${LADDER_THEMES.length}`);
for (const lt of LADDER_THEMES) {
  assert.deepEqual(lt.words.map((w) => w.length), [4, 5, 6, 7, 8]);
}
console.log(`   OK! (${LADDER_THEMES.length} themes)`);

console.log('7) Testing Word500 counts...');
const count500 = (g: string, t: string) => {
  const ev = evaluateGuess(g, t);
  return {
    greens: ev.filter((s) => s === 'correct').length,
    yellows: ev.filter((s) => s === 'present').length,
    reds: ev.filter((s) => s === 'absent').length,
  };
};
const c1 = count500('MAMMA', 'AMARE');
assert.deepEqual(c1, { greens: 0, yellows: 3, reds: 2 });
assert.equal(c1.greens + c1.yellows + c1.reds, 5);
const c2 = count500('PALLA', 'LALLA');
assert.deepEqual(c2, { greens: 4, yellows: 0, reds: 1 });
assert.equal(c2.greens + c2.yellows + c2.reds, 5);
const c3 = count500('AMORE', 'AMORE');
assert.deepEqual(c3, { greens: 5, yellows: 0, reds: 0 });
console.log('   OK!');

console.log('8) Testing Weaver (25 puzzles)...');
const tw0 = Date.now();
for (let i = 0; i < 25; i++) {
  const p = generateWeaverPuzzle(COMMON_4);
  assert.equal(p.start.length, 4);
  assert.equal(p.goal.length, 4);
  assert.notEqual(p.start, p.goal);
  assert.ok(p.optimalPath.length >= 4 && p.optimalPath.length <= 6);
  assert.equal(p.optimalPath[0], p.start);
  assert.equal(p.optimalPath[p.optimalPath.length - 1], p.goal);
  for (let j = 1; j < p.optimalPath.length; j++) {
    assert.equal(isOneLetterDiff(p.optimalPath[j - 1], p.optimalPath[j]), true);
  }
}
console.log(`   OK! (25 puzzles generated in ${Date.now() - tw0}ms)`);

console.log('\nALL ENGINE TESTS PASSED 100%!');
