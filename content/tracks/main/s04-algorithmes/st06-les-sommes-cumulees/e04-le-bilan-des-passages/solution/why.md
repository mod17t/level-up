Une plage qui commence à la **première minute** et finit à la minute `b` vaut `prefix[b + 1] - prefix[0]`, avec
`prefix[0] = 0`, le préfixe vide. Pour que le parcours la trouve, le préfixe vide doit déjà figurer parmi les
« préfixes plus anciens » quand on arrive à la minute `b`. Sans `[0 => 1]` au départ, toutes les plages qui
commencent au début de la journée seraient oubliées : `[5]` avec `$k = 5` donnerait 0 au lieu de 1.
