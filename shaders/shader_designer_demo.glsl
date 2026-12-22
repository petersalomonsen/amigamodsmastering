#version 300 es
// Sonic Dreams: a modern recreation of the demo the tune was made for.
//
// The original: "Designer" by Pure Metal Coders, Commodore Amiga, released at the
// Amega Party in Porsgrunn, Norway, June 1991.
//   Code and graphics: Designer    Graphics: Ramjet    Music: Peter Salomonsen
//   https://demozoo.org/productions/88615/
// Recreated with Designer's permission. Everything here is drawn anew, by formulas at
// the full resolution; no graphics or code from the original are used.
//
// The scenes follow the original's, cut to the music (section times below):
//   stars    the opening: a flight through stars, and a pen of blue light (it wrote the titles)
//   room     solid shapes turning in a blue grid room, a small yellow lamp circling them
//   city     a skyline at night over water, fireworks, and the credits
//   ball     a ball bouncing on a wireframe table that gives like a trampoline
//   bubbles  the end: bubbles rising through blue water
//
// Cheap on purpose: planes, spheres and polyhedra are intersected exactly, particles are
// looked up by cell, and only the table is marched, in a few steps.
precision highp float;

uniform vec2 resolution;
uniform float time;
uniform float smoothedNoteStates[128];
uniform vec2 credit;     // for tools/video.mjs only: a credit (1-4) to show over any scene, and for how long it has been (s)
out vec4 fragColor;

const float PI = 3.14159265;
const float TAU = 6.2831853;

// ---- the song (seconds): a beat is 4 rows, a pattern 16 beats
const float BEAT = 0.480028;
const float PATTERN = 7.68045;
const float T_ROOM = 27.121;     // the drums come in
const float T_BREAK = 73.202;    // the snare break
const float T_CITY = 77.042;
const float T_BALL = 107.763;
const float T_BUBBLES = 138.484;
const float T_END = 151.7;       // the released master ends here

// beats since the drums came in: whole numbers fall on the beat, in every scene after it
float beats(float t) { return (t - T_ROOM) / BEAT; }

// ---- helpers
vec3 hash3(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.xxy + q.yzz) * q.zyx);
}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float segDist(vec2 p, vec2 a, vec2 b) {
    vec2 ab = b - a;
    return length(p - a - ab * clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-9), 0.0, 1.0));
}
// an antialiased line pattern: 1 on every whole number of x; w = half width, aa = pixel size
float lines(float x, float w, float aa) {
    float d = abs(fract(x + 0.5) - 0.5);
    float k = min(1.0, w / max(aa, 1e-6));                  // thinner than a pixel: dimmer instead
    return smoothstep(max(w, aa) + aa, max(w, aa) - aa * 0.5, d) * k;
}

float px;        // a pixel, in screen units (the shorter side is -1..1)
float energy;    // how much is sounding, 0..1
float beatHit;   // 1 on the beat, falling to 0

const uvec2 FONT[21] = uvec2[21](uvec2(0u,0u), uvec2(412296u,22093u), uvec2(143492u,4238u), uvec2(476719u,1070u), uvec2(476735u,17969u), uvec2(508432u,16911u), uvec2(1001009u,17982u), uvec2(1032734u,16927u), uvec2(508435u,17967u), uvec2(575039u,17969u), uvec2(1020036u,4255u), uvec2(230433u,1582u), uvec2(541200u,16927u), uvec2(585397u,17969u), uvec2(583347u,17969u), uvec2(476721u,17966u), uvec2(1001022u,16912u), uvec2(1001022u,21073u), uvec2(508430u,1086u), uvec2(1020036u,4228u), uvec2(575025u,17966u));
const int TEXT[79] = int[79](13,20,18,10,5,16,7,19,7,17,0,18,4,12,15,13,15,14,18,7,14,5,15,6,7,0,1,0,8,17,4,16,9,10,5,18,6,7,18,10,8,14,7,17,8,17,4,16,9,10,5,18,17,4,13,11,7,19,16,20,17,7,0,13,7,19,4,12,0,5,15,6,7,17,18,2,3,3,2);
const ivec2 LINE[8] = ivec2[8](ivec2(0,5), ivec2(5,16), ivec2(21,15), ivec2(36,8), ivec2(44,8), ivec2(52,6), ivec2(58,17), ivec2(75,4));   // start, length
// ---------------------------------------------------------------- stars

// stars flying towards the viewer: sheets of cells through the depth, one star a cell
vec3 starfield(vec2 uv, float travel, float trail, float amount) {
    const int LAYERS = 10;
    vec3 col = vec3(0.0);
    for (int i = 0; i < LAYERS; i++) {
        float h = float(i) / float(LAYERS) - travel;
        float seed = floor(h) * 17.0 + float(i) * 31.7;
        float z = 0.04 + fract(h);
        vec2 w = uv * z * 2.6;
        vec2 c0 = floor(w - 0.5);
        for (int k = 0; k < 4; k++) {
            vec2 c = c0 + vec2(float(k & 1), float(k >> 1));
            vec3 r = hash3(c + seed);
            if (r.z > amount) continue;
            vec2 s = (c + 0.15 + 0.7 * r.xy) / 2.6;
            vec2 p = s / z, q = s / (z + trail);             // now, and a moment ago
            float near = 1.0 - fract(h);
            float size = (0.0016 + 0.0065 * near * near);
            vec2 m = uv - 0.5 * (p + q);
            float reach = 0.5 * length(p - q) + size * 5.0 + px * 2.0;
            if (dot(m, m) > reach * reach) continue;          // most stars: nowhere near this pixel
            float d = segDist(uv, q, p);
            float b = 1.5 * exp(-d * d / (size * size + px * px * 0.5)) + 0.10 * near * max(0.0, 1.0 - d / (size * 5.0));
            vec3 tint = mix(vec3(0.55, 0.72, 1.0), vec3(1.0, 0.93, 0.85), r.z / amount);
            col += tint * b * smoothstep(1.0, 0.8, fract(h)) * smoothstep(0.0, 0.05, fract(h)) * (0.25 + near);
        }
    }
    return col;
}

