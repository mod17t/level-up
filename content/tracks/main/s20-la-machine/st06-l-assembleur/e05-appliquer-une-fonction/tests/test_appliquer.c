#include "epreuve.h"

void appliquer(int32_t *t, size_t n, int32_t (*f)(int32_t));
int64_t accumuler(const int32_t *t, size_t n, int64_t depart, int64_t (*f)(int64_t, int32_t));

static int32_t doubler(int32_t x) { return 2 * x; }
static int64_t additionner(int64_t acc, int32_t x) { return acc + x; }

TEST(doubler_trois_cases, "Doubler {1, 2, 3}") {
    int32_t t[] = {1, 2, 3};
    int32_t attendu[] = {2, 4, 6};
    APPEL(appliquer, (long)t, 3, (long)doubler);
    EGAL_TABLEAU(attendu, t, 3, "le tableau après appliquer");
}

TEST(additionner_trois_cases, "Additionner {1, 2, 3} à partir de 10") {
    static const int32_t t[] = {1, 2, 3};
    EGAL(16, APPEL(accumuler, (long)t, 3, 10, (long)additionner), "ce que rend accumuler");
}
