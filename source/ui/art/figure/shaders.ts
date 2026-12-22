/**
 * The figure's two small programs for the graphics chip (WebGL2). The first moves each point of the body
 * with its bones; the second colours it in two flat tones, as in a calm illustration, and draws on it what
 * is only drawn: the face, a hem, strands of hair, the glow of a working muscle, the muscle map.
 */

/** The most bones a body may have, and the most rounded sticks the contact shadow is worked out from. */
export const MAX_BONES = 70;
export const MAX_STICKS = 26;

export const VERTEX = `#version 300 es
precision highp float;
in vec3 position, normal, shading;
in vec2 map;
in vec4 boneIds, boneWeights;
in vec2 glow;
in float trim, worn;
uniform vec4 bones[${String(MAX_BONES * 3)}];
uniform mat4 camera;
uniform vec4 heat;
uniform vec2 pixel;
uniform float hips, grow, lined, back;
out vec3 vPlace, vModel, vNormal, vShading, vModelNormal;
out vec2 vMap, vGlow, vHeat, vScreen;
out float vTrim, vWorn, vLeft, vLeg;
void main() {
  ivec4 b = ivec4(boneIds) * 3;
  vec4 w = boneWeights;
  vec4 r0 = bones[b.x] * w.x + bones[b.y] * w.y + bones[b.z] * w.z + bones[b.w] * w.w;
  vec4 r1 = bones[b.x + 1] * w.x + bones[b.y + 1] * w.y + bones[b.z + 1] * w.z + bones[b.w + 1] * w.w;
  vec4 r2 = bones[b.x + 2] * w.x + bones[b.y + 2] * w.y + bones[b.z + 2] * w.z + bones[b.w + 2] * w.w;
  vec4 at = vec4(position, 1.);
  vPlace = vec3(dot(r0, at), dot(r1, at), dot(r2, at));
  mat3 turn = transpose(mat3(r0.xyz, r1.xyz, r2.xyz));
  vNormal = normalize(turn * normal);
  vShading = normalize(turn * shading);
  gl_Position = camera * vec4(vPlace, 1.);
  gl_Position.z += back;
  if (grow > 0.) { // the outline: the same body, a little larger, behind; on a face it thins toward the middle
    vec2 away = (camera * vec4(vNormal, 0.)).xy;
    float width = lined > 0. ? mix(min(trim * 2., 1.) * (lined - 1.), 1., smoothstep(.6, 1., trim)) : 1.;
    gl_Position.xy += normalize(away / pixel + 1e-6) * grow * width * pixel;
  }
  vModel = position;
  vModelNormal = normal;
  vMap = map;
  vGlow = glow;
  vTrim = trim;
  vWorn = worn;
  vLeft = smoothstep(-1., 1., position.x);
  vHeat = mix(heat.zw, heat.xy, vLeft);
  vLeg = position.y < hips ? 1. : 0.;
  vScreen = gl_Position.xy;
}`;

export const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vPlace, vModel, vNormal, vShading, vModelNormal;
in vec2 vMap, vGlow, vHeat, vScreen;
in float vTrim, vWorn, vLeft, vLeg;
out vec4 colour;

uniform vec4 flatColour;
uniform vec3 shadeColour, sun, skinColour, lineColour, workColour, helpColour, shadowColour;
uniform float lit, inside, mirrored, help;
uniform vec2 only;
uniform int ground, sticks;
uniform vec4 stick[${String(MAX_STICKS * 2)}];
uniform vec4 pad;
uniform vec2 padHeight;
uniform float hem;
uniform vec4 band, placket;
uniform float warmed;
uniform float strands, brow;
uniform vec4 grey, parting;
uniform float faced, faceDepth;
uniform vec4 faceBox, ear;
uniform vec2 earLean;
uniform sampler2D face, mapColours, mapWork, mapRelief;
uniform float mapped, clothed, waist;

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
    open *= 1. - exp(-height / 2.2) * (1. - smoothstep(.55, 1.15, d / (r + 1.2))) * .45;
  }
  if (pad.z > 0. && padHeight.x > q.y + 1.) {
    vec2 out_ = abs(q.xz - pad.xy) - pad.zw;
    open *= 1. - (1. - smoothstep(-padHeight.y, padHeight.y * .7, max(out_.x, out_.y))) * .5;
  }
  return 1. - open;
}

