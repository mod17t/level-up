#include "table.h"
#include "tests/surveillance.h"

#undef malloc
#undef calloc
#undef realloc

static long avant_panne;
static bool tout_echoue;

void panne_a_la_demande(long n) {
    avant_panne = n;
    tout_echoue = false;
}

void panne_totale(void) { tout_echoue = true; }

static bool panne(void) {
    if (tout_echoue) return true;
    if (avant_panne == 0) return false;
    avant_panne--;
    return avant_panne == 0;
}

void *malloc_surveille(size_t octets) { return panne() ? NULL : malloc(octets); }
void *calloc_surveille(size_t nombre, size_t octets) { return panne() ? NULL : calloc(nombre, octets); }
void *realloc_surveille(void *bloc, size_t octets) { return panne() ? NULL : realloc(bloc, octets); }
