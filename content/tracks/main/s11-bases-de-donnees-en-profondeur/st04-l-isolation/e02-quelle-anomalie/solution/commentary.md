- Lire une écriture qui sera annulée : lecture sale, seulement possible en `READ UNCOMMITTED`.
- Une ligne de plus dans la même recherche : fantôme.
- La condition `free > 0` dans l'`UPDATE` fait de la décrémentation une écriture atomique ; la ligne touchée
  dit si la réservation a eu lieu.
- Verrouiller dans des ordres différents crée un cycle d'attente ; l'ordre fixe (par id croissant) l'évite.
- Un `SELECT` ordinaire lit l'ancienne version gardée par le MVCC : il n'attend pas l'écrivain et ne voit rien de
  non validé.
- La ligne absente est protégée par un verrou d'intervalle ; deux verrous d'intervalle se partagent, mais chacun
  bloque l'insertion de l'autre : MySQL détecte le cycle et annule une transaction (erreur 1213).
- InnoDB : `REPEATABLE READ`, avec une photo cohérente par transaction.
