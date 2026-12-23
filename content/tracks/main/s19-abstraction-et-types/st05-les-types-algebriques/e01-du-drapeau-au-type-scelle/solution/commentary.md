- L'ancien record n'avait que deux situations pour trois verdicts réels. Refuser un motif `null` aurait déplacé la
  panne (une exception au lieu d'une mauvaise étiquette) sans donner de place au troisième cas.
- Un refus avec un numéro de lot n'est ni refusé à l'exécution, ni ignoré : aucun constructeur ne le prend. C'est le
  sens de « rendre un état impossible à écrire ».
- Un cas ajouté rend le `switch` incomplet. L'erreur de compilation est utile : elle donne la liste des endroits à
  compléter, avant la mise en production.
- L'ordre compte : une branche générale placée avant une branche précise la rendrait inutile, et Java le signale par
  une erreur (`this case label is dominated by a preceding case label`) au lieu de laisser un code mort.