/** The detailed look: the drawn muscles in three flat tones with their relief and fibres, under the plain top and shorts when worn. */
void drawMap() {
  float edge = max(fwidth(vWorn), .05);
  float cloth = smoothstep(-edge, edge, vWorn) * clothed;
  float calm = max(cloth, smoothstep(0., 2., vModel.y - faceBox.y));
  vec3 relief = texture(mapRelief, vMap).xyz;
  vec2 slope = (relief.xy * 255. - 128.) * (1024. / 1100.) * .85 * (1. - calm);
  vec3 px = dFdx(vPlace), py = dFdy(vPlace), base = normalize(mix(vNormal, vShading, calm));
  vec3 r1 = cross(py, base), r2 = cross(base, px);
  float d = dot(px, r1);
  vec3 n = normalize(max(abs(d), 1e-9) * base - (dot(slope, dFdx(vMap)) * r1 + dot(slope, dFdy(vMap)) * r2) * sign(d));

  vec4 drawn = texture(mapColours, vMap);
  vec2 work = texture(mapWork, vMap).rg * vHeat;
  vec3 warm = help > .95 ? workColour : mix(helpColour, workColour, clamp(work.x * 1.5, 0., 1.));
  float working = max(work.x, work.y);
  vec3 c = mix(drawn.rgb, warm, working * .94);
  float close = 1. - smoothstep(.07, .13, length(vec2(length(dFdx(vPlace)), length(dFdy(vPlace)))) * .7);
  c *= 1. - relief.z * .17 * close * (1. - cloth);
  c = mix(c, mix(vec3(.70, .655, .605), warm, working * .60), cloth * (vModel.y > waist && vModelNormal.z > -.2 ? .93 : .80));
  float seam = (1. - smoothstep(.10, .10 + edge * 1.6, abs(vWorn - .14))) * clothed;
  float high = max(fwidth(vModel.y), .05);
  seam = max(seam, cloth * (1. - smoothstep(.09, .09 + high * 1.4, abs(vModel.y - waist))));
  c = mix(c, vec3(.42, .36, .32), seam * .62);

  float s = dot(n, sun) * .5 + .5, even = smoothstep(.97, .91, drawn.a);
  c *= mix(vec3(.865, .825, .81), vec3(1.), max(smoothstep(.565, .635, s), even));
  c *= mix(vec3(.87, .84, .85), vec3(1.), max(smoothstep(.325, .395, s), even * .7));
  c += (1. - c) * .14 * smoothstep(.88, .92, s) * (1. - cloth);
  light = dark = c;
}

void drawCloth(float trim) {
  if (band.w > 0.) both(band.rgb, band.rgb * .84, 1. - smoothstep(band.w - .10, band.w + .10, trim));
  if (placket.w > 0. && vModelNormal.z > .2) { // the short opening at the neck
    float x = abs(vModel.x), y = vModel.y - placket.x, edge = max(fwidth(vModel.x), .04);
    both(band.rgb, band.rgb * .84, (1. - smoothstep(1.1 - edge, 1.1 + edge, x)) * smoothstep(-edge, edge, y));
    both(band.rgb * .66, band.rgb * .6, (1. - smoothstep(.05, .05 + edge, x)) * step(1.3, y));
  }
  if (warmed > 0.) { // a working muscle warms the cloth over it, mixed as light mixes, so blue or green cloth does not turn it to mud
    float over = 1. - (1. - vGlow.x * vHeat.x) * (1. - vGlow.y * vHeat.y * help);
    float a = smoothstep(.03, .88, over);
    vec3 gold = workColour * workColour;
    light = sqrt(mix(light * light, gold, a * .80));
    dark = sqrt(mix(dark * dark, gold * .66, a * .78));
  }
}

