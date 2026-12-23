**Ne garder que k envois** : un envoi qui n'est pas dans les k plus lourds ne pourra plus jamais y entrer, puisque
les suivants ne font qu'ajouter des concurrents. Inutile de le garder.

**Un tas min de taille k** : son sommet est le plus léger des k gardés, c'est-à-dire celui à éjecter quand un
envoi plus lourd arrive. `ajouter` coûte O(log k), `top` O(k log k) pour trier dix valeurs.

**Le piège** : un tas **max** de tous les envois donne bien le plus lourd, mais `top` devrait en extraire k à chaque
rafraîchissement, et la mémoire grossit toute la journée. Trier tous les envois à chaque `top` coûte O(n log n)
par appel : 100 000 fois, c'est des milliards d'opérations.
