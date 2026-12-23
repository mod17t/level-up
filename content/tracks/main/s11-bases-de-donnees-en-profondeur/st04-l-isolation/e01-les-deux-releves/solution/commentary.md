- La condition sur la version transforme l'écriture en « écris si personne n'est passé depuis ma lecture ».
- Une seule instruction : la base fait la vérification et l'écriture sans intervalle entre les deux.
- Aucun verrou n'est tenu pendant les trente secondes de saisie : c'est ce qui rend le verrou optimiste adapté
  au web.
