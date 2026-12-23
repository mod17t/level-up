## Les reconnexions du boîtier

Quand le boîtier d'un véhicule perd le réseau, il retente de se connecter. Après le premier échec, il attend
`$premiere` secondes avant de réessayer ; après chaque nouvel échec, il attend **deux fois plus** que la fois
précédente, sans jamais dépasser `$plafond` secondes : une attente qui dépasserait le plafond vaut le plafond.

Avec `$premiere = 2` et `$plafond = 60`, les attentes successives valent 2, 4, 8, 16, 32, 60, 60, 60…

Écris la classe `Reconnexion` :

- **`attente(int $premiere, int $plafond, int $echec): int`** : l'attente, en secondes, après l'échec numéro
  `$echec` (le premier porte le numéro 1).
- **`attenteTotale(int $premiere, int $plafond, int $echecs): int`** : le temps total passé à attendre après
  `$echecs` échecs consécutifs (0 s'il n'y a eu aucun échec).

Lèvent une `InvalidArgumentException` : une première attente inférieure à 1, un plafond inférieur à la première
attente, un numéro d'échec inférieur à 1, un nombre d'échecs négatif.

Les plafonds vont jusqu'à 1 000 000 de secondes et les nombres d'échecs jusqu'à 10¹² (un boîtier oublié dans un
parking souterrain) : la réponse doit être exacte, et immédiate.

```php
Reconnexion::attente(2, 60, 5);        // 32
Reconnexion::attente(2, 60, 6);        // 60
Reconnexion::attenteTotale(2, 60, 5);  // 62 : 2 + 4 + 8 + 16 + 32
Reconnexion::attenteTotale(2, 60, 7);  // 182
```
