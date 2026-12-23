## Ticket SCE-871 · Protéger la grille tarifaire

> La grille du cinéma en plein air va être modifiée pour l'été, et la dernière fois, une modification a cassé le
> tarif des seniors sans que personne ne s'en aperçoive. Avant d'y toucher, je veux des tests qui protègent **chaque
> règle** de `Pricing::seat` (ci-contre).

Écris les tests dans `tests/PricingTest.php`. Ils sont vérifiés deux fois :

1. ils doivent **passer** sur le code actuel, qui est correct ;
2. ils doivent **échouer** sur chacune de ses versions légèrement modifiées (des mutants), chacune cassant une
   règle de la grille.

Le premier test est fourni.
