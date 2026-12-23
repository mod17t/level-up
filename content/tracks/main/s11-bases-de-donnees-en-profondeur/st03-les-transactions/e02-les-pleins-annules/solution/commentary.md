- Le premier plein est annulé : `0`.
- L'insertion de -5 échoue, l'exception est attrapée, et le `commit` valide le plein de 40 : `refusé 1`. Un
  `catch` qui avale l'erreur puis valide, c'est exactement le bug du ticket.
- Le plein de 20 est annulé par le retour au point de sauvegarde ; 30 et 10 sont validés : 3 lignes, 40 + 30 + 10.
- En mode silencieux, l'insertion de 0 renvoie `false` sans exception, et la suite est validée.
