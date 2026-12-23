**Valider d'abord, dans l'ordre du ticket** : chaque paramètre a sa petite fonction qui renvoie la valeur ou un
échec ; `handle` les appelle dans l'ordre `limit`, `cursor`, `level` et s'arrête au premier échec.

**Des chaînes, pas des nombres** : `ctype_digit` refuse `''`, `'10.5'`, `'-3'`, `' 5'` et `'1e2'` d'un coup ;
`(int)` ou `is_numeric` laisseraient passer une partie de ces valeurs. `base64_decode($raw, true)` (mode strict)
refuse les caractères hors de l'alphabet base64.

**Un curseur par id, pas par position** : « les alertes d'id inférieur au dernier vu » ne bouge pas quand de nouvelles
alertes arrivent, alors qu'un décalage (`offset`) ferait voir deux fois les mêmes alertes.

**Pas de dernière page vide** : `next` n'est donné que s'il reste au moins une alerte après la page, d'où la
comparaison `count($matching) > $limit` plutôt que « la page est pleine ».

**Une liste JSON** : `array_filter` garde les clés d'origine ; après `usort`, les clés sont renumérotées, et `data`
se sérialise en tableau JSON et non en objet.
