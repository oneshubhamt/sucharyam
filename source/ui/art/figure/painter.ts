/**
 * Draws the figure (PLAN §10): a person in a pose, what they rest on and the soft shadow between them, with
 * an even outline, on one canvas in WebGL2 and with no library. What to draw is worked out before it gets
 * here; each shape is sent to the graphics chip once and moved there.
 */

import { ease, eyeAt } from '../../../core/motion/camera.ts';
import { shoulderShift, type BodyPart, type Mesh, type Person, type PosedPerson } from '../../../core/motion/person.ts';
import { SOLE, SOLE_SHOWS } from '../../../core/motion/shoes.ts';
import { outward } from '../../../core/motion/skeleton.ts';
import { add, apply, axis, dot, mixVec, scale, unit, type Vec } from '../../../core/motion/space.ts';
import { SIDES, type Side, type View } from '../../../domain/figure.ts';
import type { PartId } from '../../../domain/figure-person.ts';
import { MUSCLE_IDS } from '../../../domain/muscles.ts';
import type { Shades, Showing } from '../../../domain/figure-showing.ts';
import { glowOf, type Working } from './glow.ts';
import { GREY, INNER_LINE, LINE, OUTER_LINE, SHOES, colourOf, type Look } from './looks.ts';
import { LANE, LANES } from './lanes.ts';
import { FRAGMENT, MAX_STICKS, VERTEX } from './shaders.ts';

/** Something that stands or lies about the person. */
export interface Piece {
  readonly mesh: Mesh;
  readonly light: string;
  readonly dark?: string;
  /** Its outline. Without one it is drawn bare, with no shadow on it: a seam, a handle. */
  readonly line?: string;
  readonly gives?: number;
  /** Where it has been carried to. */
  readonly at?: Vec;
  /** Of a strap: how each of its places is turned, and where. It lies on the body, and is drawn over it. */
  readonly places?: Float32Array;
  /** Drawn only when seen from this side: a wall. */
  readonly faces?: Vec;
}

/** How warm the muscles are now, on each side: those that work hardest, and those that help. */
export type Heat = Readonly<Record<Side, readonly [number, number]>>;

export interface Scene {
  readonly person: Person;
  readonly posed: PosedPerson;
  readonly look: Look;
  readonly working: Working;
  readonly heat: Heat;
  readonly view: View;
  /** What is in the middle of the picture, and how many centimetres tall the picture is. */
  readonly center: Vec;
  readonly tall: number;
  readonly pieces: readonly Piece[];
  readonly shades: Shades;
  /** Paving underfoot, each slab so long (cm), and how far back it has gone. */
  readonly path?: { readonly slab: number; readonly gone: number };
  readonly tiled: boolean;
  /** Shown as in a mirror, so the other leg works. */
  readonly mirrored: boolean;
  /** On a dark card: the furniture dimmer, and a light line round the person. */
  readonly night: boolean;
  /** Ends the top at this standing height, for sitting and lying. */
  readonly hem: number | null;
  readonly cuffs?: Showing['cuffs'];
  /** What they wear on their feet, if not bare: then the ground is a sole's thickness lower. */
  readonly shoes?: BodyPart | undefined;
  /** Where the working leg began, as a line over everything, so that a movement of a centimetre can be seen. */
  readonly began?: { readonly posed: PosedPerson; readonly side: Side };
  /** The part of the canvas to draw in (left, bottom, width, height, in its own dots); all of it otherwise. */
  readonly port?: readonly [number, number, number, number];
  readonly paper?: string;
}

/** How far each part is set back, and its outline set forward of that, in centimetres, so that cloth lies over skin without a flicker. */
interface Layer {
  readonly back: number;
  readonly fore: number;
  readonly cloth: boolean;
  /** Where the face's picture falls: on the head itself, or on what moves with it. */
  readonly face: 'head' | 'with' | null;
  readonly warms: boolean;
}
const LAYERS: Readonly<Record<PartId | 'shoes', Layer>> = {
  skin: { back: 0.9, fore: 0.2, cloth: false, face: 'head', warms: true },
  eyes: { back: 0.9, fore: 0.3, cloth: false, face: 'with', warms: false },
  shirt: { back: 0, fore: 1.4, cloth: true, face: null, warms: true },
  trousers: { back: 1.3, fore: 0.8, cloth: true, face: null, warms: true },
  hair: { back: 0.9, fore: 0.3, cloth: true, face: 'with', warms: false },
  shoes: { back: 0.5, fore: 0.3, cloth: false, face: null, warms: false },
};

