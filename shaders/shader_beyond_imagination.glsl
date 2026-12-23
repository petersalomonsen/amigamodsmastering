#version 300 es
// Beyond Imagination: new visuals made in code, inspired by the demo the tune was made for.
//
// Music from the Amiga demo "Beyond Imagination" (1991).
//   Music and original demo code: Peter Salomonsen (a.k.a. Devastator)
//   https://demozoo.org/productions/212847/
// The ideas and the movements come from the original code; everything is drawn anew, by
// formulas, also both alphabets.
//
// The scenes, cut to the music (section times below):
//   stars    the flight through stars of the opening, and the credits
//   balls    words made of balls. As in the original, each column of balls is turned a bit
//            more than the one before it, around two axes, so the line twists and curls
//   cruise   the chip wave alone: slow stars and the scroller
//   floor    the tiled floor, stars passing sideways in six speeds, and the scroller
//            swinging up and down, now mirrored in the tiles
//   both     the balls over the floor
//   hall     a floor and a ceiling
//   cruise   the module's loop back to the chip wave, and the fade
// New: the reflections, the light, and the notes that play, as lights on the horizon.
//
// Cheap on purpose: nothing is marched, planes are divisions and stars are looked up by
// cell; a column of balls is only looked into where it covers the pixel.
precision highp float;
precision highp int;

uniform vec2 resolution;
uniform float time;
uniform float smoothedNoteStates[128];
out vec4 fragColor;

const float TAU = 6.2831853;

// ---- the song: a beat is 0.48 s
const float BEAT = 0.480028;
const float T_BALLS = 40.0 * BEAT;     // 19.2 s: the drums
const float T_CRUISE = 120.0 * BEAT;   // 57.6: the chip wave alone
const float T_FLOOR = 186.0 * BEAT;    // 89.3: the drums again
const float T_BOTH = 266.0 * BEAT;     // 127.7
const float T_HALL = 330.0 * BEAT;     // 158.4
const float T_LOOP = 402.0 * BEAT;     // 193.0: back at the chip wave
const float T_FADE = 418.0 * BEAT;     // 200.7: the song starts to fade
const float T_END = 434.0 * BEAT;      // 208.3: and is silent

float px;        // a pixel, in screen units (the shorter side is -1..1)
float right;     // the right edge of the screen, in the same units
float beatHit;   // 1 on the beat, falling to 0; 0 where there are no drums

vec3 hash3(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.xxy + q.yzz) * q.zyx);
}

