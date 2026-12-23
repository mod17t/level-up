## Ticket FLO-1142 · Le chemin critique

Avant chaque modification du `.gitlab-ci.yml`, l'équipe veut savoir combien de temps prendra le pipeline et quels
jobs le fixent. Écris `PipelinePlan::schedule(array $stages, array $jobs): array`.

- `$stages` : les noms des stages, dans l'ordre.
- `$jobs` : `nom => ['stage' => …, 'duration' => <secondes>, 'needs' => [...]]` ; la clé `needs` est facultative.

On suppose assez de machines pour lancer tous les jobs prêts en même temps.

- Un job **sans** clé `needs` attend tous les jobs des stages **précédents** ; il démarre quand le dernier d'entre
  eux a fini (à 0 s'il n'y en a aucun).
- Un job **avec** `needs` démarre quand le dernier de ses `needs` a fini (à 0 si la liste est vide). Un `needs`
  peut viser un job du même stage ou d'un stage précédent.
- Fin = début + durée.

Le résultat :

- `jobs` : `nom => ['start' => …, 'end' => …]`, trié par nom ;
- `duration` : la plus grande fin (0 sans job) ;
- `critical` : le chemin critique, du premier job au dernier. Il se termine par le job qui finit le plus tard ; on
  remonte ensuite, à chaque fois, vers le job attendu qui a fini le plus tard. Entre plusieurs candidats à égalité,
  on prend le premier par ordre alphabétique. On s'arrête sur un job qui n'attend personne ou qui démarre à 0.

Les erreurs lèvent `PipelineError`. Les jobs sont examinés par ordre alphabétique, leurs `needs` aussi :

1. `job lint : stage inconnu qa` ;
2. `job phpunit : needs inconnu build` ;
3. `job phpunit : needs deploy, d'un stage postérieur`.

Si ces vérifications passent et que des jobs ne peuvent jamais démarrer : `needs circulaires : a, b, c` (tous les
jobs jamais planifiés, triés).
