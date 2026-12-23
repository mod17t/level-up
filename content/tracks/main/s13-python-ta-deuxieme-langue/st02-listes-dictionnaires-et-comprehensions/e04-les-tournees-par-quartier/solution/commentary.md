- Deux passes simples valent mieux qu'une boucle qui fait tout : les trop lourds d'un côté, les groupes de
  l'autre.
- `defaultdict(list)` évite le `if quartier not in groupes` à chaque colis.
- La compréhension construit chaque quartier avec ses colis triés et son poids ; le tri final des quartiers se
  fait sur le poids **déjà arrondi** et sur le nom pour départager.
- La règle « plus de 25 kg » est écrite une seule fois, dans une constante, et appliquée avec `>` d'un côté et
  `<=` de l'autre : aucun colis ne tombe entre les deux.
