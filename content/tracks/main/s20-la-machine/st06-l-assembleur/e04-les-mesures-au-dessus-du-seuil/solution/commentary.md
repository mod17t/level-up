- **La taille.** Deux cases voisines sont à 4 octets : l'indice est multiplié par 4. Avec 8, on lirait une case sur deux, puis
  on sortirait du tableau.
- **Le signe.** Le total est sur 64 bits, la case sur 32. `mov r8d, [rdi + rcx*4]` puis `add rax, r8` compterait −1 comme
  4 294 967 295. `movsxd` recopie le signe dans la moitié haute.
- **Le test en tête de boucle.** Avec `n` = 0, on sort avant la première lecture. Un test en fin de boucle lirait une case
  d'un tableau vide.
- **Deux comparaisons, deux sauts.** L'indice et la taille sont non signés : `jae`. La mesure et le seuil sont signés :
  `jle`, la condition contraire de « strictement plus grande ».
- `cmp DWORD PTR [rdi + rcx*4], edx` compare directement la case, sans passer par un registre, et ne regarde que `edx`.
- On peut aussi faire avancer l'adresse elle-même (`add rdi, 4`) jusqu'à l'adresse de fin, calculée au début par
  `lea rsi, [rdi + rsi*4]`. C'est ce que fait gcc avec `-O1`, et c'est tout aussi juste.
