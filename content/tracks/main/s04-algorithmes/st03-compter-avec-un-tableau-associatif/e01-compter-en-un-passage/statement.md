## Exemple commenté : le compteur

Pour compter des occurrences, un tableau associatif sert de **compteur** : la clé est ce qu'on compte, la valeur
est le nombre de fois où on l'a vu.

```php
$count[$camera] ??= 0;   // première rencontre : on crée la case à 0
$count[$camera]++;       // puis on ajoute 1
```

Un seul passage sur la liste, chaque mise à jour en O(1) : O(n) au total. Ensuite `arsort` trie les **valeurs**
par ordre décroissant en **gardant les clés**. À égalité, PHP 8 garde l'ordre dans lequel les clés ont été
créées (le tri est stable).

Écris exactement ce que ce code affiche.
