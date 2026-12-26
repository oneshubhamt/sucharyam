/**
 * The figure's two small programs for the graphics chip (WebGL2). The first moves each point of the body
 * with its bones; the second colours it in two flat tones, as in a calm illustration, and draws on it what
 * is only drawn: the face, a hem, strands of hair, the glow of a working muscle.
 */

import { BELLY } from '../../../core/motion/person.ts';

/** The most bones a body may have, and the most rounded sticks the contact shadow is worked out from. */
export const MAX_BONES = 73;
export const MAX_STICKS = 26;

export const VERTEX = `#version 300 es
precision highp float;
in vec3 position, normal, shading;
in vec4 boneIds, boneWeights;
in vec4 working, helping;
in float trim, full;
uniform vec4 bones[${String(MAX_BONES * 3)}];
uniform mat4 camera;
uniform vec4 heat;
uniform vec2 pixel, belly;
uniform float hips, grow, lined, back;
out vec3 vPlace, vModel, vNormal, vShading, vModelNormal;
out vec4 vWorking, vHelping;
out vec2 vHeat, vScreen;
out float vTrim, vFull, vLeft, vLeg, vLine;
void main() {
  ivec4 b = ivec4(boneIds) * 3;
  vec4 w = boneWeights;
  vec4 r0 = bones[b.x] * w.x + bones[b.y] * w.y + bones[b.z] * w.z + bones[b.w] * w.w;
  vec4 r1 = bones[b.x + 1] * w.x + bones[b.y + 1] * w.y + bones[b.z + 1] * w.z + bones[b.w + 1] * w.w;
  vec4 r2 = bones[b.x + 2] * w.x + bones[b.y + 2] * w.y + bones[b.z + 2] * w.z + bones[b.w + 2] * w.w;
  vec4 at = vec4(position, 1.);
  if (belly.y > 0.) { // the breath, as in core/motion/person.ts
    vec2 off = vec2(position.x / ${BELLY.across.toFixed(1)}, (position.y - belly.x) / ${BELLY.along.toFixed(1)});
    at.z += belly.y * exp(-dot(off, off)) * smoothstep(0., ${BELLY.front.toFixed(1)}, position.z);
  }
  vPlace = vec3(dot(r0, at), dot(r1, at), dot(r2, at));
  mat3 turn = transpose(mat3(r0.xyz, r1.xyz, r2.xyz));
  vNormal = normalize(turn * normal);
  vShading = normalize(turn * shading);
  gl_Position = camera * vec4(vPlace, 1.);
  gl_Position.z += back;
  vLine = 1.;
  if (grow > 0.) { // the outline: the same body, a little larger, behind; on a face it thins toward the middle
    vec2 away = (camera * vec4(vNormal, 0.)).xy;
    float width = 1.;
    if (lined > 0.) width = mix(min(trim * 2., 1.) * (lined - 1.), 1., smoothstep(.6, 1., trim));
    else if (full > -5.) width = smoothstep(.4, 1.6, full); // and hair has none where it begins
    vLine = width;
    gl_Position.xy += normalize(away / pixel + 1e-6) * grow * width * pixel;
  }
  vModel = position;
  vModelNormal = normal;
  vWorking = working;
  vHelping = helping;
  vTrim = trim;
  vFull = full;
  vLeft = smoothstep(-1., 1., position.x);
  vHeat = mix(heat.zw, heat.xy, vLeft);
  vLeg = position.y < hips ? 1. : 0.;
  vScreen = gl_Position.xy;
}`;

/** Half how wide the path is, in centimetres. */
const PATH_HALF = 42;
/** And how wide a floor tile is: one joint runs under the middle of the body. */
const TILE = 40;

