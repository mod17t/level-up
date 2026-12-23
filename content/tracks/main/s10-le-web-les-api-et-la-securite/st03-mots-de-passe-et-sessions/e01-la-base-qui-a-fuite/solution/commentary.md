- MD5 est rapide et sans sel : deux mots de passe identiques donnent le même hachage, et les hachages des mots de
  passe courants sont déjà dans des tables en ligne.
- bcrypt range le sel dans la chaîne (`$2y$12$<sel>…`) : chaque hachage est unique, et le coût rend chaque essai
  lent.
- On ne peut pas convertir un MD5 en bcrypt sans connaître le mot de passe : on le fait à la connexion réussie,
  le seul moment où on l'a.
- `hash_equals` compare sans conversion et en temps constant ; `==` traite `"0e…"` comme un nombre.