// the letters and the texts: edit shaders/scrolltext-beyond.txt, then run tools/scrolltext-beyond.mjs
//<text>
// The texts, to read. Edit them in shaders/scrolltext-beyond.txt and run tools/scrolltext-beyond.mjs:
// the numbers below are these letters, packed.
//
// title: MUSIC FROM THE AMIGA DEMO
// title: "BEYOND IMAGINATION"
// title: (1991)
// title: MUSIC AND ORIGINAL DEMO CODE
// title: PETER SALOMONSEN
// title: (A.K.A. DEVASTATOR)
// title: REMASTERED IN
// title: WEBASSEMBLY MUSIC
// title: NEW VISUALS MADE IN CODE,
// title: INSPIRED BY THE DEMO
//
// balls, from 19.4 s:
//   BEYOND IMAGINATION! A DEMO FROM 1991. EVERY BALL IS CALCULATED WHILE YOU WATCH.
//
// scroller, from 57.8 s:
//   IT IS DECEMBER 1990. THE TUNE YOU ARE HEARING IS FINISHED ON AN AMIGA IN NORWAY, THREE DAYS
//   BEFORE CHRISTMAS, AT 23:35. PETER SALOMONSEN, A.K.A. DEVASTATOR, WROTE IT, AND ALSO THE
//   CODE OF THE DEMO IT PLAYED IN, RELEASED ON 1 FEBRUARY 1991.
//
// scroller, from 89.6 s:
//   IT HAD STARS, A TILED FLOOR, AND WORDS MADE OF BALLS THAT TWISTED AS THEY FLEW PAST. ALL OF
//   IT, WITH THE MUSIC, IN 113 KILOBYTES: LESS THAN ONE PHOTO FROM A PHONE TAKES TODAY. THE
//   MOVEMENTS HERE COME FROM THAT OLD CODE, BUT EVERYTHING YOU SEE IS DRAWN ANEW.
//
// balls, from 127.9 s:
//   NO PICTURES, NO FILM. JUST ONE FORMULA FOR EVERY DOT ON THE SCREEN.
//
// scroller, from 158.7 s:
//   THE AMIGA PLAYED FOUR SHORT RECORDINGS AT A TIME. HERE THE SAME NOTES PLAY NEW INSTRUMENTS:
//   THE SAXOPHONE IS A CALCULATED REED, THE BASS A CALCULATED STRING, THE DRUMS ARE FORMULAS.
//   THE LIGHTS ON THE HORIZON ARE THE NOTES THAT PLAY RIGHT NOW. MUSIC AND PICTURE ARE CODE,
//   RUNNING LIVE IN A WEB BROWSER.
//
// scroller, from 193.3 s:
//   MADE WITH WEBASSEMBLY MUSIC: WEBASSEMBLYMUSIC.PAGES.DEV     OPEN IT, AND CHANGE THE CODE!
const uint STROKES[128] = uint[128](4294967295u,4294967295u,4293992317u,4294967295u,4294700956u,4294967295u,4294967295u,4294967295u,4294967295u,
    4294967295u,4294967295u,4294967295u,4294967295u,4294967295u,4294967213u,4294967295u,4294906781u,4294967295u,
    4294907325u,4294967295u,4294967295u,4294967295u,4294967295u,4294967295u,4294967044u,4294967295u,4294967174u,
    4294967295u,4294967057u,4294967295u,4294967264u,4294967295u,4256502685u,4294967159u,4294963673u,4294967295u,
    4294052825u,4294967295u,4281423852u,4294967295u,4281268332u,4294967295u,4027938510u,4294967295u,4134867869u,
    4294967295u,4294963692u,4294967295u,1362607511u,4294967287u,4049328507u,4294967295u,4294618948u,4294967295u,
    4294967295u,4294967295u,4294967295u,4294967295u,4294967295u,4294967295u,4294967295u,4294967295u,4045372377u,
    4294967295u,4294967295u,4294967295u,2264055184u,4294967295u,22527424u,4294965103u,4283513307u,4294967295u,
    4027956672u,4294967295u,4151255246u,4294967295u,4285984974u,4294967295u,2018589147u,4294967295u,2264805312u,
    4294967295u,4294967249u,4294967295u,4294914398u,4294967295u,4280741824u,4294967295u,4294963724u,4294967295u,
    4294109120u,4294967295u,4294959808u,4294967295u,4256502685u,4294967295u,4284988864u,4294967295u,4256502685u,
    4294967076u,2137505216u,4294967282u,4281424347u,4294967295u,4294041580u,4294967295u,4294857020u,4294967295u,
    4294966812u,4294967295u,4294846220u,4294967295u,4294103008u,4294967295u,4279762556u,4294967295u,4294910188u,
    4294967295u,4294967295u,4294967295u,4294967295u,4294967295u,4294967295u,4294967295u,4294967295u,4294967295u,
    4294967295u,4294967295u);
const uint BALL_FONT[64] = uint[64](0u,29696u,0u,0u,0u,0u,0u,24576u,0u,0u,0u,0u,2080u,135296u,1024u,0u,15521390u,64800u,10147507u,11196081u,
    5214364u,19584701u,2807470u,17584752u,11196074u,15390376u,10240u,0u,0u,0u,0u,808448u,0u,16405135u,11196095u,
    18400814u,15255103u,18536127u,17453727u,24823342u,32641183u,589344u,31491106u,18157727u,1082431u,32772383u,
    32575775u,15255086u,9065119u,14243374u,10179231u,19584681u,17333776u,31491134u,29426780u,32575583u,18157905u,
    17046800u,18667121u,0u,0u,0u,0u,0u);