// the pen's path, loops like handwriting: four waves, given as their sines and cosines
const vec4 PEN_W = vec4(0.41, 0.93, 2.9, 5.3);
vec2 penAt(vec4 sn, vec4 cs) { return vec2(0.86 * sn.x + 0.17 * cs.z, 0.30 * sn.y + 0.20 * sn.z + 0.07 * sn.w); }

vec3 sceneStars(vec2 uv, float t) {
    float warp = smoothstep(18.0, T_ROOM, t);                 // speeds up into the drums
    float travel = t * 0.045 + 2.2 * warp * warp * warp;
    vec2 p = rot(0.25 * sin(t * 0.13) + warp * warp * 0.8) * uv;
    vec3 col = starfield(p + 0.1 * vec2(sin(t * 0.21), cos(t * 0.17)), travel, 0.004 + 0.16 * warp * warp, 0.72);
    // a faint nebula
    vec2 n = p * 1.3 + vec2(t * 0.01, 0.0);
    float neb = 0.5 + 0.5 * sin(n.x * 2.1 + 1.7 * sin(n.y * 1.9 + t * 0.05)) * sin(n.y * 2.7 + 1.3 * sin(n.x * 1.6));
    col += vec3(0.07, 0.05, 0.24) * neb * neb * exp(-dot(p, p) * 0.5);
    // the pen of light
    float on = smoothstep(1.5, 4.0, t) * smoothstep(T_ROOM - 0.6, T_ROOM - 4.0, t);
    if (on > 0.0) {
        const int N = 44;
        const float STEP = 0.068;
        vec4 ph = t * 1.05 * PEN_W + vec4(0.0, 0.6, 0.0, 0.0), sn = sin(ph), cs = cos(ph);
        vec4 ds = sin(PEN_W * STEP), dc = cos(PEN_W * STEP);  // one step back along the path turns each wave a little
        vec2 a = penAt(sn, cs), tip = a;
        float glow = 0.0, core = 0.0;
        // is any of it near this pixel? every 11th point tells
        vec4 fs = sin(PEN_W * STEP * 11.0), fc = cos(PEN_W * STEP * 11.0), s1 = sn, c1 = cs;
        float close = length(uv - a);
        for (int i = 0; i < 4; i++) { vec4 s2 = s1 * fc - c1 * fs; c1 = c1 * fc + s1 * fs; s1 = s2; close = min(close, length(uv - penAt(s1, c1))); }
        if (close < 0.75) for (int i = 1; i <= N; i++) {
            vec4 s2 = sn * dc - cs * ds; cs = cs * dc + sn * ds; sn = s2;
            vec2 b = penAt(sn, cs);
            float age = float(i) / float(N);
            float d = segDist(uv, a, b);
            float w = 0.011 * (1.0 - 0.8 * age);
            float f = (1.0 - age) * (1.0 - age);
            core = max(core, f * smoothstep(w + px * 1.5, w * 0.3, d));
            glow = max(glow, f * (0.030 / (d + 0.030)) * smoothstep(0.42, 0.0, d));
            a = b;
        }
        float head = length(uv - tip);
        col += on * (vec3(0.10, 0.22, 1.0) * glow * glow * 1.6 + vec3(0.45, 0.65, 1.0) * core
             + vec3(0.7, 0.85, 1.0) * (0.00022 / (head * head + 0.0003)) * (0.8 + 0.5 * energy));
    }
    return col + vec3(0.5, 0.65, 1.0) * pow(warp, 9.0) * exp(-dot(uv, uv) * 1.5);
}

// ---------------------------------------------------------------- the grid room and the solids

const float ROOM_H = 1.25;

vec3 room(vec3 ro, vec3 rd, float t, float pixel) {
    float up = sign(rd.y);
    float d = (up * ROOM_H - ro.y) / (abs(rd.y) < 1e-4 ? 1e-4 * up : rd.y);
    vec3 col = vec3(0.0);
    if (d > 0.0 && d < 60.0) {
        vec3 p = ro + rd * d;
        float aaX = pixel * d * 1.2, aaZ = pixel * d / max(abs(rd.y), 0.02);
        float z = p.z + beats(t) * 0.5;                       // a line passes every two beats
        float g = max(lines(p.x, 0.011, aaX), lines(z, 0.011, aaZ));
        float soft = exp(-10.0 * abs(fract(p.x + 0.5) - 0.5)) + exp(-10.0 * abs(fract(z + 0.5) - 0.5));
        float fog = exp(-d * 0.13);
        vec3 c = mix(vec3(0.10, 0.12, 1.0), vec3(0.55, 0.12, 1.0), 0.5 + 0.5 * sin(p.x * 0.35 + t * 0.4));
        // a pulse of light runs along the lines on every beat
        float pulse = exp(-3.0 * abs(d - 1.5 - 14.0 * fract(beats(t) / 2.0)));
        col += c * (g * (1.0 + 2.2 * pulse) + soft * 0.10 + 0.015) * fog;
    }
    // the horizon glows
    float h = abs(rd.y);
    col += vec3(0.05, 0.06, 0.75) * exp(-h * 11.0) + vec3(0.6, 0.12, 0.8) * exp(-h * 60.0) * 0.55;
    return col;
}

