---
title: Le correctif et son test
level: 2
kind: procedural
minutes: 5
summary: Corriger la cause et pas le symptôme, avec un test qui échouait avant et passe après, puis chercher les cousins du bug.
seeAlso: [debogage.reproduire, legacy.tests-de-caracterisation]
---
## Le symptôme et la cause

Le symptôme : « le classement affiche les Lions 4e au lieu de 3e ». Un correctif de symptôme ajoute un cas
particulier pour les Lions. La **cause** : les matchs rejoués sont comptés deux fois. Corriger la cause corrige aussi
les cas qu'on n'a pas encore vus.

Pour remonter à la cause, demande « pourquoi ? » jusqu'à ce que la réponse soit une décision de code (les « cinq
pourquoi ») : pourquoi 4e ? deux points de moins. Pourquoi ? un match compté deux fois pour l'adversaire. Pourquoi ?
l'import ajoute au lieu de remplacer un match rejoué.

## Le test de non-régression

Le test qui reproduit le bug (étape « Reproduire ») reste dans la suite : il **échouait** avant le correctif, il
**passe** après, et il empêchera le bug de revenir. Un correctif sans test est un correctif qu'on refera.

## Les cousins

Un bug a souvent des cousins : le même raisonnement faux ailleurs. Une fois la cause trouvée, cherche les autres
endroits qui font la même chose (le même calcul de moyenne, la même comparaison `==`).

## Raconter

Le message de commit et la description de la MR disent le symptôme, la cause et le correctif, en deux phrases. Pour
un incident en production, l'équipe écrit un **post-mortem sans reproche** : ce qui s'est passé, pourquoi, et ce qui
empêchera que ça recommence, sans chercher de coupable.
