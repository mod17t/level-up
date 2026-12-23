**Trois temps au lieu d'une boucle qui charge** : d'abord tout ce qu'il faut savoir (les commandes, puis leurs
billets en un appel), ensuite les identifiants à charger, enfin les lignes, construites à partir de tableaux en
mémoire. Le nombre d'appels devient fixe : un par dépôt.

**Ranger les billets par commande** (`$ticketsByOrder[$orderId][] = …`) évite de refiltrer toute la liste pour
chaque commande, ce qui aurait remplacé le problème des requêtes par une boucle quadratique.

**Des clés comme ensemble** : `$showIds[$id] = true` puis `array_keys(...)` donne directement une liste sans
doublons. `array_unique` garde les clés d'origine (on obtient `[0 => 5, 2 => 6]`, qui n'est pas une liste) ; il
faudrait l'envelopper dans `array_values`.

**Les identifiants ne se collectent que pour les commandes affichées** : une commande annulée n'a pas de ligne, son
client n'a rien à faire dans la requête. Et une journée sans commande, ou sans client connu, ne mérite pas
d'appel avec une liste vide (en SQL, `IN ()` est d'ailleurs une erreur de syntaxe).

**`$customers[$id]->name ?? 'Client supprimé'`** : l'opérateur `??` couvre à la fois la clé absente et la
propriété, sans avertissement. En base, les deux appels groupés deviennent des `WHERE id IN (…)`, et la requête
des billets un `WHERE order_id IN (…)` qui s'appuie sur l'index de la clé étrangère.
