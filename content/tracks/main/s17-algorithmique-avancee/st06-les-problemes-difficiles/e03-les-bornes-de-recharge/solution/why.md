La recherche exacte ne choisit jamais parmi tous les carrefours : à chaque niveau, une rue sans borne ne laisse
que deux choix, ses deux bouts, et chaque niveau consomme une borne du budget k. L'arbre a donc au plus 2ᵏ
feuilles, et chaque nœud coûte O(m) pour trouver une rue non couverte : O(2ᵏ × m), que la ville ait 40 ou 4 000
carrefours.

Pour l'approché, appelons M les rues qui ont déclenché un ajout. Deux rues de M n'ont aucun bout commun (la
seconde aurait sinon déjà une borne). Le meilleur placement doit couvrir chacune d'elles par au moins un de ses
bouts, et ces bouts sont tous différents : il compte au moins |M| bornes. Le placement approché en compte
exactement 2 × |M|, donc au plus deux fois le minimum.
