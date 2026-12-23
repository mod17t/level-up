"""Compter codes et répartitions, modulo un premier."""

P = 1_000_000_007


def _factorielles(n):
    fact = [1] * (n + 1)
    for i in range(1, n + 1):
        fact[i] = fact[i - 1] * i % P
    inv = [1] * (n + 1)
    inv[n] = pow(fact[n], P - 2, P)
    for i in range(n, 0, -1):            # 1/(i-1)! = i × 1/i!
        inv[i - 1] = inv[i] * i % P
    return fact, inv


def codes_valides(n, A, m):
    fact, inv = _factorielles(m)
    total = 0
    for i in range(m + 1):
        # i symboles obligatoires choisis sont absents : il reste A - i symboles pour chaque position
        terme = fact[m] * inv[i] % P * inv[m - i] % P * pow(A - i, n, P) % P
        total += -terme if i % 2 else terme
    return total % P


def rangements(n, k, c):
    fact, inv = _factorielles(n + k)

    def comb(a, b):
        if b < 0 or b > a:
            return 0
        return fact[a] * inv[b] % P * inv[a - b] % P

    total = 0
    i = 0
    while i <= k and i * (c + 1) <= n:
        # i quais choisis reçoivent d'office c + 1 colis ; le reste est réparti librement
        terme = comb(k, i) * comb(n - i * (c + 1) + k - 1, k - 1) % P
        total += -terme if i % 2 else terme
        i += 1
    return total % P
