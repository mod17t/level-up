- Le constructeur compact remplace la validation du constructeur PHP ; l'affectation des champs est implicite,
  et elle utilise les paramètres **après** leurs éventuelles modifications : c'est ce qui permet de normaliser
  l'identifiant.
- L'égalité d'un record porte sur ses composants, une fois normalisés : deux mesures dont l'identifiant ne
  diffère que par des espaces sont égales.
- Les accesseurs n'ont pas de préfixe `get` : `frequence()`. Les champs sont `private final`, ce qui
  correspond à `readonly` en PHP, en plus strict : même la classe ne peut pas les réaffecter.
