- `puces[i].mhz` ne lit que 4 octets, et l'assembleur le montre : un seul `mov` de 32 bits. C'est le **cache** qui charge 64 octets
  d'un coup. Dans la version A, 48 de ces octets (`id`, `mv`, `degres`) ne servent à rien pour ce calcul.
- Quand tous les champs servent, plus rien n'est gâché : 16 000 octets sont utiles dans les deux versions, donc 250 lignes. Le bon
  rangement dépend de la boucle la plus fréquente, pas d'une règle générale. Le tableau de structures reste le plus naturel à lire.
- Avec des lignes de 128 octets : 4 000 / 128 = 31,25, donc 32 lignes. Des lignes plus longues aident la localité spatiale. Elles
  coûtent plus cher à charger, et gâchent davantage quand on lit au hasard.
- Le sens du parcours ne change pas les lignes touchées. Le premier accès dans une ligne coûte un défaut, qu'il tombe sur sa première ou
  sur sa dernière puce.