/** How deep the picture is, in centimetres either way: a wall seen from the side runs far back in it. */
const DEPTH = 800;
const FLOOR_HALF = 190;
const SHADOW: Vec = [0.3, 0.22, 0.16];
/** Paving and the gaps between its slabs, by day and by night: quieter than the person, but seen to move. */
const PAVING = { day: ['#ece4d8', '#c9bba8'], night: ['#3b352f', '#5d544a'] } as const;
const BEGAN = [0.06, 0.47, 0.4, 0.9] as const;
const NIGHT_RIM = '#e6d5c0';
const NECK_OPENS = 16;
const STAYS: Float32Array = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
const movedTo = (at: Vec): Float32Array => new Float32Array([1, 0, 0, at[0], 0, 1, 0, at[1], 0, 0, 1, at[2]]);
const FLOOR: Mesh = {
  positions: new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]),
  normals: new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]),
  triangles: new Uint32Array([0, 2, 1, 0, 3, 2]),
};
const dimmed = (hex: string): Vec => {
  const [r, g, b] = colourOf(hex);
  return [r * 0.66, g * 0.64, b * 0.62];
};
const shadeOf = (light: Vec): Vec => [light[0] * 0.8, light[1] * 0.78, light[2] * 0.8];

/** The person's own limbs and trunk as rounded sticks, which the soft shadow is worked out from. */
function sticksOf(person: Person, { frame }: PosedPerson, sole: number): (readonly [Vec, number, Vec, number])[] {
  const { body, trunk, legs, arms } = frame;
  const hips = mixVec(legs.left.at.hip, legs.right.at.hip, 0.5);
  return [
    [hips, 13, trunk.at.ribs, 12],
    [trunk.at.ribs, 13, trunk.at.neck, 9],
    [trunk.at.skull, 8, add(trunk.at.skull, apply(trunk.turn.head, [0, 9, 2])), 9],
    ...SIDES.flatMap((side) => {
      const { at: leg, turn } = legs[side];
      const { at: arm, turn: armTurn } = arms[side];
      // The arm as it is drawn: the shoulder rises with it.
      const shift = shoulderShift(person, frame, side);
      const [shoulder, elbow, wrist] = [add(arm.shoulder, shift), add(arm.elbow, shift), add(arm.wrist, shift)];
      const ofFoot = (x: number, up: number, z: number): Vec => add(leg.ankle, apply(turn.foot, [x * outward(side), up - body.ankleHeight, z]));
      return [
        [leg.hip, 9, leg.knee, 7],
        [leg.knee, 7, leg.ankle, 4.5],
        [ofFoot(0, 2.6 - sole, -4), 3.4, ofFoot(1.5, 1.6 - sole, 14), 2.4],
        [shoulder, 5, elbow, 4],
        [elbow, 4, wrist, 2.6],
        [wrist, 2.6, add(wrist, apply(armTurn.hand, [0, -13, 0])), 1.6],
      ] as const;
    }),
  ];
}

/** How high the trouser legs part, as the body was modelled. */
function crotchOf({ positions }: BodyPart): number {
  let low = Infinity;
  for (let at = 0; at < positions.length; at += 3) if (Math.abs(positions[at] ?? 0) < 0.6) low = Math.min(low, positions[at + 1] ?? 0);
  return low;
}

/** A leg by itself, as the drawing program is told of it. */
const legOf = (side: Side): 1 | 2 => (side === 'left' ? 2 : 1);