const float G = 0.61803399;     // golden ratio - 1
int faceCount(int s) { return s == 0 ? 6 : s == 1 ? 8 : s == 2 ? 8 : s == 3 ? 12 : s == 4 ? 20 : 14; }
// the faces' normals (w: the distance of the face from the centre)
vec4 face(int s, int i) {
    float a = (i & 1) == 0 ? 1.0 : -1.0, b = (i & 2) == 0 ? 1.0 : -1.0, c = (i & 4) == 0 ? 1.0 : -1.0;
    vec3 oct = vec3(a, b, c) * 0.57735;
    if (s == 0) { vec3 n = vec3(0.0); n[i >> 1] = a; return vec4(n, 0.62); }                       // cube
    if (s == 1) return vec4(oct, 0.56);                                                            // octahedron
    if (s == 2) { if (i < 2) return vec4(0.0, a, 0.0, 0.85);                                       // hexagonal prism
        float w = TAU * float(i - 2) / 6.0; return vec4(cos(w), 0.0, sin(w), 0.52); }
    if (s == 5) { if (i < 6) { vec3 n = vec3(0.0); n[i >> 1] = a; return vec4(n, 0.72); }           // cube with its corners cut
        int j = i - 6; return vec4(vec3((j & 1) == 0 ? 1.0 : -1.0, (j & 2) == 0 ? 1.0 : -1.0, (j & 4) == 0 ? 1.0 : -1.0) * 0.57735, 0.80); }
    if (s == 3) { int k = i >> 2; vec3 n = normalize(vec3(0.0, a, b * (1.0 + G)));                  // dodecahedron
        return vec4(k == 0 ? n : k == 1 ? n.yzx : n.zxy, 0.74); }
    if (i < 8) return vec4(oct, 0.77);                                                             // icosahedron
    int j = i - 8, k = j >> 2;
    float a2 = (j & 1) == 0 ? 1.0 : -1.0, b2 = (j & 2) == 0 ? 1.0 : -1.0;
    vec3 n = normalize(vec3(0.0, a2 * G, b2 * (1.0 + G)));
    return vec4(k == 0 ? n : k == 1 ? n.yzx : n.zxy, 0.77);
}

// nearest hit of a convex solid: distance (or -1), the face's normal, and how far the edge is
float solid(vec3 ro, vec3 rd, int s, out vec3 nor, out float edge) {
    float tn = -1e9, tf = 1e9;
    int hit = 0, count = faceCount(s);
    nor = vec3(0.0); edge = 1.0;
    for (int i = 0; i < count; i++) {
        vec4 f = face(s, i);
        float den = dot(f.xyz, rd), dist = f.w - dot(f.xyz, ro);
        if (abs(den) < 1e-6) { if (dist < 0.0) return -1.0; continue; }
        float t = dist / den;
        if (den < 0.0) { if (t > tn) { tn = t; nor = f.xyz; hit = i; } }
        else tf = min(tf, t);
    }
    if (tn > tf || tf < 0.0) return -1.0;
    vec3 p = ro + rd * tn;
    for (int i = 0; i < count; i++) {
        if (i == hit) continue;
        vec4 f = face(s, i);
        float c = dot(f.xyz, nor);
        if (c > -0.95) edge = min(edge, (f.w - dot(f.xyz, p)) / sqrt(max(1.0 - c * c, 1e-3)));
    }
    return tn;
}

vec3 solidColour(int s) {
    return s == 0 ? vec3(0.85, 0.05, 0.80) : s == 1 ? vec3(0.02, 0.45, 0.95) : s == 2 ? vec3(1.0, 0.55, 0.25)
         : s == 3 ? vec3(0.08, 0.10, 1.0) : s == 4 ? vec3(0.95, 0.60, 0.95) : vec3(0.9, 0.9, 1.0);
}

// the solid and its lamp, seen along a ray; returns the colour and, in a, whether it was hit
vec4 solidAndLamp(vec3 ro, vec3 rd, float t, int s, vec3 pos, float size, mat3 turn, vec3 lamp, bool mirror) {
    vec4 res = vec4(0.0);
    vec3 n; float edge;
    vec3 o = (ro - pos) * turn / size, d = rd * turn;
    float hit = size > 0.004 && dot(cross(ro - pos, rd), cross(ro - pos, rd)) < size * size * 1.7 ? solid(o, d, s, n, edge) : -1.0;
    if (hit > 0.0) {
        float dist = hit * size;
        vec3 p = ro + rd * dist, nor = turn * n;
        edge *= size;
        vec3 base = solidColour(s);
        vec3 l = lamp - p; float ll = length(l); l /= ll;
        vec3 key = normalize(vec3(0.5, 0.75, -0.6));
        float dif = max(dot(nor, key), 0.0), lam = max(dot(nor, l), 0.0) * 1.6 / (0.4 + ll * ll);
        float fre = pow(1.0 - max(dot(-rd, nor), 0.0), 4.0);
        vec3 r = reflect(rd, nor);
        vec3 c = base * (0.10 + 0.85 * dif) + base * vec3(1.0, 0.85, 0.3) * lam;
        if (!mirror) {
            c += room(p, r, t, px * 1.5) * (0.35 + 0.65 * fre);
            c += vec3(1.0) * pow(max(dot(r, key), 0.0), 40.0) * 0.7 + vec3(1.0, 0.8, 0.2) * pow(max(dot(r, l), 0.0), 30.0);
        }
        // lit edges
        float w = 0.010 + 0.006 * beatHit;
        c += (base * 1.2 + 0.35) * (smoothstep(w + px * dist, w * 0.4, edge) * (0.55 + 0.7 * beatHit) + 0.14 * exp(-edge * 26.0));
        res = vec4(c, dist);
    }
    // the lamp: a small sphere with a halo
    vec3 m = lamp - ro; float b = dot(m, rd);
    float dd = length(m - rd * b);
    if (b > 0.0 && (res.a == 0.0 || b < res.a)) {
        float body = smoothstep(0.075 + px * b, 0.075 - px * b, dd);
        vec3 k = vec3(1.0, 0.85, 0.15) * (0.55 + 0.6 * sqrt(max(0.0, 1.0 - dd * dd / 0.0056)));
        res.rgb = mix(res.rgb, k, body) ;
        res.rgb += vec3(1.0, 0.72, 0.1) * (0.0035 / (dd * dd + 0.006)) * (1.0 - body);
        if (body > 0.5) res.a = b;
    }
    return res;
}

