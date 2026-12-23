## Ticket VOL-1513 · La file des pics

Le centre de tri suit la charge de ses tapis roulants, relevée chaque minute. L'écran de supervision veut le
**pic de charge** des `k` dernières minutes, mis à jour à chaque relevé. Recalculer `max` sur toute la
fenêtre à chaque minute est trop lent quand la fenêtre couvre une journée.

Dans `pics.py`, la classe `FileMax` est une file (premier entré, premier sorti) faite de deux piles. Chaque
case d'une pile est un couple `(valeur, plus grande valeur de cette pile, de cette case jusqu'au fond)`.
`enfiler` et `__len__` sont écrits. Complète :

- **`defiler()`** : retire et renvoie la valeur la plus ancienne ; `IndexError` si la file est vide.
- **`maximum()`** : la plus grande valeur présente, sans rien retirer ; `IndexError` si la file est vide.
- **`pics_glissants(charges, k)`** : la liste des maximums de chaque fenêtre de `k` relevés consécutifs, dans
  l'ordre (`len(charges) - k + 1` valeurs, aucune si `k` dépasse la longueur). `ValueError` si `k < 1`.

Chaque opération doit être O(1) amorti : des centaines de milliers de relevés, des fenêtres de toutes tailles.
La liste `charges` ne doit pas être modifiée.
