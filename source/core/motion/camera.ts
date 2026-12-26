/**
 * The camera (PLAN §10): it stands round the figure at a distance that keeps parallel lines parallel, so
 * a limb is the same length wherever it points. It can travel, by the shorter way round, from one view to
 * another: from the muscle figure to the exercise, as one shot.
 */

import type { View } from '../../domain/figure.ts';
import type { Freedom } from '../../domain/figure-showing.ts';
import { add, clamp, cross, dot, mix, radians, scale, subtract, type Vec } from './space.ts';

export const FRONT: View = { yaw: 0, pitch: 0 };
export const BEHIND: View = { yaw: 180, pitch: 0 };

/** The directions, in the figure's space, of the picture's right, its top, and toward the viewer. */
export interface Eye {
  readonly right: Vec;
  readonly top: Vec;
  readonly toward: Vec;
}

export function eyeAt(view: View): Eye {
  const yaw = radians(view.yaw);
  const pitch = radians(view.pitch);
  const right: Vec = [Math.cos(yaw), 0, -Math.sin(yaw)];
  const toward: Vec = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
  return { right, top: cross(toward, right), toward };
}

/** Starting and stopping gently: no speed at either end. */
export const ease = (t: number): number => t * t * t * (10 - 15 * t + 6 * t * t);

/** The view part of the way (`t`, 0 to 1) along the camera's path. */
export function viewBetween(from: View, to: View, t: number): View {
  const turn = ((((to.yaw - from.yaw) % 360) + 540) % 360) - 180;
  const eased = ease(clamp(t, 0, 1));
  return { yaw: from.yaw + turn * eased, pitch: mix(from.pitch, to.pitch, eased) };
}

/** The camera as someone has moved it from the exercise's own view: nearer (`zoom`), and aside by parts of the picture's width and height. */
export interface Camera extends View {
  readonly zoom: number;
  readonly x: number;
  readonly y: number;
}

/** Nobody gets lost: never under the floor or over the top, never smaller than the whole, nor so near that nothing can be told apart. */
export const FREE: Freedom = { pitch: [0, 62] };
const NEAREST = 5;
/** Dragging across the whole picture turns it this far, in degrees. */
const TURN_ACROSS = 200;

export const homeOf = ({ yaw, pitch }: View): Camera => ({ yaw, pitch, zoom: 1, x: 0, y: 0 });

/** The camera kept within its freedom, and the middle of the picture inside the whole. */
export function keptWithin(camera: Camera, freedom: Freedom): Camera {
  const zoom = clamp(camera.zoom, 1, NEAREST);
  const room = (1 - 1 / zoom) / 2;
  const round = ((((camera.yaw + 180) % 360) + 360) % 360) - 180;
  return {
    yaw: freedom.yaw === undefined ? round : clamp(camera.yaw, ...freedom.yaw),
    pitch: clamp(camera.pitch, ...freedom.pitch),
    zoom,
    x: clamp(camera.x, -room, room),
    y: clamp(camera.y, -room, room),
  };
}

/** Turned and tilted by a drag, given as parts of the picture's width. */
export const turned = (camera: Camera, across: number, down: number, freedom: Freedom): Camera =>
  keptWithin({ ...camera, yaw: camera.yaw - across * TURN_ACROSS, pitch: camera.pitch + (down * TURN_ACROSS) / 2 }, freedom);

export const turnedBy = (camera: Camera, degrees: number, freedom: Freedom): Camera => turned(camera, degrees / TURN_ACROSS, 0, freedom);

/** Nearer or farther, keeping what is under a point (from the middle, -0.5 to 0.5, right and down) where it is. */
export function zoomed(camera: Camera, by: number, [right, down]: readonly [number, number], freedom: Freedom): Camera {
  const zoom = clamp(camera.zoom * by, 1, NEAREST);
  const gained = 1 / camera.zoom - 1 / zoom;
  return keptWithin({ ...camera, zoom, x: camera.x + right * gained, y: camera.y + down * gained }, freedom);
}

export const moved = (camera: Camera, across: number, down: number, freedom: Freedom): Camera =>
  keptWithin({ ...camera, x: camera.x - across / camera.zoom, y: camera.y - down / camera.zoom }, freedom);

export const isHome = (camera: Camera, home: View): boolean =>
  Math.abs(camera.yaw - home.yaw) < 0.5 && Math.abs(camera.pitch - home.pitch) < 0.5 && camera.zoom < 1.005 && Math.abs(camera.x) + Math.abs(camera.y) < 0.002;

/** Part of the way (`t`, 0 to 1) from one camera to another; where the view may not pass all the way round, it goes back the way it came. */
export function cameraBetween(from: Camera, to: Camera, t: number, freedom: Freedom): Camera {
  const eased = ease(clamp(t, 0, 1));
  const view = freedom.yaw === undefined ? viewBetween(from, to, t) : { yaw: mix(from.yaw, to.yaw, eased), pitch: mix(from.pitch, to.pitch, eased) };
  const zoom = Math.exp(mix(Math.log(from.zoom), Math.log(to.zoom), eased));
  return keptWithin({ ...view, zoom, x: mix(from.x, to.x, eased), y: mix(from.y, to.y, eased) }, freedom);
}

/** What a picture holds: the point in its middle, and how many centimetres tall it is. */
export interface Framing {
  readonly center: Vec;
  readonly tall: number;
}

/**
 * The picture, `aspect` times as wide as it is tall, that holds every point with a little room round them. What is in it stands
 * aside from the `clear` part of its width, on the right or, below 0, on the left, as far as there is room on the other side.
 */
export function framed(points: readonly Vec[], view: View, aspect: number, room = 1.12, clear = 0): Framing {
  const { right, top, toward } = eyeAt(view);
  const along = (axis: Vec): { readonly middle: number; readonly size: number } => {
    const at = points.map((point) => dot(axis, point));
    const [least, most] = [Math.min(...at), Math.max(...at)];
    return { middle: (least + most) / 2, size: most - least };
  };
  const [x, y, z] = [along(right), along(top), along(toward)];
  const tall = Math.max(y.size, x.size / aspect) * room;
  // What is free on either side, and how much of it may be given up on the other one.
  const free = (tall * aspect - x.size) / 2;
  const aside = Math.max(0, Math.min(Math.abs(clear) * tall * aspect - free, free - ((room - 1) / 2) * x.size));
  return {
    center: add(add(scale(right, x.middle + Math.sign(clear) * aside), scale(top, y.middle)), scale(toward, z.middle)),
    tall,
  };
}

/** The same picture as someone's camera has it: nearer, and aside. */
export function framedBy({ center, tall }: Framing, camera: Camera, aspect: number, mirrored: boolean): Framing {
  const { right, top } = eyeAt(camera);
  const across = camera.x * tall * aspect * (mirrored ? -1 : 1);
  return { center: add(center, add(scale(right, across), scale(top, -camera.y * tall))), tall: tall / camera.zoom };
}

/** Where a point is in the picture: from its middle, right and down, in parts of its height. */
export function pictured(point: Vec, view: View, { center, tall }: Framing, mirrored: boolean): readonly [right: number, down: number] {
  const { right, top } = eyeAt(view);
  const from = subtract(point, center);
  return [(dot(right, from) / tall) * (mirrored ? -1 : 1), -dot(top, from) / tall];
}
