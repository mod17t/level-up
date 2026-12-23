#include <string.h>
#include "p8.h"

void p8_charger(struct p8 *p, const uint8_t *programme, size_t taille) {
    memset(p, 0, sizeof *p);
    memcpy(p->memoire, programme, taille);
}

enum p8_fin p8_executer(struct p8 *p, int tours_max) {
    for (int tour = 0; tour < tours_max; tour++) {
        /* Chercher : deux octets ; pc avance avant l'exécution, et reboucle à 256. */
        uint8_t premier = p->memoire[p->pc];
        uint8_t n = p->memoire[(uint8_t)(p->pc + 1)];
        p->pc = (uint8_t)(p->pc + 2);
        /* Décoder. */
        uint8_t *a = &p->r[(premier >> 2) & 3];
        uint8_t b = p->r[premier & 3];
        /* Exécuter. */
        switch (premier >> 4) {
            case 0x0: return P8_ARRET;
            case 0x1: *a = n; break;
            case 0x2: *a = p->memoire[n]; break;
            case 0x3: p->memoire[n] = *a; break;
            case 0x4: *a = b; break;
            case 0x5: *a = (uint8_t)(*a + b); p->z = *a == 0; break;
            case 0x6: *a = (uint8_t)(*a - b); p->z = *a == 0; break;
            case 0x7: *a = *a & b; p->z = *a == 0; break;
            case 0x8: p->pc = n; break;
            case 0x9: if (p->z) p->pc = n; break;
            case 0xA: *a = p->memoire[b]; break;
            case 0xB: p->memoire[b] = *a; break;
            case 0xC: p->r[3] = p->pc; p->pc = n; break;
            case 0xD: p->pc = p->r[3]; break;
            default: return P8_INCONNUE;
        }
    }
    return P8_TROP_LONG;
}
