- Deux sommets sont dans la même composante fortement connexe s'ils s'atteignent mutuellement.
- Le graphe condensé n'a pas de cycle ; on y compte des sources (rien n'y entre) et des puits (rien n'en sort).
- Une récursion profonde de milliers d'appels est fragile : elle dépend de la limite de récursion de Python et
  de la pile du processus, alors qu'un parcours itératif, avec sa propre pile, ne dépend pas de la profondeur.