vec3 sceneRoom(vec2 uv, float t) {
    float local = t - T_ROOM;
    int n = int(floor(local / PATTERN));
    float u = local / PATTERN - float(n);                     // 0..1 through this solid
    bool last = t >= T_BREAK;
    int shape = last ? 5 : n % 5;
    float size = 0.92 * smoothstep(0.0, 0.16, u) * smoothstep(1.0, 0.90, u) * (1.0 + 0.05 * beatHit);
    if (last) { float v = (t - T_BREAK) / (T_CITY - T_BREAK); size = 0.5 * smoothstep(0.0, 0.1, v) + 5.5 * v * v * v * v * v * v; }
    vec3 ro = vec3(0.35 * sin(local * TAU / PATTERN / 2.0), 0.12 * sin(local * TAU / PATTERN), -3.4);
    vec3 rd = normalize(vec3(uv, 1.75));
    rd.xz = rot(-0.10 * sin(local * TAU / PATTERN / 2.0)) * rd.xz;
    float w = local * TAU / PATTERN;
    vec3 pos = vec3(0.0, 0.07 * sin(w * 2.0), 0.0);
    mat3 turn = mat3(1.0);
    { float a = w, b = w * 2.0 + 0.6; float ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
      turn = mat3(cb, 0.0, -sb, 0.0, 1.0, 0.0, sb, 0.0, cb) * mat3(1.0, 0.0, 0.0, 0.0, ca, sa, 0.0, -sa, ca); }
    vec3 lamp = vec3(1.55 * cos(-w * 2.0), 0.15 * sin(w * 3.0), 1.55 * sin(-w * 2.0));

    vec4 s = solidAndLamp(ro, rd, t, shape, pos, size, turn, lamp, false);
    vec3 col = s.rgb;
    if (s.a == 0.0) {
        col += room(ro, rd, t, px / 1.75);
        // the floor and the ceiling are polished: the solid stands in them too
        float up = sign(rd.y), d = (up * ROOM_H - ro.y) / (abs(rd.y) < 1e-4 ? 1e-4 : rd.y);
        if (d > 0.0 && d < 9.0) {
            vec3 p = ro + rd * d;
            vec4 m = solidAndLamp(p, vec3(rd.x, -rd.y, rd.z), t, shape, pos, size, turn, lamp, true);
            col += m.rgb * 0.22;
        }
    }
    if (last) col += vec3(0.8, 0.85, 1.0) * pow((t - T_BREAK) / (T_CITY - T_BREAK), 10.0);
    return col;
}

// ---------------------------------------------------------------- the city

// one row of buildings; x along the shore, y up from it. Returns colour, and a: covered
vec4 buildings(vec2 p, float scale, float seed, float height, vec3 body, float lit, float t) {
    float x = p.x * scale + seed * 7.3, id = floor(x), f = x - id;
    vec3 r = hash3(vec2(id, seed * 13.0 + 3.0));
    float tall = height * (0.28 + 0.72 * r.x * r.x) * (0.75 + 0.25 * sin(id * 0.7 + seed));
    float side = 0.04 + 0.10 * r.y;
    float aa = px * scale;
    // a set-back top, and a mast on some
    float top = tall * (abs(f - 0.5) < 0.26 ? 1.0 : 0.86 + 0.14 * step(0.5, r.z));
    float inside = smoothstep(side - aa, side + aa, f) * smoothstep(1.0 - side + aa, 1.0 - side - aa, f) * smoothstep(top + px, top - px, p.y);
    float mast = r.z > 0.72 ? smoothstep(0.0025 * scale + aa, 0.0025 * scale, abs(f - 0.5)) * step(p.y, tall * 1.28) : 0.0;
    vec3 col = body * (0.6 + 0.5 * r.y) * (1.0 + 1.3 * smoothstep(top - 0.05, top, p.y));
    // windows
    vec2 g = vec2((f - side) / (1.0 - 2.0 * side) * floor(5.0 + 5.0 * r.y), p.y * 34.0);
    vec2 wi = floor(g), wf = fract(g);
    vec3 h = hash3(wi + vec2(id * 9.1, seed * 5.7));
    float blink = step(0.06, fract(h.z * 7.0 + t * 0.013));
    float win = step(h.x, lit) * blink * smoothstep(0.12, 0.25, wf.x) * smoothstep(0.88, 0.75, wf.x) * smoothstep(0.22, 0.34, wf.y) * smoothstep(0.80, 0.68, wf.y);
    win *= step(wi.y * (1.0 / 34.0) + 0.035, top);
    col += mix(vec3(1.0, 0.86, 0.25), vec3(1.0, 0.50, 0.16), step(0.72, h.y)) * win * (0.55 + 0.6 * h.y);
    float lampOn = r.z > 0.72 ? exp(-length(vec2((f - 0.5) / scale, p.y - tall * 1.28)) * 90.0) * (0.4 + 0.6 * step(0.5, fract(beats(t) / 2.0 + r.x))) : 0.0;
    return vec4(mix(col, body * 1.5, mast * (1.0 - inside)) * max(inside, mast) + vec3(1.0, 0.1, 0.1) * lampOn * 1.4, max(inside, mast));
}

