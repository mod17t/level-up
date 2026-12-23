- **Avant d'écrire, la liste de ce qui doit survivre au `call`.** `appliquer` : où j'en suis, où je m'arrête, et `f`. Trois
  valeurs, trois registres préservés. `accumuler` ajoute l'accumulateur : quatre.
- **L'adresse de fin** remplace deux valeurs, l'indice et la taille, par une seule. Un indice dans un registre préservé de
  plus est tout aussi juste ; il change seulement le compte des `push`.
- **L'alignement se compte.** À l'entrée, l'adresse de retour occupe 8 octets. Trois `push` : 8 + 24 = 32, un multiple de 16.
  Quatre `push` : 8 + 32 = 40, il en manque 8, d'où `sub rsp, 8`. Rien ne se voit avec la plupart des fonctions, puis l'une
  d'elles utilise une instruction qui exige l'alignement, et le programme s'arrête.
- **L'épilogue est commun.** Avec `n` = 0, on saute directement à la fin, mais on dépile quand même : un `ret` écrit au milieu
  de la fonction, sans les `pop`, prendrait une valeur empilée pour l'adresse de retour.
- `mov [rbx], eax` n'écrit que 4 octets. Avec `rax`, on écraserait aussi la case suivante.
- `mov esi, [rbx]` suffit pour passer un `int32_t`, même négatif : la fonction appelée ne regarde que `esi`, et c'est à elle
  d'élargir si elle en a besoin.
- La version fautive du banc gardait son indice dans `rbx`, sans le sauver. Le tableau était juste, et c'est l'appelant qui se
  trompait ensuite, quand il avait lui aussi une valeur dans `rbx`.