export const FRAGMENT = `#version 300 es
precision highp float;
#define PATH_HALF ${String(PATH_HALF)}.
#define TILE ${String(TILE)}.
in vec3 vPlace, vModel, vNormal, vShading, vModelNormal;
in vec4 vWorking, vHelping;
in vec2 vHeat, vScreen;
in float vTrim, vFull, vLeft, vLeg, vLine;
out vec4 colour;

uniform vec4 flatColour;
uniform vec3 shadeColour, sun, skinColour, lineColour, workColour, paleColour, shadowColour;
uniform float lit, inside, mirrored, help, edge;
uniform vec3 toward;
uniform vec2 only;
uniform int ground, sticks;
uniform vec2 path;
uniform float tiled;
uniform vec3 pathColour, gapColour;
uniform vec4 stick[${String(MAX_STICKS * 2)}];
uniform vec4 pad;
uniform vec2 padHeight;
uniform float hem, hemOf;
uniform vec4 band, placket;
uniform float warmed, stretched;
uniform float strands, brow, near;
uniform vec4 grey, parting;
uniform float faced, faceDepth, aside;
uniform vec4 faceBox, ear;
uniform vec2 earLean;
uniform sampler2D face;

vec3 light, dark; // the two tones of this point

void both(vec3 toLight, vec3 toDark, float part) { light = mix(light, toLight, part); dark = mix(dark, toDark, part); }

/** How much of the light from above the body keeps from a point: a soft patch under each limb, darkest where it touches. */
float shadowAt(vec3 q) {
  float open = 1.;
  for (int i = 0; i < sticks; i++) {
    vec4 a = stick[2 * i], b = stick[2 * i + 1];
    vec2 along = b.xz - a.xz;
    float t = clamp(dot(q.xz - a.xz, along) / max(dot(along, along), 1e-4), 0., 1.);
    vec3 nearest = mix(a.xyz, b.xyz, t);
    float r = mix(a.w, b.w, t), height = nearest.y - q.y - r;
    if (height < -r) continue;
    height = max(height, 0.);
    float d = length(q.xz - nearest.xz);
    open *= 1. - exp(-height / 18.) * (1. - smoothstep(0., 1.25, d / (r * 1.25 + height * .45 + 2.5))) * .75;
    open *= 1. - exp(-height / 2.2) * (1. - smoothstep(.6, 1.25, d / (r + 2.2))) * .62;
  }
  if (pad.z > 0. && padHeight.x > q.y + 1.) {
    vec2 out_ = abs(q.xz - pad.xy) - pad.zw;
    open *= 1. - (1. - smoothstep(-padHeight.y, padHeight.y * .7, max(out_.x, out_.y))) * .5;
  }
  return 1. - open;
}

/** And how much a limb that touches a wall, or nearly, darkens it there, a little below where it is. */
float touchAt(vec3 q) {
  float near = 9.;
  for (int i = 0; i < sticks; i++) {
    vec4 a = stick[2 * i], b = stick[2 * i + 1];
    vec3 along = b.xyz - a.xyz, from = q + vec3(0., 1.2, 0.) - a.xyz;
    float t = clamp(dot(from, along) / max(dot(along, along), 1e-4), 0., 1.);
    near = min(near, length(from - along * t) - mix(a.w, b.w, t));
  }
  return 1. - smoothstep(0., 6., near);
}

float most(vec4 v) { return max(max(v.x, v.y), max(v.z, v.w)); }

/**
 * How much of the glow is on a point, and how strong a yellow it is there: those of the muscle it lies furthest
 * inside. A lane's number is how far inside: a half on the muscle's edge, one from 4 cm in. The glow fades over
 * the 2 cm about that edge, and a paler line is left where two that are lit meet, so that each keeps its shape.
 * Muscles that are stretched are one shape, which spreads from its middle to its edge as the pull grows.
 */
vec2 glowAt() {
  vec4 all_ = max(vWorking, vHelping);
  float first = most(all_), second = most(all_ - step(first, all_) * 9.);
  float hardest = most(vWorking), helper = most(vHelping);
  if (stretched > 0.) {
    float edge = mix(.95, .5, vHeat.x);
    return vec2(smoothstep(edge - .14, edge + .14, hardest) * smoothstep(0., .25, vHeat.x), 1.);
  }
  float warm = hardest >= helper ? vHeat.x : vHeat.y * help;
  float there = smoothstep(.38, .62, first) * mix(.22, 1., smoothstep(.0, .2, first - max(second, 0.)));
  return vec2(there * smoothstep(0., .45, warm), warm);
}

void drawCloth(float trim) {
  if (band.w > 0.) both(band.rgb, band.rgb * .84, 1. - smoothstep(band.w - .10, band.w + .10, trim));
  if (placket.w > 0. && vModelNormal.z > .2) { // the short opening at the neck
    float x = abs(vModel.x), y = vModel.y - placket.x, edge = max(fwidth(vModel.x), .04);
    both(band.rgb, band.rgb * .84, (1. - smoothstep(1.1 - edge, 1.1 + edge, x)) * smoothstep(-edge, edge, y));
    both(band.rgb * .66, band.rgb * .6, (1. - smoothstep(.05, .05 + edge, x)) * step(1.3, y));
  }
  if (warmed > 0.) { // a working muscle warms the cloth over it, mixed as light mixes, so blue or green cloth does not turn it to mud
    vec2 glow = glowAt();
    float a = glow.x;
    vec3 yellow = mix(paleColour, workColour, smoothstep(.45, .95, glow.y)), gold = yellow * yellow;
    light = sqrt(mix(light * light, gold, a * .80));
    dark = sqrt(mix(dark * dark, gold * .66, a * .78));
  }
}

/** One set of locks of hair: tapered strands, each beginning and ending where chance puts it. */
float strandsAt(float across, float seed) {
  float k = floor(across), fine = fwidth(across);
  vec3 chance = fract(sin(vec3(k * 12.99, k * 7.13, k * 3.71) + seed) * 43758.55);
  float t = (vFull - .4 - 6. * chance.x) / (3. + 6. * chance.y), wide = .34 * chance.z * smoothstep(0., .35, t) * smoothstep(1., .5, t);
  return (1. - smoothstep(wide, wide + fine * 1.2, abs(fract(across) - .5))) * smoothstep(0., .08, wide) * (1. - smoothstep(.3, .7, fine));
}

/** Hair: soft at the hairline, with a sheen where it is round, and strands that lie as it is combed. */
void drawHair() {
  float lock = vTrim * 1.8;
  float shine = dot(normalize(vShading), sun);
  both(grey.rgb, grey.rgb * .80, grey.w * (1. - smoothstep(-1., 6., vModel.y - brow + 1.5 * sin(lock * 2.7))) * (1. - smoothstep(2.5, 7., vFull)));
  vec3 bright = light + (1. - light) * mix(.13, .30, step(.4, light.g));
  both(bright, bright * .8, .55 * smoothstep(mix(.82, .66, near), .88, shine + near * (1. - smoothstep(9., 14., vFull)) * (.09 * sin(lock * 3.1) + .05 * sin(lock * 7.3))));
  float long_ = near * parting.w; // strands show on long hair only
  both(dark, dark * .85, .42 * long_ * strandsAt(lock * .9 + .3, 1.7));
  both(bright, mix(dark, bright, .5), .75 * long_ * strandsAt(lock * .7, 4.2));
  float thick = smoothstep(.02, .34 + .06 * sin(lock * 9.) + .03 * sin(lock * 23.), vFull);
  float root = .30 * smoothstep(0., .3, vFull);
  both(mix(skinColour, light, root), mix(skinColour * .87, dark, root), 1. - thick);
  if (parting.w > 0.) {
    float line = 1. - smoothstep(.05, .05 + max(fwidth(vModel.x), .05), abs(vModel.x - parting.x));
    both(skinColour * .92, skinColour * .80, line * smoothstep(parting.y, parting.y + 3., vModel.z) * step(brow + 4., vModel.y) * .8);
  }
}

/**
 * The picture holds the face, 16 cm wide, and beside it one ear, which reaches this many of its half sizes. Above the
 * ear is the face once more, a quarter of the size and drawn broader: what is seen of it when the whole person is small.
 */
const float FACE_WIDE = 16., EAR_REACH = 1.45, SMALL = .25, SMALL_LEFT = 16.25;
void drawFace() {
  // Seen from the side, the eyes look a little toward the viewer, or only their whites would show.
  float glance = faced > 1.5 ? aside * .6 : 0.;
  vec2 u = (vModel.xy - vec2(glance, 0.) - faceBox.xy) / faceBox.zw;
  float there = smoothstep(-.05, .25, faced > 1.5 ? 1. : vModelNormal.z) * smoothstep(faceDepth, faceDepth + 2.5, vModel.z);
  bool onFace = u.x > 0. && u.x < FACE_WIDE / faceBox.z && u.y > 0. && u.y < 1. && vModel.z > faceDepth;
  if (faced < 1.5 && abs(vModel.x) > earLean.y) {
    vec2 q = vec2(vModel.z - ear.y, vModel.y - ear.x);
    q = vec2(cos(earLean.x) * q.x - sin(earLean.x) * q.y, sin(earLean.x) * q.x + cos(earLean.x) * q.y) / vec2(ear.w, ear.z) / EAR_REACH;
    if (max(abs(q.x), abs(q.y)) < 1.) {
      float wide = faceBox.z - FACE_WIDE;
      u = vec2(FACE_WIDE + (q.x * .5 + .5) * wide, (q.y * .5 + .5) * wide * ear.z / ear.w) / faceBox.zw;
      there = smoothstep(.15, .5, abs(vModelNormal.x));
      onFace = true;
    }
  }
  if (onFace) {
    vec4 q = texture(face, u);
    if (near < 1. && u.x < FACE_WIDE / faceBox.z) q = mix(texture(face, vec2(SMALL_LEFT / faceBox.z + u.x * SMALL, 1. - SMALL + u.y * SMALL), -1.), q, near);
    if (q.a > 0.) both(q.rgb / q.a, q.rgb / q.a * .88, q.a * there);
  }
}

/** A path of slabs under whoever walks: it fades away ahead and behind, so nothing comes or goes at an end. */
vec4 pathAt() {
  if (tiled > 0.) {
    vec2 joint = abs(fract(vPlace.xz / TILE + .5) - .5) * TILE, fine = fwidth(vPlace.xz);
    vec2 line = 1. - smoothstep(vec2(.35), .35 + fine * 1.2, joint);
    float there = max(line.x, line.y) * (1. - smoothstep(45., 105., length(vPlace.xz))) * smoothstep(1., .8, abs(vScreen.x)) * smoothstep(1., .8, abs(vScreen.y));
    return vec4(gapColour * there, there) * .7;
  }
  if (path.x == 0.) return vec4(0.);
  float slab = (vPlace.z + path.y) / path.x + .5;
  float along = abs(fract(slab) - .5) * path.x, across = PATH_HALF - abs(vPlace.x);
  float fineZ = fwidth(vPlace.z), fineX = fwidth(vPlace.x);
  float gap = max(1. - smoothstep(.7, .7 + fineZ, path.x * .5 - along), 1. - smoothstep(.7, .7 + fineX, across));
  float there = smoothstep(-fineX, 0., across) * (1. - smoothstep(60., 125., abs(vPlace.z)));
  return vec4(mix(pathColour, gapColour, gap) * there, there);
}

void main() {
  if (vFull > -5. && vFull < .03) discard; // the edge of the hair, where it goes down into the skin
  if (edge > 0. && (vLine < .02 || dot(normalize(vNormal), toward) > .35)) discard; // an outline is of what turns away: not of a small fold in cloth that faces the viewer
  if (only.x > 0. && ((only.x > 1.5 ? vLeft : 1. - vLeft) < .5 || vLeg < .5 || only.y * .45 > fract(vModel.y / 4.))) discard; // where one leg began, its line in dashes
  if (ground == 1) {
    float a = shadowAt(vPlace) * .42 * smoothstep(1., .88, abs(vScreen.x)) * smoothstep(1., .88, abs(vScreen.y));
    vec4 paving = pathAt();
    if (a + paving.a < .004) discard;
    colour = vec4(shadowColour * a, a) + paving * (1. - a);
    return;
  }
  float trim = vTrim;
  if (hem > 0. && vModel.y < hem + 20. && (hemOf == 0. || (hemOf > 1.5 ? vLeft : 1. - vLeft) > .5)) { // a top cut short for sitting and lying, or trousers over a heel that rests on the floor
    if (vModel.y < hem) discard;
    trim = min(trim, vModel.y - hem);
  }
  light = flatColour.rgb;
  dark = shadeColour;
  drawCloth(trim);
  if (strands > 0.) drawHair();
  if (faced > 0.) drawFace();
  if (lit > 0.) {
    float s = dot(normalize(vShading), sun) * .5 + .5, edge = max(fwidth(s) * 1.2, faced == 1. ? .028 + .03 * smoothstep(-9., -6., vModel.y - brow) : .028);
    if (inside > 0. && gl_FrontFacing == (mirrored > 0.)) light = mix(dark, light, .45);
    else light = mix(dark, light, smoothstep(.43 - edge, .43 + edge, s));
    if (ground == 2) light = mix(light, shadowColour, shadowAt(vPlace) * .42 * smoothstep(.55, .95, vNormal.y));
    if (ground == 3) light = mix(light, shadowColour, touchAt(vPlace) * .6);
  }
  colour = vec4(light * flatColour.a, flatColour.a);
}`;
