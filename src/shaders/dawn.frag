// Three crosses on Friday, an empty tomb on Sunday. The whole scene is made of
// distance functions, ray marched at one ray per printed dot.
precision highp float;

uniform vec2 size;       // canvas, in dots
uniform float progress;  // 0 on Friday, 1 on Sunday
uniform float time;      // seconds
uniform vec2 look;       // mouse, from -1 to 1
uniform vec3 ink;
uniform bool onPaper;    // light theme: the ink prints the shadows, not the light

const float FAR = 70.0;
const vec2 CALVARY = vec2(5.6, -11.0);
const vec2 TOMB = vec2(-2.6, 1.0);
const float TOMB_FACE = 3.0;   // z of the carved front
const float STONE_RADIUS = 1.12;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(cell), hash(cell + vec2(1, 0)), f.x),
    mix(hash(cell + vec2(0, 1)), hash(cell + vec2(1, 1)), f.x),
    f.y);
}

float bayer2(vec2 p) {
  p = floor(p);
  return fract(p.x / 2.0 + p.y * p.y * 0.75);
}
float bayer4(vec2 p) { return bayer2(0.5 * p) * 0.25 + bayer2(p); }
float bayer8(vec2 p) { return bayer4(0.5 * p) * 0.25 + bayer2(p); }

float smoothMax(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return max(a, b) + h * h * k * 0.25;
}
float smoothMin(float a, float b, float k) { return -smoothMax(-a, -b, k); }

