- Pour `n` = 0, le code calcule `0.0 / 0`, qui vaut `NaN` en Java. Ce n'est ni un bogue ni une promesse : l'appel est
  hors de la précondition, et une autre version pourrait lever une exception.
- « Lève une exception si… » décrit une entrée **permise** dont la réponse est fixée. « Exige… » décrit une entrée
  que l'appelant n'a pas le droit de fournir. Le compilateur ne vérifie ni l'un ni l'autre.
- Copier puis trier les fréquences est une façon de faire parmi d'autres. L'écrire dans le contrat obligerait à la
  garder, sans rien apporter à l'appelant.
- Une promesse absente est une liberté laissée à la méthode : sans la phrase sur la liste reçue, la trier sur place
  serait permis.
- Le contrat tolère un écart de 0,001 MHz. Un test juste écrit `assertEquals(3266.667, resultat, 0.001)`, et
  accepte ainsi toute version permise.