const uint TEXT[245] = uint[245](784308578u,565612580u,881257063u,453609u,764821537u,801792047u,426053677u,915669905u,570662053u,688048929u,
    746991667u,881249635u,685508901u,956455721u,568069487u,691702004u,13537332u,764819812u,285419874u,3737177u,
    872569396u,956455861u,847514991u,563511333u,10414706u,697830633u,631454318u,12251172u,763628449u,688003561u,
    851370030u,3381367u,630663732u,870717696u,798644352u,680266098u,768817778u,553700577u,441262132u,805365075u,
    13262117u,767477875u,781663151u,725225484u,604039246u,885923237u,214629665u,884944320u,215126053u,9627712u,
    12532513u,587356724u,788683055u,631455782u,800479488u,805521984u,613914732u,3336768u,563530098u,788679027u,
    637603886u,567748773u,423890546u,883221593u,9574912u,868883763u,872550412u,9591593u,851376934u,616173580u,
    617283008u,612814899u,10154021u,867354722u,881233152u,866614528u,553798004u,631455795u,632447033u,864485431u,
    746849204u,10154028u,922799401u,872582441u,900991336u,3291763u,289672105u,749121555u,634624175u,632293043u,
    684723443u,784075681u,799211557u,848825332u,8653679u,633010736u,632167680u,616513587u,872476257u,800328040u,
    781638006u,631246068u,797706610u,848824685u,684723055u,750521633u,616443940u,898106149u,635064372u,698568306u,
    803473902u,630665269u,604191296u,12286066u,249453473u,700451822u,634084643u,800588595u,766679424u,869703694u,
    633008180u,768276864u,637672245u,915672239u,604216485u,784076079u,9866496u,630663411u,631456686u,665245760u,
    565379105u,637684089u,855846255u,13839336u,851327346u,866052708u,553863232u,632724736u,848723982u,631455781u,
    632691904u,634583936u,565379123u,932634681u,885975616u,781639026u,872525044u,567019880u,799214584u,866388334u,
    562825280u,565401836u,839010676u,3295589u,570579508u,553860321u,598874304u,634526517u,852701220u,3308457u,
    604133940u,13557106u,637688993u,752278703u,872475873u,699402600u,13584935u,684723119u,851345445u,12254889u,
    872570017u,800590184u,872626548u,805521512u,839096428u,13797865u,3898350u,598162797u,9627712u,902969968u,
    847513970u,616443941u,902300453u,666540974u,635083520u,553839168u,9067968u,870251682u,565505189u,702286180u,
    635177524u,634337378u,15124653u,598162797u,580349978u,764886241u,901225250u,809122419u,248404449u,223588u,
    817627136u,883166117u,616173580u,780568768u,684722535u,616443941u,869716069u,848824553u,684723055u,699797541u,
    630196327u,629681133u,9628665u,698227561u,799492206u,423919790u,901026905u,553794163u,851183918u,565877225u,
    764821548u,616443951u,634543141u,747057202u,867892079u,243567525u,3806123u,864512356u,851396724u,565599369u,
    634019123u,934973476u,869144741u,967977829u,701455168u,14572451u,567753334u,565447916u,782502244u,630388928u,
    818866764u,9591977u,684723810u,764821541u,47u);
const vec3 SCROLLS[4] = vec3[4](vec3(57.80, 79.0, 239.0), vec3(89.60, 318.0, 257.0), vec3(158.70, 642.0, 301.0), vec3(193.30, 943.0, 89.0));   // start time, first letter, length
const vec3 BALL_TEXTS[2] = vec3[2](vec3(19.40, 0.0, 79.0), vec3(127.90, 575.0, 67.0));   // start time, first letter, length
const ivec2 TITLES[10] = ivec2[10](ivec2(1032,25), ivec2(1057,20), ivec2(1077,6), ivec2(1083,28), ivec2(1111,16), ivec2(1127,19), ivec2(1146,13), ivec2(1159,17), ivec2(1176,25), ivec2(1201,20));
const float COLUMNS = 7.0;   // columns of balls a beat
//</text>

int charAt(int i) { return int((TEXT[i / 5] >> uint(6 * (i % 5))) & 63u); }

// ---------------------------------------------------------------- letters of bent tube