float box(vec3 p, vec3 half_) {
  vec3 q = abs(p) - half_;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

// ---- The moments of the story ----
float stoneRoll() { return smoothstep(0.6, 0.76, progress); }
float tombLight() { return smoothstep(0.6, 0.78, progress); }
float dawn() { return smoothstep(0.74, 1.0, progress); }

// ---- Shapes ----
float ground(vec2 p) {
  vec2 c = p - CALVARY;
  float hill = 3.4 * exp(-(c.x * c.x / 17.0 + c.y * c.y / 13.0));
  float rolling = noise(p * 0.34) * 0.5 + noise(p * 1.7) * 0.07;
  float distantHills = smoothstep(16.0, 34.0, -p.y) * (2.2 + 2.6 * noise(p * 0.11 + 7.0));
  // Flat in front of the tomb, where the stone rolls.
  float yard = smoothstep(2.0, 5.5, length((p - TOMB - vec2(1.0, 3.2)) * vec2(0.7, 1.0)));
  return hill + rolling * yard + distantHills;
}

float cross_(vec3 p, float scale) {
  p /= scale;
  float beam = box(p - vec3(0, 1.0, 0), vec3(0.085, 1.35, 0.075));
  float arms = box(p - vec3(0, 1.62, 0), vec3(0.66, 0.08, 0.07));
  return min(beam, arms) * scale;
}

float crosses(vec3 p) {
  vec3 q = p - vec3(CALVARY.x, 3.55, CALVARY.y);
  // Nothing to refine from far away.
  float bound = length(q - vec3(0, 1.0, 0)) - 3.6;
  if (bound > 1.0) return bound;
  float middle = cross_(q, 1.25);
  float left = cross_(q - vec3(-2.25, -0.3, 0.5), 0.92);
  float right = cross_(q - vec3(2.25, -0.3, 0.3), 0.92);
  return min(middle, min(left, right));
}

float doorway(vec2 p) {
  p.y -= 0.72;
  return max(p.y > 0.0 ? length(p) : abs(p.x), -p.y - 0.8) - 0.66;
}

float tomb(vec3 p) {
  vec3 q = p - vec3(TOMB.x, 0.0, TOMB.y);
  float rock = (length(q / vec3(3.7, 3.0, 3.3)) - 1.0) * 2.6;
  rock += (noise(q.xy * 1.3 + q.z) - 0.5) * 0.36 + (noise(q.zx * 2.6 + q.y) - 0.5) * 0.14;
  float face = p.z - TOMB_FACE + (noise(q.xy * 2.2) - 0.5) * 0.12;
  float body = smoothMax(rock, face, 0.35);
  float passage = max(doorway(q.xy), abs(p.z - 2.0) - 1.6);
  float chamber = box(q - vec3(0, 0.85, 0.2), vec3(1.35, 0.95, 1.0));
  return smoothMax(body, -min(passage, chamber), 0.06);
}

vec3 stoneCenter() {
  return vec3(TOMB.x + 0.06 + stoneRoll() * 2.35, STONE_RADIUS - 0.08, TOMB_FACE + 0.24);
}

float stone(vec3 p) {
  vec3 q = p - stoneCenter();
  float angle = -stoneRoll() * 2.35 / STONE_RADIUS;
  q.xy = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * q.xy;
  float disc = max(length(q.xy) - STONE_RADIUS, abs(q.z) - 0.17);
  // Chisel marks, which also show it rolling.
  float marks = (noise(q.xy * 3.4) - 0.5) * 0.09;
  float groove = max(abs(q.x + 0.25) - 0.035, abs(q.y) - 0.62);
  return max(disc + marks, -max(groove, 0.1 - q.z)) * 0.9;
}

float scene(vec3 p) {
  float land = (p.y - ground(p.xz)) * 0.72;
  float d = smoothMin(land, tomb(p), 0.25);
  return min(d, min(crosses(p), stone(p)));
}

// The compiler copies `scene` into every place that calls it, so the loops here
// and in `lightOn` keep the page from waiting several seconds for the shader.
vec3 normalAt(vec3 p) {
  vec3 n = vec3(0);
  for (int i = 0; i < 4; i++) {
    float k = float(i);
    vec3 corner = vec3(mod(k, 2.0), mod(floor(k / 2.0), 2.0), 0.0) * 2.0 - 1.0;
    corner.z = corner.x * corner.y;
    n += corner * scene(p + corner * 0.012);
  }
  return normalize(n);
}

float shadow(vec3 from, vec3 direction, float reach, float softness) {
  float light = 1.0;
  float t = 0.06;
  for (int i = 0; i < 26; i++) {
    float d = scene(from + direction * t);
    light = min(light, softness * d / t);
    t += clamp(d, 0.05, 1.2);
    if (light < 0.01 || t > reach) break;
  }
  return clamp(light, 0.0, 1.0);
}

// ---- Light ----
vec3 lamp() { return vec3(TOMB.x, 1.0, 1.1); }
// 0 on wide screens, 1 on phones held upright.
float portrait() { return smoothstep(1.2, 0.6, size.x / size.y); }
vec3 lastEye() { return vec3(0.7 - portrait() * 0.3, 2.5, 13.2 + portrait() * 4.5); }
// Rises right behind the middle cross, as seen from the last camera position.
vec3 sunDirection() {
  vec3 direction = normalize(vec3(CALVARY.x, 5.2, CALVARY.y) - lastEye());
  return normalize(direction - vec3(0, 0.23 * (1.0 - dawn()), 0));
}

/** Moon, sun and the lamp inside the tomb, with their shadows. */
float lightOn(vec3 p, vec3 n) {
  float total = 0.0;
  for (int i = 0; i < 3; i++) {
    vec3 direction = normalize(vec3(-0.55, 0.62, 0.55));
    float strength = mix(0.62, 0.1, dawn()) * smoothstep(0.32, 0.44, progress);
    float reach = 14.0;
    float softness = 9.0;
    if (i == 1) {
      direction = sunDirection();
      strength = dawn() * 0.9;
      reach = 16.0;
      softness = 7.0;
    } else if (i == 2) {
      vec3 toLamp = lamp() - p;
      reach = length(toLamp);
      direction = toLamp / reach;
      strength = tombLight() * 5.0 / (1.0 + reach * reach * 0.32);
      reach -= 0.1;
      softness = 14.0;
    }
    strength *= max(dot(n, direction), 0.0);
    if (strength > 0.002) total += strength * shadow(p + n * 0.02, direction, reach, softness);
  }
  return total;
}

float sky(vec3 ray, vec3 eye) {
  float up = max(ray.y, 0.0);
  float night = 1.0 - dawn();

  // Friday: darkness, with a last glow behind the crosses.
  vec3 behindCrosses = normalize(vec3(CALVARY.x, 5.6, CALVARY.y) - eye);
  float glow = exp(-3.4 * acos(clamp(dot(ray, behindCrosses), -1.0, 1.0)));
  float light = glow * 0.66 * (1.0 - smoothstep(0.24, 0.36, progress));
  light += 0.03 * night * (1.0 - up);

  vec2 grid = vec2(atan(ray.x, -ray.z), asin(ray.y)) * 46.0;
  float star = hash(floor(grid));
  vec2 offset = fract(grid) - 0.5;
  if (star > 0.972 && dot(offset, offset) < 0.05 && ray.y > 0.02) {
    light += night * (0.65 + 0.35 * sin(time * 1.4 + star * 900.0)) * smoothstep(0.1, 0.4, progress + 0.18);
  }

  // Sunday: the sun, its rays and a brighter horizon.
  vec3 sun = sunDirection();
  float distance_ = acos(clamp(dot(ray, sun), -1.0, 1.0));
  vec2 around = vec2(ray.x - sun.x, ray.y - sun.y);
  float angle = atan(around.y, around.x);
  float rays = 0.5 + 0.5 * sin(angle * 18.0 + sin(angle * 7.0) * 1.6 + time * 0.05);
  float morning = 0.2 + 0.62 * exp(-2.3 * distance_) + 0.26 * rays * exp(-1.5 * distance_);
  light += dawn() * morning;
  // A thin dark ring keeps the disc readable against its own glow.
  if (distance_ < 0.092) light = mix(light, 0.3, dawn());
  if (distance_ < 0.078) light = mix(light, 1.0, dawn());
  return light;
}

/** Light pouring out of the doorway: how much of the air at `p` the lamp reaches. */
float beamAt(vec3 p) {
  vec3 from = lamp();
  if (p.z < TOMB_FACE + 0.05) return 0.0;
  vec3 through = mix(from, p, (TOMB_FACE - from.z) / (p.z - from.z));
  float open = 1.0 - smoothstep(-0.12, 0.05, doorway(through.xy - vec2(TOMB.x, 0.0)));
  // The stone uncovers the door from the left as it rolls away.
  vec2 toStone = through.xy - stoneCenter().xy;
  open *= smoothstep(STONE_RADIUS - 0.05, STONE_RADIUS + 0.1, length(toStone));
  return open / (1.0 + 0.2 * dot(p - from, p - from));
}

// ---- Camera ----
vec3 path(vec3 a, vec3 b, vec3 c, vec3 d) {
  float first = smoothstep(0.02, 0.27, progress);
  float second = smoothstep(0.25, 0.54, progress);
  float third = smoothstep(0.7, 1.0, progress);
  return mix(mix(mix(a, b, first), c, second), d, third);
}

void main() {
  vec2 dot_ = floor(gl_FragCoord.xy);
  vec2 uv = (gl_FragCoord.xy - 0.5 * size) / size.y;
  // On phones the caption takes more of the bottom, so the scene moves up.
  uv.y -= 0.1 * portrait();

  vec3 eye = path(vec3(4.2, 1.7, -4.6), vec3(8.8, 3.6, -3.4), vec3(-1.5, 1.35, 8.4), lastEye());
  vec3 target = path(vec3(5.6, 5.0, -11.0), vec3(5.2, 4.6, -11.0), vec3(-2.1, 1.35, 3.0), vec3(1.0 - portrait() * 0.6, 2.75, -2.0));
  // On phones, step back and widen the view so that both sides still fit.
  float stepBack = portrait() * 4.5 * (1.0 - smoothstep(0.7, 1.0, progress));
  eye.xz += normalize(eye.xz - target.xz) * stepBack;
  eye += vec3(look.x * 0.55, look.y * 0.25, 0.0);

  vec3 forward = normalize(target - eye);
  vec3 right = normalize(cross(forward, vec3(0, 1, 0)));
  vec3 up = cross(right, forward);
  vec3 ray = normalize(forward * mix(1.35, 0.85, portrait()) + uv.x * right + uv.y * up);

  float t = 0.05;
  float last = 1e3;
  float edge = 1.0;
  bool hit = false;
  for (int i = 0; i < 110; i++) {
    float d = scene(eye + ray * t);
    if (d < 0.0012 * t) {
      hit = true;
      break;
    }
    // Rays that graze a shape and move on draw its outline.
    if (d > last && last < 0.007 * t) edge = 0.0;
    last = d;
    t += d;
    if (t > FAR) break;
  }
  // Rays skimming the ground run out of steps right before touching it.
  hit = hit || t < FAR;

  float light = sky(ray, eye);
  if (hit) {
    vec3 p = eye + ray * t;
    vec3 n = normalAt(p);
    float rim = pow(1.0 - max(dot(n, -ray), 0.0), 3.0);

    float shaded = 0.02 + lightOn(p, n) + rim * smoothstep(-0.1, 0.5, n.y) * dawn() * 0.5;
    bool inside = p.z < TOMB_FACE - 0.1 && length(p.xz - TOMB) < 2.2 && p.y < 2.0;
    if (inside) shaded += tombLight() * 0.75;

    // Air between the viewer and the distance.
    float haze = 1.0 - exp(-t * t * mix(0.0006, 0.0002, dawn()));
    light = mix(shaded, sky(normalize(vec3(ray.x, 0.03, ray.z)), eye) * 0.85, haze);
    light *= mix(0.2, 1.0, edge);
  }

  if (tombLight() > 0.0) {
    float beam = 0.0;
    float step_ = min(t, 22.0) / 18.0;
    for (int i = 0; i < 18; i++) {
      beam += beamAt(eye + ray * (float(i) + hash(dot_)) * step_) * step_;
    }
    light += beam * tombLight() * 0.3 * (0.94 + 0.06 * sin(time * 0.9));
  }

  float density = onPaper ? 1.0 - light : light;
  gl_FragColor = density > bayer8(dot_) + 1.0 / 128.0 ? vec4(ink, 1.0) : vec4(0.0);
}