vec3 fireworks(vec2 p, float t) {
    vec3 col = vec3(0.0);
    float wide = clamp(resolution.x / resolution.y, 0.55, 1.6);
    for (int k = 0; k < 4; k++) {
        float at = beats(t) / 4.0 - float(k) * 0.25;
        float n = floor(at), age = (at - n) * 4.0 * BEAT;    // bursts on the beat
        vec3 r = hash3(vec2(n, float(k) * 7.0 + 1.0)), r2 = hash3(vec2(n + 50.0, float(k) + 9.0));
        vec2 c = vec2((r.x * 2.0 - 1.0) * 0.95 * wide, 0.42 + 0.46 * r.y);
        vec3 tint = 0.55 + 0.45 * cos(TAU * (r2.x + vec3(0.0, 0.33, 0.67)));
        float R = 0.26 + 0.24 * r2.y, fade = 1.3 * exp(-age * 1.5);
        vec2 q = p - c + vec2(0.0, 0.10 * age * age);
        float reach = R + 0.06;
        col += tint * 0.5 * exp(-age * 13.0) * exp(-dot(q, q) * 9.0);      // the flash
        if (dot(q, q) > reach * reach) continue;
        float ang = atan(q.y, q.x);
        for (int s = 0; s < 3; s++) {
            float rad = R * (0.42 + 0.29 * float(s)), N = 14.0 + 9.0 * float(s);
            float now = rad * (1.0 - exp(-3.2 * age)), before = rad * (1.0 - exp(-3.2 * max(age - 0.13, 0.0)));
            float cell = floor(ang / TAU * N + 0.5);
            for (int j = -1; j <= 1; j++) {
                float id = mod(cell + float(j), N);
                vec3 h = hash3(vec2(id + 31.0 * float(s), n + 77.0 * float(k)));
                float a = TAU * (id + 0.6 * (h.x - 0.5)) / N, m = 0.85 + 0.22 * h.y;
                vec2 dir = vec2(cos(a), sin(a));
                float d = segDist(q, dir * before * m, dir * now * m);
                float tw = 0.55 + 0.45 * sin(t * 31.0 + h.z * 40.0) * smoothstep(0.4, 1.2, age);
                float hot = length(q - dir * now * m);
                col += (tint * (0.000012 / (d * d + 0.000010)) * 1.2 + mix(tint, vec3(1.0), 0.6) * 0.000055 / (hot * hot + 0.000022)) * fade * tw;
            }
        }
    }
    return col;
}

vec3 cityView(vec2 p, float t, float drift, bool mirrored) {
    // the sky
    vec3 col = mix(vec3(0.10, 0.03, 0.22), vec3(0.004, 0.006, 0.035), smoothstep(0.0, 0.75, p.y));
    col += vec3(0.30, 0.07, 0.24) * exp(-p.y * 6.0);
    if (!mirrored) {
        vec2 g = p * 13.0; vec3 r = hash3(floor(g) + 5.0);
        vec2 s = fract(g) - 0.2 - 0.6 * r.xy;
        col += vec3(0.7, 0.8, 1.0) * step(0.72, r.z) * exp(-dot(s, s) * 900.0) * (0.4 + 0.4 * sin(t * 2.0 + r.x * 40.0)) * smoothstep(0.1, 0.5, p.y);
    }
    vec3 fire = fireworks(p, t);
    col += fire;
    // three rows of buildings, the nearer the faster they pass
    vec4 b = buildings(p + vec2(drift * 0.35, 0.0), 6.5, 1.0, 0.62, vec3(0.045, 0.035, 0.15), 0.30, t);
    col = mix(col, b.rgb + vec3(0.05, 0.015, 0.09), b.a);
    b = buildings(p + vec2(drift * 0.6, 0.0), 4.6, 2.0, 0.50, vec3(0.025, 0.025, 0.17), 0.42, t);
    col = mix(col, b.rgb, b.a);
    b = buildings(p + vec2(drift, 0.0), 7.5, 3.0, 0.20, vec3(0.012, 0.014, 0.09), 0.55, t);
    col = mix(col, b.rgb, b.a);
    // the lamps along the shore
    float x = (p.x + drift) * 5.0;
    col += vec3(1.0, 0.62, 0.2) * 0.00011 / (pow((fract(x) - 0.5) / 5.0, 2.0) + pow(p.y - 0.028, 2.0) + 0.00012);
    return col;
}

vec3 text(vec2 uv, int line, vec2 centre, float cell, float shown, vec3 tint) {
    ivec2 L = LINE[line];
    vec2 size = vec2(float(L.y * 6 - 1), 7.0);
    vec2 q = (uv - centre) / cell + size * 0.5;              // in font pixels
    if (q.x < -3.0 || q.y < -3.0 || q.x > size.x + 3.0 || q.y > size.y + 3.0) return vec3(0.0);
    vec3 col = vec3(0.0);
    ivec2 c0 = ivec2(floor(q));
    float sum = 0.0, core = 0.0;
    for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
        ivec2 c = c0 + ivec2(i, j);
        if (c.x < 0 || c.y < 0 || c.y > 6 || c.x >= L.y * 6 - 1) continue;
        int ch = c.x / 6, cx = c.x - ch * 6;
        if (cx > 4 || float(ch) > shown) continue;
        int bit = 34 - ((6 - c.y) * 5 + cx);                  // row 0 is the top one
        uvec2 g = FONT[TEXT[L.x + ch]];
        uint on = bit >= 15 ? (g.x >> uint(bit - 15)) & 1u : (g.y >> uint(bit)) & 1u;
        if (on == 0u) continue;
        vec2 d = q - vec2(c) - 0.5;
        sum += exp(-dot(d, d) * 0.9);
        vec2 e = abs(d) - 0.30;
        core = max(core, smoothstep(0.16 + px / cell, 0.16 - px / cell, length(max(e, 0.0))));
    }
    return tint * (core * 1.1 + sum * 0.22);
}

