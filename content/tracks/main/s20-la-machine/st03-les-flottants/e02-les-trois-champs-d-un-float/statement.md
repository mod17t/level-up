## Ticket SIL-1831 · Les trois champs d'un float

Le banc enregistre ses tensions en `float`. Certaines lignes du journal sont illisibles, et l'équipe veut un outil qui
ouvre un `float` et montre ce qu'il contient. Voici `flottant.h` :

```c
enum categorie { ZERO, SOUS_NORMAL, NORMAL, INFINI, PAS_UN_NOMBRE };

/* Fournie : les 32 bits d'un float, dans un entier. */
uint32_t bits_de(float x);

/* À écrire dans flottant.c. */
unsigned champ_signe(uint32_t bits);
unsigned champ_exposant(uint32_t bits);
uint32_t champ_fraction(uint32_t bits);
enum categorie classer(uint32_t bits);
double valeur(uint32_t bits);
```

`bits_de(6.5f)` rend `0x40D00000`. Elle est déjà écrite, avec des adresses : tu sauras l'écrire après l'étape 4. Tes
fonctions reçoivent ces bits, dans un entier ordinaire :

- `champ_signe` rend 0 ou 1. Elle est donnée.
- `champ_exposant` rend l'exposant **rangé**, sans retirer le biais : 129 pour 6,5.
- `champ_fraction` rend les 23 bits de fraction : `0x500000` pour 6,5.
- `classer` rend la catégorie du nombre, dans les deux signes : −0 est un `ZERO`.
- `valeur` rend le nombre codé, dans un `double`, où il tient exactement. Elle n'est appelée que pour un nombre **fini** :
  zéro, sous-normal ou normal, positif ou négatif. Le résultat doit être exact, à l'égalité.

`valeur` part des bits, donc ne cherche pas à retrouver le `float` : reconstruis le nombre avec ses champs.
