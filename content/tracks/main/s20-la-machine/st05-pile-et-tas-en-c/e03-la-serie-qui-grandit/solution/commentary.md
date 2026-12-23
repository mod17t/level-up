- **`serie_reserver` porte toute la difficulté**, et une seule fois. `serie_ajouter` décide seulement de la nouvelle capacité.
- Le débordement se teste avec une division : `capacite > SIZE_MAX / sizeof *s->cases`. Après la multiplication, il serait trop
  tard : pour `SIZE_MAX / 4 + 6` cases, le produit reboucle à 20 octets. `realloc` rendrait un bloc minuscule, et la série se
  croirait immense. (`sizeof *s->cases` ne lit rien : seule la taille du type compte.)
- Le résultat de `realloc` va dans `bloc`, pas dans `s->cases`. En cas d'échec, `s->cases = realloc(s->cases, …)` remplacerait la seule
  copie de l'adresse par `NULL` : les mesures seraient perdues, et le bloc fuirait.
- Les champs ne changent qu'après le dernier point où la fonction peut échouer. C'est ce qui rend « la série reste comme avant »
  gratuit, sans rien avoir à défaire.
- `serie_retirer` ne rend aucune mémoire : la case reste réservée pour l'ajout suivant. Elle diminue la taille d'abord, puis lit la case à
  cet indice.
- `serie_detruire` remet `cases` à `NULL`. Un second appel fait donc `free(NULL)`, sans effet.
- La même chose avec `malloc`, une boucle de copie et `free` est juste aussi. `realloc` peut faire mieux : si la place qui suit
  le bloc est libre, elle l'agrandit sans rien copier.