// one of the credits over a picture: letters = how many are written so far, dim = how much darker behind
vec3 credits(vec3 col, vec2 uv, int n, float letters, float shown, float dim) {
    float y = resolution.y > resolution.x ? 1.05 : 0.70;
    float cell = 0.0150;
    vec3 a = text(uv, n * 2, vec2(0.0, y), cell * 0.72, letters, vec3(0.35, 0.65, 1.0));
    vec3 b = text(uv, n * 2 + 1, vec2(0.0, y - 0.165), cell, letters - 8.4, vec3(1.0, 0.95, 0.90));
    return col * (1.0 - dim * shown * smoothstep(0.4, 0.0, abs(uv.y - y + 0.1))) + (a + b) * shown;
}

vec3 sceneCity(vec2 uv, float t) {
    float local = t - T_CITY;
    float shore = -0.36, drift = local * 0.022;
    vec2 p = vec2(uv.x, uv.y - shore);
    vec3 col;
    if (p.y > 0.0) col = cityView(p, t, drift, false);
    else {
        // the water: the same view upside down, broken up by waves
        float d = -p.y, k = 1.0 / (d + 0.06);
        float wave = sin(k * 9.0 + t * 1.7 + 2.0 * sin(uv.x * 3.0)) + 0.6 * sin(k * 17.0 - t * 2.3 + uv.x * 7.0);
        vec2 q = vec2(uv.x + wave * 0.018 * (0.25 + d), d * 1.12 + wave * 0.010 * d);
        col = cityView(max(q, vec2(-9.0, 0.002)), t, drift, true) * (0.62 - 0.35 * d);
        col += vec3(0.02, 0.04, 0.14) * (0.5 + 0.3 * wave) + vec3(0.25, 0.1, 0.4) * 0.12 * exp(-d * 30.0);
    }
    if (credit.x > 0.5) return col;                          // the canvas shows them itself
    // the credits, one per pattern
    float u = local / PATTERN; int n = int(clamp(floor(u), 0.0, 3.0)); u -= float(n);
    return credits(col, uv, n, (u - 0.03) * 120.0, smoothstep(0.03, 0.08, u) * smoothstep(0.96, 0.90, u), 0.25);
}

// ---------------------------------------------------------------- the ball on the table

const float BOUNCE = 2.0;            // beats a bounce: it lands on the kick, then on the snare
const float CONTACT = 0.30;          // the part of it the ball is in the table
const float JUMP = 1.25;             // how high it goes
const float BALL_R = 0.30;

// the ball's height over the table's plane (its lowest point), and the table's dent
float ballHeight(float t, out float dent) {
    float f = fract(beats(t) / BOUNCE + CONTACT * 0.5);              // deepest on the beat
    float deep = JUMP * 4.0 * CONTACT / (1.0 - CONTACT) / PI; // leaves as fast as it lands
    if (f < CONTACT) { float y = -deep * sin(PI * f / CONTACT); dent = y; return y; }
    float u = (f - CONTACT) / (1.0 - CONTACT);
    dent = 0.16 * sin(u * 24.0) * exp(-u * 6.0);              // the table rings on
    return JUMP * 4.0 * u * (1.0 - u);
}

float tableY(vec2 p, float dent) {
    vec2 e = max(1.0 - p * p, 0.0);
    float s = e.x * e.y;
    return dent * mix(s, s * s * s, 0.5);
}

vec3 dusk(vec3 rd, float t) {
    vec3 col = mix(vec3(0.02, 0.02, 0.16), vec3(0.0, 0.0, 0.02), smoothstep(0.0, 0.5, rd.y));
    col += vec3(0.85, 0.15, 0.70) * exp(-abs(rd.y) * 45.0) + vec3(0.35, 0.06, 0.42) * exp(-abs(rd.y) * 9.0);
    if (rd.y < 0.0) {
        // a sea of blue bands, wider the nearer
        float d = 1.0 / (0.02 - rd.y / max(rd.z, 0.2)), b = 0.5 + 0.5 * sin(d * 5.0 + beats(t) * TAU / 4.0);
        b = mix(0.35, b * b, smoothstep(24.0, 7.0, d));
        col += vec3(0.02, 0.32, 0.85) * b * smoothstep(0.0, 0.10, -rd.y) * exp(rd.y * 2.2) * 0.75;
        col += vec3(0.7, 0.2, 0.7) * exp(-abs(rd.x) * 5.0) * b * 0.25;
    }
    return col;
}

