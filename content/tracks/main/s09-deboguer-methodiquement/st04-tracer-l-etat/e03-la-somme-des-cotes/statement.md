## Ticket ARE-832 · La somme des cotes

`EloTable` (ci-contre) tient les cotes Elo des équipes d'Arène. Les règles :

- une équipe qui n'a jamais joué a une cote de **1500** ;
- l'espérance de score de A contre B vaut `1 / (1 + 10 ** ((cote de B - cote de A) / 400))` : 0,5 entre deux
  équipes de même cote, plus de 0,5 pour la mieux cotée ;
- après un match, chaque équipe reçoit `32 × (score obtenu − espérance)`, le score valant 1 pour une victoire,
  0,5 pour un nul, 0 pour une défaite. Les deux espérances sont calculées avec les cotes **d'avant** le match ;
- ce que gagne une équipe, l'autre le perd : **la somme des cotes ne change jamais**.

Signatures : `play(string $home, string $away, float $homeScore): void` (le score de l'équipe à domicile),
`rating(string $team): float`, `ratings(): array` (équipe ⇒ cote, de la meilleure à la moins bonne, à égalité
par nom).

La somme dérive, et un deuxième bug fait gagner trop de points aux favoris. Trouve et corrige les deux. Ne
réécris pas la classe : trace, vérifie l'invariant, corrige les lignes fautives.
