## Ticket ARE-842 · Le partage de la cagnotte

`PrizePool` (ci-contre) partage la cagnotte d'un tournoi entre les premières places. Deux rapports :

1. « La cagnotte de 100,00 € partagée en trois parts égales : 33,33 € chacun, il manque un centime. »
2. « Le tournoi paie trois places, et l'équipe classée 4e a reçu un virement de 0 €. Avec seulement deux équipes
   classées, la page plante. »

Les règles, que le code doit respecter :

- `split(int $totalCents, array $weights): array` : partage `$totalCents` (en centimes) proportionnellement aux
  poids (entiers strictement positifs), et renvoie une part en centimes par poids, dans l'ordre. La **somme des
  parts vaut exactement le total**. Chaque part vaut sa part exacte arrondie par défaut ; les centimes restants
  vont, un par un, aux parts dont le reste de la division était le plus grand, à égalité à la mieux classée. Un
  total négatif ou une liste de poids vide ou contenant un poids non positif lève une `InvalidArgumentException`.
- `payout(array $ranking, int $totalCents, array $weights): array` : paie les équipes du classement (de la
  première à la dernière) selon les poids des places. Renvoie équipe ⇒ centimes, dans l'ordre du classement, sans
  aucune équipe non payée. S'il y a moins d'équipes classées que de places, la cagnotte entière est partagée selon
  les poids des places occupées.
