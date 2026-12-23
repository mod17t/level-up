Un test bien à l'intérieur (mesure égale à la cible) ou bien à l'extérieur (mesure deux fois trop grande)
donne le même résultat sur le code juste et sur presque toutes les versions boguées : `<` ou `<=`, tolérance
calculée sur la mesure ou sur la cible, tous ces codes répondent pareil loin des bornes. C'est **sur** la
borne que ces versions divergent : `1050` est accepté avec `<=` et refusé avec `<`, `950` est accepté quand la
tolérance porte sur la cible et refusé quand elle porte sur la mesure. Un test n'est utile que s'il peut
échouer : il faut donc le placer là où une erreur plausible change la réponse.
