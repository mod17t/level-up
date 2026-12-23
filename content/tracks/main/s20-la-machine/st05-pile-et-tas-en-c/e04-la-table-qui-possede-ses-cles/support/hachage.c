#include "table.h"

uint32_t hacher(const char *cle) {
    uint32_t h = 2166136261u;
    for (; *cle != '\0'; cle++) h = (h ^ (unsigned char)*cle) * 16777619u;
    return h;
}
