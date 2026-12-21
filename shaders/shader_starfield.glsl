precision highp float;

// A 3D starfield, the way Amiga demos flew through space: every star is a point
// in 3D that moves towards the viewer and is projected onto the screen (x/z,
// y/z). Far away it is a dim dot near the centre; close up it is bright, bigger
// and draws a short trail as it streams past the edge. The camera flies in and
// out, pans left/right and up/down, and rolls. Each star's depth cycles
// every LOOP seconds, so a video of it loops seamlessly (a Spotify canvas is up
// to 8 s).
//
// Layered, so it is cheap: the stars lie in LAYERS sheets spread through the
// depth, each a grid of cells with at most one star per cell, jittered in its
// cell and a little in depth. A pixel works out which point of each sheet it
// sees, and looks only at the 2x2 cells around it, and of those only at stars
// that can reach it: a few star tests per pixel instead of every star.

uniform vec2 resolution;
uniform float time;
uniform float smoothedNoteStates[128];

const int LAYERS = 24;      // depth sheets
const float CELL = 0.55;    // grid cell (world units): one star per cell at most
const float KEEP = 0.68;    // the share of cells that hold a star (as many lit as the old 600 stars)
const float REACH = 0.22;   // world units: farther than this from the pixel's point on the sheet, a
                            // star cannot reach the pixel (its trail, its glow, its depth jitter)
const float LOOP = 8.0;     // seconds for a star to fly from the back to the viewer
const float NEAR = 0.035;   // closest depth before the star wraps to the back
const float TRAIL_SECONDS = 0.05;  // trail length: where the star was this long ago

// three random numbers 0..1 for a cell (no sin: cheap, and the same on every GPU)
vec3 hash3(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.xxy + q.yzz) * q.zyx);
}

float segDist(vec2 p, vec2 a, vec2 b) {
    vec2 ab = b - a;
    float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-9), 0.0, 1.0);
    return length(p - a - ab * t);
}

// The camera: everything repeats every LOOP seconds.
//  - travel: forward through the field, surging and briefly backing out
//  - pan:    drifting left/right and up/down through the field
//  - roll:   the classic rotating starfield
float travel(float t) { float w = 6.2831853 * t / LOOP; return t / LOOP + 0.2 * sin(w); }
vec2 pan(float t) { float w = 6.2831853 * t / LOOP; return vec2(0.45 * sin(w), 0.28 * sin(2.0 * w + 1.0)); }
float roll(float t) { float w = 6.2831853 * t / LOOP; return 0.9 * sin(w + 0.6); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

void main() {
    float px = 1.0 / resolution.y;                      // one pixel in uv units
    vec2 uv = (gl_FragCoord.xy - 0.5 * resolution.xy) * px;
    float scalePx = resolution.y / 720.0;               // sizes are designed at 720p

    // music energy: stars glow a little brighter when it plays
    float e = 0.0;
    for (int i = 0; i < 128; i++) e += max(0.0, smoothedNoteStates[i] * 0.5 + 0.5);
    e = clamp(e / 8.0, 0.0, 1.0);

    // the camera now and a moment ago (the trail is the path in between)
    float tPrev = time - TRAIL_SECONDS;
    float trNow = travel(time), trPrev = travel(tPrev);
    vec2 camNow = pan(time), camPrev = pan(tPrev);
    mat2 rNow = rot(roll(time)), rPrev = rot(roll(tPrev));

    vec3 col = vec3(0.0);
    for (int L = 0; L < LAYERS; L++) {
        float fl = float(L);
        float hl = (fl + 0.5) / float(LAYERS);           // the sheet's place in the depth cycle
        float zL = mix(NEAR, 1.0, fract(hl - trNow));
        // the point of the sheet this pixel sees (uv * m is the inverse rotation)
        vec2 w = (uv * zL / 0.42) * rNow + camNow;
        vec2 base = floor(w / CELL - 0.5);               // the 2x2 cells nearest it
        vec2 seed = fl * vec2(37.1, 91.7);
        for (int cx = 0; cx < 2; cx++) {
            for (int cy = 0; cy < 2; cy++) {
                vec2 c = base + vec2(float(cx), float(cy));
                vec3 r1 = hash3(c + seed);
                if (r1.z > KEEP) continue;
                vec3 r2 = hash3(c + seed + 71.3);
                vec2 xy = (c + 0.05 + 0.9 * r1.xy) * CELL;
                if (dot(xy - w, xy - w) > REACH * REACH) continue;   // most stars: nowhere near this pixel
                float h = hl + (r2.x - 0.5) * 0.9 / float(LAYERS);   // a little off the sheet: no star in step with its neighbours
                float fz = fract(h - trNow), fzPrev = fract(h - trPrev);
                float z = mix(NEAR, 1.0, fz);
                float zPrev = mix(NEAR, 1.0, fzPrev);
                vec2 p = rNow * (xy - camNow) * 0.42 / z;        // projection
                vec2 q = rPrev * (xy - camPrev) * 0.42 / zPrev;  // where it was a moment ago
                if (abs(fz - fzPrev) > 0.5) q = p;               // wrapped to the other end: no trail
                float near = 1.0 - z;                            // 0 far .. 1 close
                float size = (0.6 + 2.6 * near * near) * scalePx * px;
                float d = segDist(uv, q, p);
                float b = exp(-d * d / (size * size));
                b *= smoothstep(1.0, 0.7, z) * smoothstep(NEAR, NEAR + 0.03, z);   // fade in from the dark, out at the front
                b *= 0.25 + 1.1 * near * near;
                float t = r2.y;
                vec3 tint = t < 0.18 ? vec3(0.6, 0.78, 1.0) : (t > 0.92 ? vec3(1.0, 0.82, 0.55) : vec3(1.0));
                col += tint * b;
            }
        }
    }
    col *= 0.95 + 0.3 * e;

    // deep space: a faint blue-violet glow in the centre
    float r = length(uv);
    col += vec3(0.015, 0.01, 0.045) * smoothstep(1.1, 0.0, r);

    gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
}