vec3 sceneBall(vec2 uv, float t) {
    float local = t - T_BALL, turn = local * TAU / PATTERN / 2.0;
    vec3 ro = vec3(0.0, 1.25, -5.0);
    const float PITCH = -0.155;                               // looking a little down, at the table
    vec3 rd = normalize(vec3(uv, 1.95));
    rd.yz = rot(PITCH) * rd.yz;
    // the horizon lies under the table, as in the original: the table floats
    vec3 sky = normalize(vec3(uv.x, uv.y + 0.50, 1.95));
    vec3 col = dusk(sky, t);
    // four-pointed stars, drifting
    for (int k = 0; k < 2; k++) {
        float sc = 2.4 + 1.6 * float(k);
        vec2 g = uv * sc + vec2(local * (0.10 + 0.07 * float(k)), 3.0 * float(k)), c = floor(g);
        vec3 r = hash3(c + 20.0 * float(k));
        if (r.z > 0.5 || sky.y < 0.03) continue;
        vec2 d = abs(fract(g) - 0.25 - 0.5 * r.xy) / sc;
        float tw = 0.5 + 0.5 * sin(t * 3.0 + r.x * 30.0);
        col += vec3(0.15, 0.55, 1.0) * (0.00020 * (0.4 + tw) / (d.x * d.y * 6.0 + dot(d, d) + 0.00012)) * smoothstep(0.10, 0.02, length(d)) * smoothstep(0.03, 0.15, sky.y);
    }

    // into the table's own space (it turns): its cloth is y = 0, x and z -1..1
    float dent, h = ballHeight(t, dent);
    const float S = 1.15;
    vec3 o = ro / S, d = rd;
    o.xz = rot(turn) * o.xz; d.xz = rot(turn) * d.xz;
    vec3 bc = vec3(0.0, h + BALL_R, 0.0);
    // the ball
    vec3 m = o - bc; float b = dot(m, d), q = b * b - dot(m, m) + BALL_R * BALL_R;
    float ballT = q > 0.0 ? -b - sqrt(q) : 1e9;
    float cover = clamp(0.5 + (BALL_R - length(m - d * b)) / (px * 5.0), 0.0, 1.0);
    vec3 ball = vec3(0.0);
    if (cover > 0.0) {
        vec3 p = q > 0.0 ? o + d * ballT : o - d * b;
        vec3 n = normalize(p - bc), r = reflect(d, n);
        vec3 rw = r; rw.xz = rot(-turn) * rw.xz;
        vec3 nw = n; nw.xz = rot(-turn) * nw.xz;
        float dif = max(dot(nw, normalize(vec3(-0.4, 0.8, -0.5))), 0.0);
        float band = nw.y + 0.10 * sin(nw.x * 5.0 + 0.6);      // the original's wavy stripe
        vec3 base = mix(vec3(0.42, 0.02, 0.40), vec3(0.95, 0.12, 0.85), smoothstep(-0.02, 0.05, band));
        base = mix(base, vec3(0.10, 0.0, 0.12), smoothstep(0.045, 0.02, abs(band)));
        float fre = pow(1.0 - max(dot(-d, n), 0.0), 3.0);
        ball = base * (0.22 + 0.85 * dif) + dusk(rw, t) * (0.25 + 0.75 * fre)
             + pow(max(dot(rw, normalize(vec3(-0.4, 0.75, -0.55))), 0.0), 60.0) * 1.2;
        if (q <= 0.0) ballT = -b;
    }
    // the cloth: only between its highest and lowest point
    float tHit = 1e9; vec3 cloth = vec3(0.0); float cover2 = 0.0;
    float hi = max(dent, 0.0) + 0.01, lo = min(dent, 0.0) - 0.01;
    float ta = (hi - o.y) / d.y, tb = (lo - o.y) / d.y;
    if (d.y < 0.0) {
        float prevT = ta; float prev = 1.0; bool found = false;
        const int STEPS = 14;
        for (int i = 1; i <= STEPS; i++) {
            float tt = mix(ta, tb, float(i) / float(STEPS));
            vec3 p = o + d * tt;
            float g = p.y - tableY(p.xz, dent);
            if (g < 0.0) { float a = prevT, z = tt;
                for (int k = 0; k < 5; k++) { float mid = 0.5 * (a + z); vec3 pm = o + d * mid; if (pm.y - tableY(pm.xz, dent) < 0.0) z = mid; else a = mid; }
                tHit = 0.5 * (a + z); found = true; break; }
            prevT = tt; prev = g;
        }
        if (found) {
            vec3 p = o + d * tHit;
            vec2 a = abs(p.xz);
            float aa = px * tHit * 0.65, slant = 1.0 / max(-d.y, 0.12);
            if (max(a.x, a.y) < 1.0 + aa) {
                vec2 g = p.xz * 3.0;                              // six squares a side
                float l = max(lines(g.x, 0.024, aa * 3.0 * mix(1.0, slant, abs(d.x))), lines(g.y, 0.024, aa * 3.0 * mix(1.0, slant, abs(d.z))));
                float soft = exp(-9.0 * abs(fract(g.x + 0.5) - 0.5)) + exp(-9.0 * abs(fract(g.y + 0.5) - 0.5));
                float push = clamp(-tableY(p.xz, dent) * 1.6, 0.0, 1.0);
                vec3 tint = mix(vec3(0.55, 0.75, 1.0), vec3(1.0, 0.35, 0.95), push);
                cloth = tint * (l * (1.0 + 0.8 * push) + soft * 0.09 * (1.0 + 2.0 * push));
                float shade = 0.35 * exp(-dot(p.xz, p.xz) * 5.0 / (0.6 + max(h, 0.0)));      // the ball's shadow
                cloth *= 1.0 - shade * step(0.0, h);
                cover2 = 0.32;
            }
        }
    }
    // the legs, drawn as lines on the screen
    float leg = 0.0;
    for (int k = 0; k < 4; k++) {
        vec2 c = vec2((k & 1) == 0 ? 1.0 : -1.0, (k & 2) == 0 ? 1.0 : -1.0) * rot(turn);
        vec3 a = vec3(c.x, 0.0, c.y) * S - ro, z = a - vec3(0.0, 0.85, 0.0);
        a.yz = a.yz * rot(PITCH); z.yz = z.yz * rot(PITCH);
        float dd = segDist(uv, a.xy / a.z * 1.95, z.xy / z.z * 1.95);
        leg = max(leg, smoothstep(0.0045 + px, 0.0045 - px * 0.5, dd) + 0.10 * exp(-dd * 70.0));
    }
    col += vec3(0.55, 0.75, 1.0) * leg * 0.9;
    bool ballFirst = ballT < tHit;
    if (ballFirst) { col = col * (1.0 - cover2) + cloth; col = mix(col, ball, cover); }
    else { col = mix(col, ball, cover); col = col * (1.0 - cover2) + cloth; }
    // a ring of light when it lands
    col += vec3(0.8, 0.2, 0.8) * 0.18 * beatHit * step(fract(beats(t) / BOUNCE), 0.5) * exp(-dot(uv - vec2(0.0, -0.2), uv - vec2(0.0, -0.2)) * 3.0);
    return col;
}