vec2 gridPoint(uint n) { return vec2(float(n % 3u), float(n / 3u)); }
// from p to the nearest point of a letter's strokes; the letter is 2 wide and 4 high
vec2 toStroke(int ch, vec2 p) {
    vec2 best = vec2(9.0);
    uint w = STROKES[ch * 2], next = STROKES[ch * 2 + 1];
    uint a = w & 15u;
    for (int i = 1; i < 16; i++) {
        w = i == 8 ? next : w >> 4;
        uint b = w & 15u;
        if (a != 15u && b != 15u) {
            vec2 A = gridPoint(a), ab = gridPoint(b) - A;
            vec2 d = A + ab * clamp(dot(p - A, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0) - p;
            if (dot(d, d) < dot(best, best)) best = d;
        } else if (a == 15u && b == 15u) break;
        a = b;
    }
    return best;
}
// a letter as a shiny tube: colour and coverage. aa = a pixel, in the letter's units
vec4 tube(int ch, vec2 p, float aa, float shine, vec3 low, vec3 high) {
    const float W = 0.40;
    vec2 d = toStroke(ch, p);
    float r = length(d);
    float cover = smoothstep(W + aa * 0.7, W - aa * 0.7, r);
    if (cover <= 0.0) return vec4(0.0);
    vec3 n = vec3(-d / W, sqrt(max(0.0, 1.0 - r * r / (W * W))));
    float up = n.y * 0.5 + 0.5;
    // chrome: a bright sky above, a dark ground below, the edge between them on the tube
    vec3 c = mix(low, high, smoothstep(0.0, 1.0, p.y / 4.0)) * (0.25 + 0.95 * smoothstep(0.32, 0.62, up));
    c += vec3(1.0) * (0.85 * pow(max(dot(n, normalize(vec3(-0.35, 0.65, 0.68))), 0.0), 24.0) + shine * 0.8 * n.z);
    return vec4(c, cover);
}

// a line of text, centred
vec3 title(vec3 col, vec2 uv, int line, vec2 centre, float cell, float shown, float shine, vec3 low, vec3 high) {
    if (shown <= 0.0) return col;
    int n = TITLES[line].y;
    vec2 p = (uv - centre) / cell + vec2(1.5 * float(n) - 0.5, 2.0);
    if (p.y < -1.5 || p.y > 5.5 || p.x < -2.0 || p.x > float(3 * n) + 1.0) return col;
    int i = int(floor((p.x + 0.5) / 3.0));
    vec4 t = vec4(0.0);
    float glow = 0.0;
    for (int k = max(i - 1, 0); k <= min(i + 1, n - 1); k++) {                      // the glow reaches the letters beside
        int ch = charAt(TITLES[line].x + k);
        if (ch == 0) continue;
        vec2 q = p - vec2(3.0 * float(k), 0.0);
        float come = clamp(shown * (float(n) + 5.0) - float(k), 0.0, 5.0) / 5.0;    // one letter after the other
        float d = length(toStroke(ch, q));
        glow = max(glow, come * exp(-3.0 * d) * smoothstep(1.5, 0.8, d));
        if (k == i) {
            t = tube(ch, q, px / cell, exp(-pow(uv.x / right * 2.0 - shine, 2.0) * 9.0), low, high);
            t.a *= come;
        }
    }
    col = col * (1.0 - 0.5 * glow) + high * 0.30 * glow;
    return mix(col, t.rgb, t.a);
}

// ---------------------------------------------------------------- the scroller

const float LETTER = 0.128;      // a letter's width on the screen

// the text passing at height y; mirror < 1: its reflection, this strong
vec3 scroller(vec3 col, vec2 uv, float t, float y, float strength, vec3 low, vec3 high) {
    float unit = LETTER / 3.0;
    if (abs(uv.y - y) > 4.0 * unit) return col;
    for (int k = 0; k < SCROLLS.length(); k++) {
        float x = (uv.x - right) / LETTER + (t - SCROLLS[k].x) * 5.0 / BEAT;      // in letters
        if (x < 0.0 || x >= SCROLLS[k].z) continue;
        int ch = charAt(int(SCROLLS[k].y) + int(x));
        vec2 p = vec2(fract(x) * 3.0 - 0.5, (uv.y - y) / unit + 2.0);
        float sweep = fract((t / BEAT) / 8.0) * 6.0 - 3.0;
        vec4 c = tube(ch, p, px / unit, 0.7 * exp(-pow(uv.x / right * 2.0 - sweep, 2.0) * 9.0), low, high);
        float shade = exp(-2.2 * max(0.0, length(toStroke(ch, p - vec2(0.22, -0.28))) - 0.35));
        col *= 1.0 - 0.65 * strength * shade;                                       // a shadow to read against
        return mix(col, c.rgb, c.a * strength);
    }
    return col;
}

// ---------------------------------------------------------------- stars

// stars flying towards the viewer: sheets of cells through the depth, one star a cell
vec3 starfield(vec2 uv, float travel, float amount) {
    const int LAYERS = 9;
    vec3 col = vec3(0.0);
    for (int i = 0; i < LAYERS; i++) {
        float h = float(i) / float(LAYERS) - travel;
        float z = 0.05 + fract(h), near = 1.0 - fract(h);
        vec2 w = uv * z * 2.4;
        vec2 c = floor(w);
        vec3 r = hash3(c + floor(h) * 17.0 + float(i) * 31.7);
        if (r.z > amount) continue;
        vec2 d = (w - c - 0.25 - 0.5 * r.xy) / (z * 2.4);                          // on the screen, from the star
        float size = 0.0018 + 0.0075 * near * near;
        float d2 = dot(d, d), reach = size * 7.0 + 2.0 * px;
        if (d2 > reach * reach) continue;
        float b = 1.6 * exp(-d2 / (size * size + px * px * 0.5));
        b += 0.22 * near * pow(max(0.0, 1.0 - sqrt(d2) / reach), 3.0);
        vec2 s = abs(d) / size;                                                     // the near ones sparkle
        b += near * near * 0.7 * (exp(-s.x * 3.0 - s.y * 0.7) + exp(-s.y * 3.0 - s.x * 0.7));
        vec3 tint = mix(vec3(0.6, 0.75, 1.0), vec3(1.0, 0.9, 0.8), r.z / amount);
        col += tint * b * smoothstep(1.0, 0.75, fract(h)) * smoothstep(0.0, 0.06, fract(h)) * (0.25 + near);
    }
    return col;
}

// stars passing sideways in six speeds, 1 to 6, as the original's
vec3 sideStars(vec2 uv, float t) {
    vec3 col = vec3(0.0);
    for (int i = 1; i <= 6; i++) {
        float f = float(i);
        vec2 w = vec2(uv.x + t * 0.055 * f, uv.y + f * 0.037) / vec2(0.42, 0.11);
        vec2 c = floor(w);
        vec3 r = hash3(c + f * 57.0);
        vec2 d = (w - c - vec2(0.1 + 0.8 * r.x, 0.2 + 0.6 * r.y)) * vec2(0.42, 0.11);
        float size = 0.0014 + 0.0005 * f;
        col += mix(vec3(0.6, 0.7, 1.0), vec3(1.0, 0.95, 0.9), r.z) * (0.18 + 0.17 * f) * exp(-dot(d, d) / (size * size + px * px * 0.4));
    }
    return col;
}

// ---------------------------------------------------------------- words made of balls

const float FOCUS = 3.0;                          // one ball is one unit wide, more or less
#define DISTANCE (34.0 * max(1.0, 1.35 / right))  // further away on an upright screen: more letters fit
const float CAMERA = 4.4;                         // the camera's height over the floor, in balls

// mirror: seen in the floor. col, depth: what is behind
vec4 balls(vec2 uv, float t, float start, float lift, bool mirror) {
    const int SIDE = 22;                          // columns on each side of the middle
    int k = t < T_CRUISE ? 0 : 1;
    float columns = (t - BALL_TEXTS[k].x) / BEAT * COLUMNS - float(SIDE);         // the one in the middle
    int first = int(floor(columns));
    float part = columns - float(first);
    float u = t - start;
    // the two angles, and how much more each column is turned than the one before it.
    // Calm enough to read, but every 32 beats the line rolls over, twisting as it goes
    float beat = mod(u / BEAT, 32.0), wild = smoothstep(25.0, 28.5, beat) * smoothstep(32.0, 29.5, beat);
    float turn = floor(u / BEAT / 32.0), side = mod(turn, 2.0) * 2.0 - 1.0;
    float ax = 0.30 * sin(u * 0.75) + side * TAU * smoothstep(26.0, 32.0, beat), ay = 0.36 * sin(u * 0.49);
    float bx = 0.012 * sin(u * 0.9) + side * 0.085 * wild, by = 0.020 * sin(u * 0.61);
    float x0 = -float(SIDE) - part;
    vec2 rx = vec2(cos(ax + bx * x0), sin(ax + bx * x0)), ry = vec2(cos(ay + by * x0), sin(ay + by * x0));
    vec2 dx = vec2(cos(bx), sin(bx)), dy = vec2(cos(by), sin(by));
    float nearest = 1e9;
    vec4 hit = vec4(0.0);
    for (int i = 0; i <= 2 * SIDE; i++) {
        float x = x0 + float(i);
        vec2 cx = rx, cy = ry;
        rx = vec2(rx.x * dx.x - rx.y * dx.y, rx.y * dx.x + rx.x * dx.y);
        ry = vec2(ry.x * dy.x - ry.y * dy.y, ry.y * dy.x + ry.x * dy.y);
        int c = first - SIDE + i, letter = c / 6;
        if (c < 0 || c % 6 == 5 || letter >= int(BALL_TEXTS[k].z)) continue;
        uint bits = (BALL_FONT[charAt(int(BALL_TEXTS[k].y) + letter)] >> uint(5 * (c % 6))) & 31u;
        if (bits == 0u) continue;
        // the middle of the column, 3 balls in front of the axis, and the step to the next row
        vec3 mid = vec3(x, 3.0 * cx.y, -3.0 * cx.x), row = vec3(0.0, cx.x, cx.y);
        mid = vec3(mid.x * cy.x - mid.z * cy.y, mid.y + lift, mid.x * cy.y + mid.z * cy.x);
        row = vec3(-row.z * cy.y, row.y, row.z * cy.x);
        if (mirror) { mid.y = -2.0 * CAMERA - mid.y; row.y = -row.y; }
        // does it come near this pixel at all?
        float s = FOCUS / (mid.z + DISTANCE);
        vec2 q = uv / s - mid.xy;
        vec2 dir = row.xy;
        q -= dir * clamp(dot(q, dir) / max(dot(dir, dir), 1e-4), -2.0, 2.0);
        if (dot(q, q) > 1.7) continue;
        for (int j = 0; j < 5; j++) {
            if ((bits >> uint(j) & 1u) == 0u) continue;
            vec3 b = mid + row * float(j - 2);
            if (b.z > nearest) continue;
            float sb = FOCUS / (b.z + DISTANCE);
            vec2 d = (uv / sb - b.xy) / 0.49;
            float r2 = dot(d, d), aa = px / sb / 0.49;
            if (r2 > 1.0 + aa) continue;
            vec3 n = vec3(d, sqrt(max(0.0, 1.0 - r2)));
            if (mirror) n.y = -n.y;
            float light = max(dot(n, normalize(vec3(-0.45, 0.7, 0.55))), 0.0);
            vec3 tint = 0.55 + 0.45 * cos(TAU * (0.09 + 0.012 * float(c) + 0.05 * float(j) + vec3(0.0, 0.16, 0.45)));
            tint = mix(tint * tint * 1.25, vec3(1.0, 0.74, 0.06), 0.68);                          // mostly yellow, as they were
            vec3 c3 = tint * (0.10 + 0.95 * light) + vec3(0.12, 0.10, 0.35) * pow(1.0 - n.z, 2.0) * 1.6;
            c3 += vec3(1.0, 0.97, 0.9) * (0.95 * pow(max(dot(n, normalize(vec3(-0.27, 0.45, 0.85))), 0.0), 60.0) + 0.25 * beatHit * n.z);
            c3 *= clamp(1.25 - 0.022 * (b.z + 14.0), 0.35, 1.25);
            float cover = smoothstep(1.0 + aa, 1.0 - aa, r2);
            if (cover > 0.5) nearest = b.z;
            hit = vec4(mix(hit.rgb, c3, max(cover, 1.0 - step(0.01, hit.a))), max(hit.a, cover));
        }
    }
    return hit;
}

// ---------------------------------------------------------------- the floor

// a checkerboard, averaged over a pixel (w wide on the floor): grey far away, no flicker
float checker(vec2 p, vec2 w) {
    vec2 i = 2.0 * (abs(fract((p - 0.5 * w) * 0.5) - 0.5) - abs(fract((p + 0.5 * w) * 0.5) - 0.5)) / w;
    return 0.5 - 0.5 * i.x * i.y;
}
// the notes that play now, as lights along the horizon: h = height over it
vec3 noteLights(float x, float h, float t) {
    float n = (x / right * 0.5 + 0.5) * 40.0 + 44.0;       // the tune's three octaves, and a bit
    vec3 col = vec3(0.0);
    for (int k = -1; k <= 1; k++) {
        float i = floor(n) + float(k), d = n - i - 0.5;
        float v = clamp(smoothedNoteStates[int(clamp(i, 0.0, 127.0))] * 0.5 + 0.5, 0.0, 1.0);
        if (v < 0.01) continue;
        vec3 tint = 0.6 + 0.4 * cos(TAU * (i / 12.0 + vec3(0.0, 0.33, 0.67)));
        col += tint * v * (exp(-d * d * 7.0) * exp(-h * (9.0 - 5.0 * v)) + 0.35 * exp(-d * d * 3.5 - h * 14.0));
    }
    return col;
}
const float HORIZON = -0.02;
vec3 floorScene(vec2 uv, float t, float from, bool hall, vec3 dark, vec3 light, vec3 glow) {
    float h = uv.y - HORIZON;
    bool above = h > 0.0;
    float a = abs(h);
    vec3 sky = glow * (0.85 * exp(-a * 5.5) + 0.35 * exp(-a * 30.0) * (1.0 + beatHit));
    sky += noteLights(uv.x, a, t);
    if (above && !hall) return sky + sideStars(uv, t) * smoothstep(0.0, 0.25, h) + vec3(0.01, 0.0, 0.03);
    // a tile is 5 balls wide; the camera moves over them, swaying
    float s = max(a, 1e-3) / CAMERA;
    vec2 p = vec2(uv.x, FOCUS) / s / 5.0;
    vec2 w = vec2(px / s, FOCUS * px / (s * s * CAMERA)) / 5.0;
    float u = t - from;
    p += vec2(1.6 * sin(u * 0.33) + (above ? 0.5 : 0.0), u / BEAT * 0.5);
    float tile = checker(p, max(w, 1e-4));
    vec3 col = mix(dark, light, tile);
    // some tiles light up on the beat
    vec2 id = floor(p);
    float beat = floor(t / BEAT);
    float lit = step(0.94, hash3(id + beat * 7.3).x) * beatHit + step(0.94, hash3(id + (beat - 1.0) * 7.3).x) * beatHit * 0.25;
    vec2 e = abs(fract(p) - 0.5);
    col += glow * lit * 1.8 * smoothstep(0.5, 0.40, max(e.x, e.y)) * smoothstep(1.2, 0.2, w.y);
    float far = exp(-a * 7.0);
    col = mix(col * (0.35 + 0.9 * smoothstep(0.0, 0.9, a)), glow * 0.55, far * 0.75);
    // polished: the horizon and the lights mirrored in it, more the flatter one looks
    return col + sky * (0.25 + 0.4 * far);
}

vec3 image(vec2 uv, float t) {
    vec3 ice0 = vec3(0.20, 0.35, 1.0), ice1 = vec3(0.65, 0.98, 1.0), gold0 = vec3(1.0, 0.35, 0.25), gold1 = vec3(1.0, 0.88, 0.40);
    if (t < T_BALLS) {
        // the stars turn towards new directions, as they did
        vec2 way = vec2(0.5 * sin(t * 0.21), 0.3 * sin(t * 0.33));
        vec3 col = starfield(uv + way, t * 0.10, 0.75) + vec3(0.02, 0.01, 0.06) * (1.0 - 0.4 * uv.y);
        float sh = mod(t, 5.0) * 1.6 - 3.0;
        // the three screens: fades in between the first two times (s), out between the last two
        float a = smoothstep(0.6, 2.0, t) * smoothstep(6.6, 5.9, t);
        float b = smoothstep(6.7, 8.0, t) * smoothstep(12.8, 12.1, t);
        float c = smoothstep(12.9, 14.2, t) * smoothstep(19.2, 18.5, t);
        float small = min(0.034, right / 46.0), name = min(0.052, right / 31.0);
        col = title(col, uv, 0, vec2(0.0, 5.4 * name), small, a, sh, ice0, ice1);
        col = title(col, uv, 1, vec2(0.0, 0.0), name, a, sh, gold0, gold1);
        col = title(col, uv, 2, vec2(0.0, -5.4 * name), small, a, sh, ice0, ice1);
        col = title(col, uv, 3, vec2(0.0, 5.4 * name), small, b, sh, ice0, ice1);
        col = title(col, uv, 4, vec2(0.0, 0.0), name, b, sh, gold0, gold1);
        col = title(col, uv, 5, vec2(0.0, -5.4 * name), small, b, sh, ice0, ice1);
        col = title(col, uv, 6, vec2(0.0, 7.8 * name), small, c, sh, ice0, ice1);
        col = title(col, uv, 7, vec2(0.0, 2.4 * name), name, c, sh, gold0, gold1);
        col = title(col, uv, 8, vec2(0.0, -3.0 * name), small, c, sh, ice0, ice1);
        return title(col, uv, 9, vec2(0.0, -7.4 * name), small, c, sh, ice0, ice1);
    }
    if (t < T_CRUISE) {
        float u = t - T_BALLS;
        vec3 col = starfield(uv + vec2(0.35 * sin(u * 0.3), 0.25 * sin(u * 0.23)), t * 0.14, 0.6) * 0.8;
        col += vec3(0.05, 0.02, 0.13) * exp(-1.6 * dot(uv, uv)) * (1.0 + beatHit) + vec3(0.01, 0.005, 0.03);
        vec4 b = balls(uv, t, T_BALLS, 0.0, false);
        return mix(col, b.rgb, b.a);
    }
    if (t < T_FLOOR || t >= T_LOOP) {
        bool last = t >= T_LOOP;
        float u = t - (last ? T_LOOP : T_CRUISE);
        vec2 way = vec2(0.6 * sin(u * 0.17), 0.35 * cos(u * 0.13));
        vec3 col = starfield(uv + way, (last ? 20.0 : 0.0) + u * 0.055, 0.8);
        // a thin cloud of colour, and the chip wave's notes as lights through the middle
        float cloud = 0.5 + 0.25 * sin(uv.x * 2.1 + u * 0.21 + sin(uv.y * 3.0 - u * 0.17)) + 0.25 * sin(uv.y * 2.7 - uv.x * 1.3 - u * 0.13);
        col += mix(vec3(0.02, 0.03, 0.12), last ? vec3(0.16, 0.05, 0.10) : vec3(0.10, 0.03, 0.18), cloud) * cloud;
        col += noteLights(uv.x, abs(uv.y - 0.08), t) * 0.8;
        return scroller(col, uv, t, -0.62 + 0.05 * sin(uv.x * 2.0 - t * 1.6), 1.0, ice0, ice1);
    }
    if (t < T_BOTH) {
        vec3 col = floorScene(uv, t, T_FLOOR, false, vec3(0.05, 0.01, 0.16), vec3(0.24, 0.05, 0.42), vec3(0.42, 0.16, 0.95));
        // it swings up and down, two waves on top of each other, and never touches the floor
        float u = t - T_FLOOR, ground = -0.50;
        float y = 0.02 + 0.30 * sin(u * 0.9) + 0.07 * sin(u * 1.8 + 1.0) + 0.035 * sin(uv.x * 2.4 - u * 2.6);
        if (uv.y < ground + 0.2) col = scroller(col, vec2(uv.x + 0.004 * sin(uv.y * 90.0 + t * 3.0), 2.0 * ground - uv.y), t, y, 0.45 * smoothstep(-1.4, -0.6, uv.y), gold0, gold1);
        return scroller(col, uv, t, y, 1.0, gold0, gold1);
    }
    if (t < T_HALL) {
        vec3 col = floorScene(uv, t, T_BOTH, false, vec3(0.01, 0.05, 0.14), vec3(0.03, 0.22, 0.40), vec3(0.10, 0.45, 0.95));
        vec2 v = uv - vec2(0.0, HORIZON);
        vec4 b = balls(v, t, T_BOTH, 2.9, false);
        if (b.a < 1.0 && v.y < 0.0) {
            vec4 m = balls(v + vec2(0.003 * sin(v.y * 110.0 + t * 3.0), 0.0), t, T_BOTH, 2.9, true);
            col = mix(col, m.rgb, m.a * 0.45);
        }
        return mix(col, b.rgb, b.a);
    }
    vec3 col = floorScene(uv, t, T_HALL, true, vec3(0.12, 0.01, 0.07), vec3(0.42, 0.07, 0.16), vec3(1.0, 0.38, 0.22));
    float y = -0.30 + 0.12 * sin((t - T_HALL) * 0.9) + 0.035 * sin(uv.x * 2.4 - t * 2.6), ground = -0.58;
    if (uv.y < ground + 0.2) col = scroller(col, vec2(uv.x + 0.004 * sin(uv.y * 90.0 + t * 3.0), 2.0 * ground - uv.y), t, y, 0.40, ice0, ice1);
    return scroller(col, uv, t, y, 1.0, ice0, ice1);
}

void main() {
    vec2 uv = (gl_FragCoord.xy * 2.0 - resolution) / min(resolution.x, resolution.y);
    px = 2.0 / min(resolution.x, resolution.y);
    right = resolution.x / min(resolution.x, resolution.y);
    float t = max(time, 0.0);
    bool drums = (t >= T_BALLS && t < T_CRUISE) || (t >= T_FLOOR && t < T_LOOP);
    beatHit = drums ? exp(-fract(t / BEAT) * BEAT * 7.0) : 0.0;

    vec3 col = image(uv, t);

    // a flash of light on each cut, and slow fades at the two ends, the last with the song's
    float cut = t - (t < T_BALLS ? -9.0 : t < T_CRUISE ? T_BALLS : t < T_FLOOR ? T_CRUISE : t < T_BOTH ? T_FLOOR : t < T_HALL ? T_BOTH : t < T_LOOP ? T_HALL : T_LOOP);
    col = mix(col, vec3(0.85, 0.9, 1.0), 0.85 * exp(-cut * 7.0));
    col *= smoothstep(-0.2, 1.5, t) * smoothstep(T_END, T_FADE + 3.0, t);

    // highlights roll off instead of clipping, the corners a little darker, and a trace of
    // noise so that the dark gradients do not band
    col = col * (1.0 + col * 0.12) / (1.0 + col * 0.42) * 1.25;
    col *= 1.0 - 0.16 * dot(uv, uv) / (1.0 + dot(uv, uv));
    col = pow(max(col, 0.0), vec3(0.85));
    col += (hash3(gl_FragCoord.xy + fract(t) * 61.0).x - 0.5) / 200.0;
    fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
