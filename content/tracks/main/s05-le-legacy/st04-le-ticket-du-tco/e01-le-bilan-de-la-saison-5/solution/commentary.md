- **ZF1** : l'adresse se lit module, contrôleur, action, puis des paires clé/valeur. Ici `fleet`, `vehicle`, `tco`,
  et `id = 42` ; la classe s'appelle `Fleet_VehicleController`.
- **Mois complets** : `DateTimeImmutable::diff` répond 0 mois et 28 jours. Partant du 31 janvier, un mois complet
  n'est atteint qu'au « 31 février », qui n'existe pas et déborde au 3 mars : le 28 février est encore dans le
  premier mois.
- **Injection** : l'identifiant vient de l'adresse et est collé dans le SQL. `/id/1 OR 1=1` afficherait tout le
  parc. Il faut une requête préparée.
- **Caractérisation** : on écrit d'abord une assertion fausse, on lance, puis on recopie ce que le code a vraiment
  renvoyé. La règle métier et le calcul à la main servent au ticket, pas à figer l'existant.
- **Valeur étrange** : elle est figée quand même, et notée. La corriger est un autre travail, avec son propre test ;
  sinon on ne sait plus si un test qui casse signale une régression ou une correction.
- **Seuil** : une entrée de chaque côté, au plus près. 10 000 et 20 000 laissent survivre un `>` à la place du `>=`.
- **Mutant survivant** : `>=` et `>` ne diffèrent qu'à 15 000 tout rond, aucun test ne le regarde. Le mutant n'est
  pas équivalent, puisqu'une entrée les distingue.
- **Refactoring** : même comportement, autre structure. Plus rapide ou mieux testé, c'est possible, mais ce n'est
  pas ce qui le définit.
- **Petits pas** : le dernier pas a cassé quelque chose ; on l'annule, et on refait plus petit. Corriger le test,
  ce serait changer la référence pour qu'elle colle au code.
- **Hachage** (saison 4) : un tableau associatif construit une fois en O(n), puis O(1) par plaque ; `in_array`
  relit les 50 000 véhicules à chaque plaque.
- **NULL** (saison 2) : `AVG`, comme `SUM` et `COUNT(colonne)`, ignore les `NULL`.
