import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BODIES } from '../../../../content/bodies.ts';
import { BEHIND, FRONT, eyeAt } from '../../../core/motion/camera.ts';
import { placeFigure } from '../../../core/motion/skeleton.ts';
import { LEVEL } from '../../../core/motion/space.ts';
import { fullPose } from '../../../core/motion/timeline.ts';
import { BODY_IDS, type View } from '../../../domain/figure.ts';
import { MUSCLE_IDS, type MuscleId } from '../../../domain/muscles.ts';
import { FLESH } from './flesh.ts';
import { MUSCLE_AREAS } from './muscle-areas.ts';
import { pictureOf, reachOf, type Part } from './picture.ts';
import { areaOf, edgesOf, fill, hullOf, pathOf, rounded, shadeOf, stationsOf, type Bone, type Outline, type Section } from './tube.ts';

const POST: readonly Bone[] = [{ from: [0, 0, 0], to: [0, 10, 0], turn: LEVEL }];
const ROUND: readonly Section[] = fill([[0, 3, 2, 1], [1, 3, 2, 1]], 0.25);
const SIDEWAYS: View = { yaw: 90, pitch: 0 };
const seenFrom = (view: View): ReturnType<typeof stationsOf> => stationsOf({ sections: ROUND, round: 1 }, POST, eyeAt(view), 1);
const span = (outline: Outline): readonly [number, number] => [Math.min(...outline.map(([x]) => x)), Math.max(...outline.map(([x]) => x))];
const near = (a: readonly number[], b: readonly number[]): void => {
  a.forEach((value, index) => {
    assert.ok(Math.abs(value - (b[index] ?? NaN)) < 1e-6, `${String(a)} is not ${String(b)}`);
  });
};

describe('the outline of a tube', () => {
  it('is as wide as its ovals are from where it is seen', () => {
    near(span(edgesOf(seenFrom(FRONT)).flat()), [-3, 3]);
    // From the figure's left, forward is to the picture's left: the front reaches 2, the back 1.
    near(span(edgesOf(seenFrom(SIDEWAYS)).flat()), [-2, 1]);
  });

  it('fills in between written ovals without going beyond them', () => {
    const filled = fill([[0, 3, 1, 1], [1, 5, 1, 1], [2, 5, 1, 1], [3, 2, 1, 1]], 0.2);
    assert.ok(filled.every(([, wide]) => wide >= 2 - 1e-9 && wide <= 5 + 1e-9));
    assert.deepEqual([filled[0]?.[0], filled.at(-1)?.[0]], [0, 3]);
    assert.ok(rounded(filled, 0.1, 0.1).every(([at], index, all) => index === 0 || at > (all[index - 1]?.[0] ?? 0)));
  });

  it('shows an area only where it faces the viewer, and at both edges when it reaches round behind', () => {
    const front = [[0, 60, 120], [1, 60, 120]] as const;
    assert.equal(areaOf(seenFrom(FRONT), front).length, 1);
    assert.equal(areaOf(seenFrom(BEHIND), front).length, 0);
    const wrapped = [[0, -210, 30], [1, -210, 30]] as const;
    assert.equal(areaOf(seenFrom(FRONT), wrapped).length, 2);
    assert.equal(areaOf(seenFrom(BEHIND), wrapped).length, 1);
  });

  it('shades the side turned from the light', () => {
    const [shade] = shadeOf(seenFrom(FRONT), [-1, 0, 0]);
    assert.ok(shade !== undefined && span(shade)[0] > 0);
  });

  it('draws a smooth closed path, and a hull with no dents', () => {
    assert.match(pathOf([[0, 0], [1, 0], [1, 1]]), /^M0 0(?:c-?\d+ -?\d+ -?\d+ -?\d+ -?\d+ -?\d+){3}Z$/u);
    assert.equal(hullOf([[0, 0], [2, 0], [2, 2], [0, 2], [1, 1]]).length, 4);
  });
});

const standing = (id: 'female' | 'male', view: View, muscle?: MuscleId): readonly Part[] =>
  pictureOf({ frame: placeFigure(BODIES[id], fullPose({ both: { 'shoulder.abduct': 16 } })), eye: eyeAt(view), highlights: muscle === undefined ? {} : { [muscle]: 'primary' } });
const lit = (parts: readonly Part[]): string => parts.flatMap(({ marks }) => marks.filter(({ tone }) => tone === 'primary')).map(({ path }) => path).join('');

describe('the simple drawing', () => {
  it('draws every part from every side without a broken number, both hands and feet always there', () => {
    for (const id of BODY_IDS) {
      for (let yaw = -180; yaw < 180; yaw += 15) {
        const parts = standing(id, { yaw, pitch: 8 });
        assert.deepEqual(parts.map((part) => part.id).sort(), ['arm-left', 'arm-right', 'leg-left', 'leg-right', 'trunk']);
        const paths = parts.flatMap(({ marks }) => marks.map(({ path }) => path));
        assert.ok(paths.every((path) => !path.includes('NaN') && !path.includes('Infinity')));
        for (const part of parts) assert.equal(new Set(part.marks.map((mark) => mark.id)).size, part.marks.length, `${part.id} names a mark twice`);
        const [, , width, height] = reachOf([parts]);
        assert.ok(width > 300 && width < 1100 && height > 1500 && height < 1950, `${id} at ${String(yaw)}: ${String(width)} by ${String(height)}`);
      }
    }
  });

  it('can light every muscle, from in front or from behind, on both bodies', () => {
    for (const id of BODY_IDS) {
      assert.equal(lit(standing(id, FRONT)), '');
      for (const muscle of MUSCLE_IDS) assert.ok(lit(standing(id, FRONT, muscle)) + lit(standing(id, BEHIND, muscle)) !== '', `${muscle} on the ${id} body`);
    }
    assert.ok(lit(standing('female', FRONT, 'vastus-medialis')) !== '' && lit(standing('female', BEHIND, 'vastus-medialis')) === '');
    assert.ok(lit(standing('male', BEHIND, 'gastrocnemius')) !== '');
  });

  it('writes its ovals and areas in order along each part', () => {
    for (const id of BODY_IDS) {
      const { bun, ...tubes } = FLESH[id];
      assert.equal(typeof bun, 'boolean');
      for (const [name, sections] of Object.entries(tubes)) assert.ok(sections.every(([at], index) => index === 0 || at > (sections[index - 1]?.[0] ?? 0)), `${id} ${name}`);
    }
    for (const muscle of MUSCLE_IDS) {
      for (const { area } of MUSCLE_AREAS[muscle]) assert.ok(area.every(([at, from, to], index) => from < to && (index === 0 || at > (area[index - 1]?.[0] ?? 0))), muscle);
    }
  });
});
