## Ticket VOL-1352 · L'ordre de déploiement

Les dépendances sont un dict module → liste des modules dont il dépend. Un module peut n'apparaître que dans
une liste de dépendances (il n'en a alors aucune). Écris dans `deploiement.py` :

- **`ordre_de_deploiement(dependances)`** : la liste de tous les modules, chacun après toutes ses dépendances ;
  quand plusieurs modules sont prêts en même temps, le plus petit par ordre alphabétique d'abord.
- **`vagues(dependances)`** : la liste des vagues ; la première contient les modules sans dépendance, chaque
  vague suivante les modules dont toutes les dépendances sont dans les vagues précédentes. Chaque vague est
  triée par ordre alphabétique.
- **`a_redeployer(dependances, module)`** : les modules qui dépendent de `module`, directement ou par
  l'intermédiaire d'autres modules, dans l'ordre de `ordre_de_deploiement` (sans `module` lui-même). Une liste
  vide pour un module inconnu.

Si les dépendances contiennent un cycle, les trois fonctions lèvent
`ValueError("modules bloqués : a, b, c")`, avec tous les modules qui ne peuvent pas être déployés, par ordre
alphabétique, séparés par une virgule et une espace. Un déploiement compte jusqu'à 10 000 modules.
