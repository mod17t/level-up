Un test par comportement observé, chacun nommé d'après ce qu'il fige :

- la **garantie** exclue (mutant 1) ;
- le type comparé **exactement** : « Garantie » avec une majuscule est compté (mutant 5). C'est peut-être un bug,
  mais c'est le comportement actuel : le test le documente, la décision viendra du métier ;
- le **seuil** : 1 000 € tout rond n'a pas de remise (mutant 2), 1 250 € en a une de 20 % (mutant 3). Avec
  1 250 €, 20 % donne 1 000 € et 10 % donnerait 1 125 € ;
- l'**arrondi** : 0,1 + 0,2 vaut 0,30000000000000004 en virgule flottante ; seul l'arrondi le ramène à 0,3
  (mutant 4).
