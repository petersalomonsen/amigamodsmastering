// The test program for tools/fit-models.py: a Faust DSP compiled to C (as dsp.c,
// with -cn mydsp), rendered at 44.1 kHz with its controls set by name.
//   pm <seconds> [name=value ...] [off=<s>]   float32 mono to stdout, gate on at 0
// "off" lets the gate go at that time.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define FAUSTFLOAT float
#include "faust/gui/CInterface.h"
#include "dsp.c"
typedef struct { const char* name; float* zone; } Ctl;
static Ctl ctl[64]; static int nctl = 0;
static void add(void* ui, const char* l, float* z) { ctl[nctl].name = l; ctl[nctl++].zone = z; }
static void addS(void* ui, const char* l, float* z, float i, float a, float b, float s) { add(ui, l, z); }
static void box(void* ui, const char* l) {} static void close_(void* ui) {}
static void bar(void* ui, const char* l, float* z, float a, float b) {}
static void decl(void* ui, float* z, const char* k, const char* v) {}
static float* find(const char* n) { for (int i = 0; i < nctl; i++) if (!strcmp(ctl[i].name, n)) return ctl[i].zone; fprintf(stderr, "no control %s\n", n); exit(1); }
int main(int argc, char** argv) {
    mydsp* d = newmydsp(); initmydsp(d, 44100);
    UIGlue g = {0}; g.openTabBox = box; g.openHorizontalBox = box; g.openVerticalBox = box; g.closeBox = close_;
    g.addButton = add; g.addCheckButton = add; g.addVerticalSlider = addS; g.addHorizontalSlider = addS; g.addNumEntry = addS;
    g.addHorizontalBargraph = bar; g.addVerticalBargraph = bar; g.declare = decl;
    buildUserInterfacemydsp(d, &g);
    double secs = atof(argv[1]), off = 1e9;
    for (int i = 2; i < argc; i++) { char* e = strchr(argv[i], '='); *e = 0; if (!strcmp(argv[i], "off")) off = atof(e + 1); else *find(argv[i]) = atof(e + 1); }
    *find("gate") = 1;
    int n = (int)(secs * 44100); float out[64]; float* outs[1] = { out };
    for (int s = 0; s < n; s += 64) {
        if (s >= off * 44100) *find("gate") = 0;
        computemydsp(d, 64, NULL, outs);
        fwrite(out, sizeof(float), 64, stdout);
    }
    return 0;
}