interface Sent {
  readonly shape: WebGLVertexArrayObject;
  readonly points: number;
  readonly corners: number;
  /** How far inside the muscles that work, and those that help, each point lies: a number for each lane. */
  readonly glow: readonly [working: WebGLBuffer | null, helping: WebGLBuffer | null];
  /** The muscles its glow was last worked out for. */
  glowing: Working | null;
}

const SHADED = { above: 2, near: 3 } as const;
interface How {
  readonly back?: number;
  readonly fore?: number;
  readonly outline: number;
  readonly line: Vec;
  readonly dark?: Vec | undefined;
  readonly cloth?: boolean;
  readonly face?: Layer['face'];
  readonly warms?: boolean;
  readonly part?: PartId | 'shoes';
  /** What darkens it: the shadow of what is above it, or, on a wall, of what is near. */
  readonly shaded?: keyof typeof SHADED;
  /** One flat colour, with nothing drawn on it. */
  readonly plain?: boolean;
}

export interface Painter {
  draw(scene: Scene): void;
}

/** A painter for this canvas, or null where the browser has no WebGL2. */
export function painterFor(canvas: HTMLCanvasElement): Painter | null {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, stencil: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!(gl instanceof WebGL2RenderingContext)) return null;

  const program = gl.createProgram();
  for (const [kind, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind);
    if (shader === null) return null;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS) !== true) {
    if (gl.isContextLost()) return null;
    const faults = (gl.getAttachedShaders(program) ?? []).map((shader) => gl.getShaderInfoLog(shader) ?? '');
    throw new Error(`The figure's drawing program does not build. ${[...faults, gl.getProgramInfoLog(program) ?? ''].join(' ')}`);
  }
  gl.useProgram(program);

  const places = new Map<string, WebGLUniformLocation | null>();
  const place = (name: string): WebGLUniformLocation | null => {
    const known = places.get(name);
    if (known !== undefined) return known;
    const found = gl.getUniformLocation(program, name);
    places.set(name, found);
    return found;
  };
  const number = (name: string, value: number): void => {
    gl.uniform1f(place(name), value);
  };
  const vector = (name: string, value: readonly number[]): void => {
    if (value.length === 2) gl.uniform2fv(place(name), value);
    else if (value.length === 3) gl.uniform3fv(place(name), value);
    else gl.uniform4fv(place(name), value);
  };
  const boned = (rows: Float32Array, belly: PosedPerson['belly'] = [0, 0]): void => {
    gl.uniform4fv(place('bones'), rows);
    vector('belly', belly);
  };

  const sent = new WeakMap<object, Sent>();
  /** A shape on the graphics chip, sent there the first time it is drawn. */
  const send = (mesh: Mesh & Partial<BodyPart>): Sent => {
    const known = sent.get(mesh);
    if (known !== undefined) return known;
    const shape = gl.createVertexArray();
    gl.bindVertexArray(shape);
    const points = mesh.positions.length / 3;
    const column = (name: string, values: Float32Array | Uint8Array | undefined, width: number, otherwise: readonly number[], fraction = false): WebGLBuffer | null => {
      const at = gl.getAttribLocation(program, name);
      if (at < 0) return null;
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      const all = values ?? new Float32Array(Array.from({ length: points }, () => otherwise).flat());
      gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, width, all instanceof Uint8Array ? gl.UNSIGNED_BYTE : gl.FLOAT, fraction, 0, 0);
      return buffer;
    };
    column('position', mesh.positions, 3, []);
    column('normal', mesh.normals, 3, []);
    column('shading', mesh.shading ?? mesh.normals, 3, []);
    column('boneIds', mesh.boneIds, 4, [0, 0, 0, 0]);
    column('boneWeights', mesh.boneWeights, 4, [1, 0, 0, 0], mesh.boneWeights !== undefined);
    column('trim', mesh.trim, 1, [99]);
    column('full', mesh.full, 1, [-9]);
    const lanes = (name: string): WebGLBuffer | null => column(name, new Uint8Array(points * LANES), LANES, [], true);
    const glow = [lanes('working'), lanes('helping')] as const;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.triangles, gl.STATIC_DRAW);
    const made: Sent = { shape, points, corners: mesh.triangles.length, glow, glowing: null };
    sent.set(mesh, made);
    return made;
  };
  /** Marks each point of the cloth with how far inside the working muscles it lies: of two in one lane, the one it is further inside. */
  const warm = (part: BodyPart, on: Sent, working: Working): void => {
    if (on.glowing === working || part.beneath === undefined) return;
    on.glowing = working;
    for (const [which, buffer] of on.glow.entries()) {
      const amounts = new Uint8Array(on.points * LANES);
      for (const muscle of MUSCLE_IDS) {
        const lies = part.beneath[muscle];
        if (lies === undefined || working.muscles[muscle] !== which + 1) continue;
        for (let point = 0; point < on.points; point += 1) {
          const at = point * LANES + LANE[muscle];
          amounts[at] = Math.max(amounts[at] ?? 0, lies[point] ?? 0);
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, amounts, gl.STATIC_DRAW);
    }
  };

  const pictures = new WeakMap<HTMLImageElement, WebGLTexture>();
  const show = (picture: HTMLImageElement): void => {
    const known = pictures.get(picture);
    if (known !== undefined) {
      gl.bindTexture(gl.TEXTURE_2D, known);
      return;
    }
    const texture = gl.createTexture();
    pictures.set(picture, texture);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  };

  return {
    draw(scene) {
      const { person, posed, look, working, night } = scene;
      const { shape: features } = person;
      const [left, bottom, width, height] = scene.port ?? [0, 0, canvas.width, canvas.height];
      gl.viewport(left, bottom, width, height);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(left, bottom, width, height);
      const paper = scene.paper === undefined ? null : colourOf(scene.paper);
      gl.clearColor(paper?.[0] ?? 0, paper?.[1] ?? 0, paper?.[2] ?? 0, paper === null ? 0 : 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      // The camera, with parallel lines kept parallel.
      const { right, top, toward } = eyeAt(scene.view);
      const mirror = scene.mirrored ? -1 : 1;
      const up = 2 / scene.tall;
      const across = ((up * height) / width) * mirror;
      const { center } = scene;
      const camera = [0, 1, 2].flatMap((along) => [(right[along] ?? 0) * across, (top[along] ?? 0) * up, -(toward[along] ?? 0) / DEPTH, 0]);
      gl.uniformMatrix4fv(place('camera'), false, [...camera, -dot(right, center) * across, -dot(top, center) * up, dot(toward, center) / DEPTH, 1]);
      vector('pixel', [2 / width, 2 / height]);
      vector('toward', toward);
      vector('sun', unit(add(add(scale(right, -0.45 * mirror), [0, 0.7, 0]), scale(toward, 0.75))));
      const [away, near] = scene.mirrored ? [gl.BACK, gl.FRONT] : [gl.FRONT, gl.BACK];

      const line = colourOf(LINE);
      const unitWidth = Math.max(1.15, height / 420);
      number('mirrored', scene.mirrored ? 1 : 0);
      const hips = person.rest.get('left.thigh')?.at[1] ?? 0;
      number('hips', hips);
      number('help', working.help);
      number('stretched', working.stretched ? 1 : 0);
      number('brow', features.joints['left.eye'][1]);
      number('faceDepth', features.face[4]);
      number('near', ease(Math.min(1, Math.max(0, (height / scene.tall - 2) / 7))));
      const sideways = dot(toward, axis(posed.frame.trunk.turn.head, 0));
      number('aside', Math.sign(sideways) * ease(Math.abs(sideways)));
      vector('heat', [...scene.heat.left, ...scene.heat.right]);
      vector('only', [0, 0]);
      vector('lineColour', line);
      vector('skinColour', colourOf(look.skin));
      const [full, pale] = glowOf(working);
      vector('workColour', colourOf(full));
      vector('paleColour', colourOf(pale));
      vector('shadowColour', SHADOW);
      vector('grey', [...colourOf(GREY), look.greying]);
      vector('parting', [features.parting, features.joints['left.eye'][2] - 11, 0, look.parted ? 1 : 0]);
      vector('faceBox', features.face.slice(0, 4));
      vector('ear', features.ear.slice(0, 4));
      vector('earLean', features.ear.slice(4));
      show(look.face);

      /** One pass over a shape: the outline's when it is grown, the colour's when it is not. */
      const pass = (on: Sent, light: readonly number[], how: How, grown: number, back: number, edge = false): void => {
        const plain = grown > 0 || how.plain === true;
        const shirt = how.part === 'shirt';
        gl.bindVertexArray(on.shape);
        vector('flatColour', light.length === 4 ? light : [...light, 1]);
        vector('shadeColour', how.dark ?? shadeOf([light[0] ?? 0, light[1] ?? 0, light[2] ?? 0]));
        number('grow', grown);
        number('edge', edge ? 1 : 0);
        number('back', back / DEPTH);
        number('lined', plain && how.face === 'head' ? 1 + ease(Math.min(1, Math.max(0, (height / scene.tall - 7) / 9))) : 0);
        number('lit', plain ? 0 : 1);
        number('warmed', !plain && how.warms === true ? 1 : 0);
        number('strands', !plain && how.part === 'hair' ? 1 : 0);
        number('faced', plain || how.face === undefined || how.face === null ? 0 : how.face === 'head' ? 1 : 2);
        number('inside', how.cloth === true ? 1 : 0);
        const cutAt = (shirt ? scene.hem : how.part === 'trousers' ? scene.cuffs?.at : null) ?? 0;
        // The outline goes on past the cut by its own width, and so closes round it.
        number('hem', cutAt === 0 || edge ? cutAt : cutAt - (grown * scene.tall) / height);
        number('hemOf', shirt || scene.cuffs === undefined ? 0 : legOf(scene.cuffs.side));
        vector('band', plain ? [0, 0, 0, 0] : shirt ? [...colourOf(look.band), 1.1] : how.part === 'shoes' ? [...colourOf(SHOES.sole), SOLE_SHOWS] : [0, 0, 0, 0]);
        vector('placket', !plain && shirt && look.opens ? [features.joints.neck[1] - NECK_OPENS, 0, 0, 1] : [0, 0, 0, 0]);
        gl.uniform1i(place('ground'), how.shaded === undefined ? 0 : SHADED[how.shaded]);
        gl.drawElements(gl.TRIANGLES, on.corners, gl.UNSIGNED_INT, 0);
      };
      const solid = (mesh: Mesh, light: Vec, how: How): void => {
        const on = send(mesh);
        const { back = 0, fore = 0 } = how;
        gl.enable(gl.CULL_FACE);
        gl.cullFace(away);
        if (how.outline > 0) pass(on, how.line, how, how.outline, back - fore, true);
        if (how.cloth === true) pass(on, light, how, 0, back - fore - 0.12); // the inside of a sleeve
        gl.cullFace(near);
        pass(on, light, how, 0, back);
        gl.disable(gl.CULL_FACE);
      };

      const ground = scene.shoes === undefined ? 0 : -SOLE;
      const own = sticksOf(person, posed, -ground);
      const sticks = [...own, ...scene.shades.sticks].slice(0, MAX_STICKS);
      vector('stick', sticks.flatMap(([from, wide, to, narrow]) => [...from, wide, ...to, narrow]));
      const { pad } = scene.shades;
      vector('pad', pad === undefined ? [0, 0, 0, 0] : [...pad.middle, ...pad.half]);
      vector('padHeight', [pad?.height ?? 0, pad?.blur ?? 1]);

      gl.uniform1i(place('sticks'), sticks.length);
      boned(new Float32Array([FLOOR_HALF, 0, 0, center[0], 0, 1, 0, ground, 0, 0, FLOOR_HALF, center[2]]));
      gl.depthMask(false);
      const floor = send(FLOOR);
      gl.bindVertexArray(floor.shape);
      gl.uniform1i(place('ground'), 1);
      vector('path', scene.path === undefined ? [0, 0] : [scene.path.slab, scene.path.gone]);
      number('tiled', scene.tiled ? 1 : 0);
      const [paving, gaps] = PAVING[night ? 'night' : 'day'];
      vector('pathColour', colourOf(paving));
      vector('gapColour', colourOf(gaps));
      number('grow', 0);
      number('back', 0);
      gl.drawElements(gl.TRIANGLES, floor.corners, gl.UNSIGNED_INT, 0);
      gl.depthMask(true);

      gl.uniform1i(place('sticks'), own.length);
      const tone = night ? dimmed : colourOf;
      for (const piece of scene.pieces) {
        if (piece.faces !== undefined && dot(piece.faces, toward) < 0.02) continue;
        boned(piece.places ?? (piece.at === undefined ? STAYS : movedTo(piece.at)));
        solid(piece.mesh, tone(piece.light), {
          back: piece.places === undefined ? 1 + (piece.gives ?? 0) : 0,
          outline: piece.line === undefined ? 0 : unitWidth * 0.7,
          line: tone(piece.line ?? LINE),
          dark: piece.dark === undefined ? undefined : tone(piece.dark),
          ...(piece.line !== undefined && piece.places === undefined && { shaded: piece.faces === undefined ? 'above' : 'near' }),
        });
      }

      // The person marks the stencil, so that the heavier outline runs round the whole of them and nowhere within.
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.ALWAYS, 1, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      boned(posed.rows(), posed.belly);
      const drawn = [
        ...look.show.map(([id, light, dark]) => ({ id, part: person.parts[id], light, dark, layer: LAYERS[id] })),
        ...(scene.shoes === undefined ? [] : [{ id: 'shoes' as const, part: scene.shoes, light: SHOES.light, dark: SHOES.dark, layer: LAYERS.shoes }]),
      ];
      for (const { id, part, light, dark, layer } of drawn) {
        if (layer.warms) warm(part, send(part), working);
        solid(part, colourOf(light), { ...layer, part: id, dark: colourOf(dark), line, outline: id === 'eyes' ? 0 : INNER_LINE * unitWidth });
      }
      const around = (id: PartId | 'shoes'): How => ({ part: id, line, outline: 0, plain: true });
      // Where the two trouser legs press together neither has an edge, so the line between them is drawn: a line's width of the left one, on what is seen of the right.
      const { trousers } = person.parts;
      const { back } = LAYERS.trousers;
      number('hips', crotchOf(trousers));
      gl.enable(gl.CULL_FACE);
      gl.cullFace(near);
      gl.depthFunc(gl.LEQUAL);
      gl.stencilFunc(gl.ALWAYS, 2, 255);
      vector('only', [legOf('right'), 0]);
      pass(send(trousers), [0, 0, 0, 0], around('trousers'), 0, back);
      gl.stencilFunc(gl.EQUAL, 2, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      vector('only', [legOf('left'), 0]);
      pass(send(trousers), line, around('trousers'), INNER_LINE * 2 * unitWidth, back);
      vector('only', [0, 0]);
      gl.depthFunc(gl.LESS);
      gl.disable(gl.CULL_FACE);
      number('hips', hips);

      gl.stencilFunc(gl.EQUAL, 0, 255);
      const rim = night ? colourOf(NIGHT_RIM) : line;
      for (const { id, part } of drawn) if (id !== 'eyes') pass(send(part), rim, around(id), OUTER_LINE * unitWidth * (night ? 1.15 : 1), 0.6);

      const { began } = scene;
      if (began !== undefined) {
        boned(began.posed.rows(), began.posed.belly);
        const which = legOf(began.side);
        vector('only', [which, 0]);
        gl.disable(gl.DEPTH_TEST);
        gl.clear(gl.STENCIL_BUFFER_BIT);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
        const leg = drawn.filter(({ id }) => id === 'trousers' || id === 'skin');
        for (const { id, part } of leg) pass(send(part), [0, 0, 0, 0], around(id), 0, 0);
        vector('only', [which, 1]);
        for (const { id, part } of leg) pass(send(part), BEGAN, around(id), unitWidth * 1.3, 0);
        gl.enable(gl.DEPTH_TEST);
      }
      gl.disable(gl.STENCIL_TEST);
      gl.disable(gl.SCISSOR_TEST);
    },
  };
}

