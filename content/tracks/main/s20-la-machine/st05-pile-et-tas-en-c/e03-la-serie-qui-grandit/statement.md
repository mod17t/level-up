## Ticket SIL-1852 · La série qui grandit

L'enregistreur ne sait pas d'avance combien de mesures il recevra. Écris dans `serie.c` un tableau qui grandit tout seul. L'en-tête
est fourni :

```c
/* Les cases 0 à taille - 1 contiennent les mesures ; le bloc en compte capacite. */
struct serie {
    int32_t *cases;
    size_t taille;
    size_t capacite;
};

void serie_creer(struct serie *s);
bool serie_reserver(struct serie *s, size_t capacite);
bool serie_ajouter(struct serie *s, int32_t mesure);
bool serie_retirer(struct serie *s, int32_t *mesure);
void serie_detruire(struct serie *s);
```

- **`serie_creer`** est déjà écrite : `cases` vaut `NULL`, la taille et la capacité valent 0.
- **`serie_reserver(s, capacite)`** garantit que le bloc a au moins `capacite` cases. S'il les a déjà, elle ne fait rien et
  rend `true` : elle ne rétrécit jamais le bloc. Sinon, elle l'agrandit à **exactement** `capacite` cases, garde les mesures, et rend
  `true`. Si la mémoire manque, ou si la taille du bloc en octets ne tient pas dans un `size_t`, elle rend `false` et la série
  reste **exactement** comme avant : même bloc, mêmes mesures, mêmes champs.
- **`serie_ajouter`** range la mesure à la suite et rend `true`. Si toutes les cases sont prises, elle agrandit d'abord le bloc :
  4 cases si la capacité est nulle, le **double** de la capacité sinon. Si c'est impossible, elle rend `false` et la série ne
  change pas.
- **`serie_retirer`** retire la dernière mesure, la range dans `*mesure` et rend `true`. Si la série est vide, elle rend `false` et ne
  touche pas à `*mesure`. La capacité ne change pas.
- **`serie_detruire`** rend le bloc et remet la série dans l'état de `serie_creer`. On peut donc s'en resservir, ou la
  détruire une seconde fois sans danger.

La série possède son bloc. Les tests vérifient qu'aucun bloc ne fuit et que rien n'est lu ni écrit hors du bloc.