// ---------------------------------------------------------------- bubbles

vec3 sceneBubbles(vec2 uv, float t) {
    float local = t - T_BUBBLES;
    vec3 col = mix(vec3(0.0, 0.005, 0.05), vec3(0.01, 0.07, 0.36), smoothstep(-1.2, 1.4, uv.y));
    // light from the surface
    float a = atan(uv.x + 0.25, 2.3 - uv.y);
    float rays = 0.5 + 0.5 * sin(a * 21.0 + t * 0.35) * sin(a * 34.0 - t * 0.27 + 1.0);
    col += vec3(0.06, 0.20, 0.55) * rays * rays * smoothstep(-1.0, 1.6, uv.y) * 0.8;
    for (int k = 0; k < 5; k++) {
        float near = float(k) / 4.0, sc = mix(4.6, 1.25, near);
        vec2 g = uv * sc; g.y -= local * mix(0.55, 0.85, near) ; g.x += float(k) * 3.7;
        vec2 c0 = floor(g - 0.5);
        for (int j = 0; j < 4; j++) {
            vec2 c = c0 + vec2(float(j & 1), float(j >> 1));
            vec3 r = hash3(c + float(k) * 57.0);
            if (r.z > mix(0.55, 0.34, near)) continue;
            float R = mix(0.05, 0.17, r.x * r.x);
            vec2 q = g - c - 0.25 - 0.5 * r.xy;
            q.x += 0.10 * sin(t * (1.0 + r.y) + r.x * 20.0);
            q *= vec2(1.0 + 0.04 * sin(t * 5.0 + r.y * 9.0), 1.0 - 0.04 * sin(t * 5.0 + r.y * 9.0));
            float d = length(q) / R, aa = px * sc / R;
            if (d > 1.6) continue;
            float in_ = smoothstep(1.0 + aa, 1.0 - aa, d);
            float rim = pow(clamp(d, 0.0, 1.0), 5.0) * in_;
            vec2 l = q / R - vec2(-0.42, 0.45);
            float glint = exp(-dot(l, l) * 26.0), back = exp(-dot(l + vec2(-0.80, 0.86), l + vec2(-0.80, 0.86)) * 9.0) * 0.45;
            vec3 film = 0.5 + 0.5 * cos(TAU * (d * 1.2 + q.y / R * 0.3 + r.y + vec3(0.0, 0.33, 0.6)));
            float level = mix(0.35, 1.0, near);
            col = mix(col, col * 1.25 + vec3(0.0, 0.02, 0.07), in_ * level);
            col += (mix(vec3(0.15, 0.40, 1.0), film, 0.35) * rim * 0.9 + vec3(0.9, 0.97, 1.0) * (glint + back) * in_) * level;
            col += vec3(0.05, 0.15, 0.5) * 0.10 * exp(-max(d - 1.0, 0.0) * 6.0) * level;
        }
    }
    return col;
}

// ----------------------------------------------------------------

void main() {
    vec2 uv = (gl_FragCoord.xy * 2.0 - resolution) / min(resolution.x, resolution.y);
    px = 2.0 / min(resolution.x, resolution.y);
    float t = time;
    energy = 0.0;
    for (int i = 0; i < 128; i += 1) energy += max(smoothedNoteStates[i], 0.0);
    energy = min(energy * 0.12, 1.0);
    float since = t < T_ROOM ? 1.0 : fract(beats(t)) * BEAT;
    beatHit = exp(-since * 7.0);

    vec3 col;
    if (t < T_ROOM) col = sceneStars(uv, t);
    else if (t < T_CITY) col = sceneRoom(uv, t);
    else if (t < T_BALL) col = sceneCity(uv, t);
    else if (t < T_BUBBLES) col = sceneBall(uv, t);
    else col = sceneBubbles(uv, t);
    if (credit.x > 0.5) col = credits(col, uv, int(credit.x + 0.5) - 1, credit.y * 60.0, 1.0, 0.8);

    // a flash of light on each cut, and slow fades at the two ends
    float cut = 9.0;                                          // seconds since the last cut
    if (t >= T_ROOM) cut = t - (t < T_CITY ? T_ROOM : t < T_BALL ? T_CITY : t < T_BUBBLES ? T_BALL : T_BUBBLES);
    col = mix(col, vec3(0.85, 0.9, 1.0), 0.9 * exp(-cut * 7.0));
    col *= smoothstep(-0.3, 2.0, t) * smoothstep(T_END, T_END - 4.5, t);

    // film-like: highlights roll off instead of clipping, the corners a little darker, and
    // a trace of noise so that the dark gradients do not band
    col = col * (1.0 + col * 0.12) / (1.0 + col * 0.42) * 1.25;
    col *= 1.0 - 0.16 * dot(uv, uv) / (1.0 + dot(uv, uv));
    col = pow(max(col, 0.0), vec3(0.85));
    col += (hash3(gl_FragCoord.xy + fract(t) * 61.0).x - 0.5) / 200.0;
    fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
