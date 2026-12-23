- La récursion entre dans `site`, puis **termine entièrement** `nord` (et `quai` dedans) avant de passer à `sud` :
  chaque appel attend que ses appels internes aient rendu leur résultat. Les sorties apparaissent dans l'ordre
  inverse des entrées imbriquées : c'est la pile d'appels.
- Avec la pile explicite, `nord` puis `sud` sont empilés ; `array_pop` reprend le **dernier** empilé, `sud`. L'ordre
  est encore un parcours en profondeur, mais les enfants sont visités de droite à gauche. Pour garder l'ordre de
  gauche à droite, on empile les enfants à l'envers.
