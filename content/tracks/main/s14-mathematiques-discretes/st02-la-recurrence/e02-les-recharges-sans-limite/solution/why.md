Si les durées n, n + 1, …, n + p − 1 sont toutes possibles, avec p = min(a, b), alors toute durée m ≥ n l'est :
par récurrence forte, m − p est soit l'une de ces p durées, soit une durée plus grande déjà démontrée possible,
et on lui ajoute un bloc de p. Ces p durées consécutives jouent le rôle des p cas de base dont l'hérédité « reculer
de p » a besoin. La boucle peut donc s'arrêter dès qu'elle les a trouvées. Quand a et b ont un PGCD d > 1, ces p
durées consécutives n'arrivent jamais, car seules les durées multiples de d sont possibles : il faut le détecter
avant la boucle.
