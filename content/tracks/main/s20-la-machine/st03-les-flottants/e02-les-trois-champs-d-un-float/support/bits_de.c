#include "flottant.h"

#include <string.h>

uint32_t bits_de(float x) {
    uint32_t bits;
    memcpy(&bits, &x, sizeof bits);
    return bits;
}
