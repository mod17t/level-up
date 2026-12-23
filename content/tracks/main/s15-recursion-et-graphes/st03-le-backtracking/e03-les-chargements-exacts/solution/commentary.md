- La boucle de `chargements_exacts` suit le schéma : élaguer (`continue` si le colis ne tient pas), choisir,
  explorer avec `j + 1`, annuler.
- `continue` et non `break` : les colis ne sont pas triés, un colis léger peut suivre un colis trop lourd. Trier
  permettrait `break`, mais changerait l'ordre des identifiants et des solutions.
- `meilleur_chargement` n'a pas de condition d'arrêt « soute pleine » : **chaque** état partiel est un
  candidat, comparé au meilleur connu dès qu'on y arrive.
- La clé `(charge, -nombre)` encode les deux critères ; la comparaison stricte garde le premier trouvé à
  égalité.
- Le meilleur est rangé dans un dict pour que la fonction interne puisse le remplacer ; `nonlocal` ferait la
  même chose.
