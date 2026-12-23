## Ticket SIL-1763 · Les propriétés du simplificateur

Une règle simplifiée ne disait plus la même chose que l'originale, et une puce au rebut a été vendue. Tous les exemples
écrits à la main passaient. La classe `Regles`, affichée avec cet énoncé, est juste ; écris les tests qui auraient trouvé
le bogue, dans `tests/silice/ReglesTest.java`.

Le commentaire de `simplifier` promet trois choses :

1. la règle simplifiée accepte **exactement les mêmes puces** ;
2. **aucun nœud du résultat ne se réécrit encore** : pas de négation d'une constante ou d'une négation, pas de `Et` ni de
   `Ou` dont un côté est une constante, ou dont les deux côtés sont égaux ;
3. simplifier une seconde fois **ne change plus rien**.

Le code de départ contient la propriété 1, mais ses générateurs renvoient toujours la même règle et la même puce. À toi de :

- compléter `feuille`, `regle` et `puce`, avec `Random` et une graine fixe. Rappel des types : `Constante`,
  `FrequenceMin`, `ConsommationMax`, `DansCategorie`, `Non`, `Et`, `Ou` dans `Regle` (étape 5) ; `new Puce(id, frequence,
  consommation)`, avec un identifiant non vide et des mesures d'au moins 1 ;
- écrire les autres propriétés. Tu peux ajouter des méthodes et des tests par exemple.

Tes tests sont d'abord exécutés sur la classe juste : ils doivent tous passer. Ils sont ensuite exécutés sur huit versions
boguées de `simplifier` ; pour chacune, au moins un de tes tests doit échouer. Certaines ne se trompent que sur des règles
de plusieurs étages, d'autres que pour une fréquence précise, d'autres encore gardent le sens de la règle mais laissent
le travail à moitié fait.

Cela fait neuf exécutions : chacune dispose de 6 s (plus le démarrage de Java), et le temps de correction affiché est leur
somme. Quelques milliers de règles à quatre étages tiennent largement dans ce délai.
