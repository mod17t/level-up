from bisect import bisect_right


def meilleure_prime(missions):
    """meilleur[i] : la meilleure prime avec les i missions qui finissent le plus tôt."""
    missions = sorted(missions, key=lambda m: m[1])
    fins = [fin for _, fin, _ in missions]
    meilleur = [0] * (len(missions) + 1)
    for i, (debut, fin, prime) in enumerate(missions, start=1):
        # Missions compatibles : celles qui finissent au plus tard au début de celle-ci, parmi les i - 1 premières.
        compatibles = bisect_right(fins, debut, 0, i - 1)
        meilleur[i] = max(meilleur[i - 1], meilleur[compatibles] + prime)
    return meilleur[-1]