/** Hair: soft at the hairline, greyer at the temples, with two or three uneven strands on each side. */
void drawHair() {
  float k = floor(vTrim + .5), d = abs(vTrim - k) / max(fwidth(vTrim), 1e-4);
  float shown = step(.62, fract(sin(k * 12.99 + 1.7) * 43758.55)) * smoothstep(.15, .7, .5 + .5 * sin(k * 2.4 + vModel.z * .30 + vModel.y * .2));
  float width = strands * (.6 + .8 * fract(sin(k * 7.1) * 917.3));
  float strand = (1. - smoothstep(width * .5, width * .5 + 1., d)) * shown;
  both(grey.rgb, grey.rgb * .72, grey.w * (1. - smoothstep(1., 6.5, vModel.y - brow)) * .55);
  light = mix(light, mix(light + (1. - light) * .20, grey.rgb, grey.w), strand * (1. - .45 * grey.w));
  dark = mix(dark, dark + (1. - dark) * .12, strand);
  float full = smoothstep(-.1, .75 + .45 * sin(vTrim * 6.3) + .25 * sin(vTrim * 15.1), vWorn);
  both(mix(skinColour, light, .42), mix(skinColour * .86, dark, .42), 1. - full);
  if (parting.w > 0.) {
    float line = 1. - smoothstep(.07, .07 + max(fwidth(vModel.x), .05), abs(vModel.x - parting.x));
    both(skinColour, skinColour * .86, line * smoothstep(parting.y, parting.y + 3., vModel.z) * step(brow + 4., vModel.y) * .75);
  }
}

void drawFace() {
  vec2 u = (vModel.xy - faceBox.xy) / faceBox.zw;
  if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1. && vModel.z > faceDepth) {
    vec4 q = texture(face, u);
    if (q.a > 0.) both(q.rgb / q.a, q.rgb / q.a * .9, q.a * smoothstep(-.05, .25, faced > 1.5 ? 1. : vModelNormal.z));
  }
  if (faced < 1.5 && abs(vModel.x) > earLean.y) { // the ear: a simple C with one line inside it
    vec2 q = vec2(vModel.z - ear.y, vModel.y - ear.x);
    q = vec2(cos(earLean.x) * q.x - sin(earLean.x) * q.y, sin(earLean.x) * q.x + cos(earLean.x) * q.y);
    vec2 a = q / vec2(ear.w, ear.z), b = (a - vec2(-.05, .12)) / vec2(.52, .58);
    float edge = max(fwidth(q.y), .03), size = min(ear.w, ear.z);
    float outer = (1. - smoothstep(.075, .075 + edge, abs(length(a) - .97) * size)) * (1. - smoothstep(1.75, 2.25, abs(atan(a.y, -a.x))));
    float inner = (1. - smoothstep(.06, .06 + edge, abs(length(b) - 1.) * size * .55)) * (1. - smoothstep(1.3, 1.9, abs(atan(b.y, -b.x) - .25)));
    both(lineColour, lineColour, max(outer, inner * .75) * .8);
  }
}

void main() {
  if (only.x > 0. && ((only.x > 1.5 ? vLeft : 1. - vLeft) < .5 || vLeg < .5)) discard; // the line of where one leg began
  if (ground == 1) {
    float a = shadowAt(vPlace) * .36 * smoothstep(1., .88, abs(vScreen.x)) * smoothstep(1., .88, abs(vScreen.y));
    if (a < .004) discard;
    colour = vec4(shadowColour * a, a);
    return;
  }
  float trim = vTrim;
  if (hem > 0. && vModel.y < hem + 20.) { // a top cut short for sitting and lying
    if (vModel.y < hem) discard;
    trim = min(trim, vModel.y - hem);
  }
  light = flatColour.rgb;
  dark = shadeColour;
  if (mapped > 0.) drawMap();
  drawCloth(trim);
  if (strands > 0.) drawHair();
  if (faced > 0.) drawFace();
  if (lit > 0.) {
    float s = dot(normalize(vShading), sun) * .5 + .5, edge = max(fwidth(s) * 1.2, .028);
    if (inside > 0. && gl_FrontFacing == (mirrored > 0.)) light = dark * .86;
    else if (mapped < .5) light = mix(dark, light, smoothstep(.43 - edge, .43 + edge, s));
    if (ground == 2) light = mix(light, shadowColour, shadowAt(vPlace) * .42 * smoothstep(.55, .95, vNormal.y));
  }
  colour = vec4(light * flatColour.a, flatColour.a);
}`;
