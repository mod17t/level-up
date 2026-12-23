#ifndef MESURES_H
#define MESURES_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

bool extremes(const int32_t *t, size_t n, int32_t *mini, int32_t *maxi);
void inverser(int32_t *t, size_t n);
void deplacer(int32_t *t, size_t source, size_t destination, size_t n);

#endif
