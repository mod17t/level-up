## Ticket SIL-1824 · Les calculs qui saturent

Le régulateur du P8 additionne des corrections de vitesse. Un jour de forte chaleur, la somme a dépassé le plus grand
`int32_t` et est devenue négative : le ventilateur s'est arrêté. L'équipe veut des calculs qui **saturent** : quand le
résultat exact sort des bornes du type, on rend la borne la plus proche.

Un exemple sur 8 bits, où les bornes sont −128 et 127 : 100 + 50 donne 127 au lieu de 150, et −100 − 50 donne −128.

Écris dans `saturation.c` les fonctions annoncées par `saturation.h` (qui inclut `<stdint.h>`) :

```c
int32_t ajouter(int32_t a, int32_t b);
int32_t soustraire(int32_t a, int32_t b);
int32_t multiplier(int32_t a, int32_t b);
int32_t moyenne(int32_t a, int32_t b);
int64_t cumuler(int64_t total, int64_t mesure);
```

- `ajouter`, `soustraire` et `multiplier` rendent le résultat exact de a + b, a − b et a × b s'il tient dans un
  `int32_t` ; sinon, `INT32_MAX` s'il est trop grand, `INT32_MIN` s'il est trop petit.
- `moyenne` rend la moyenne exacte de `a` et `b`, qui tient toujours. Quand elle tombe sur une demie, on coupe **vers
  zéro**, comme la division du C : la moyenne de 3 et 4 est 3, celle de −3 et −4 est −3.
- `cumuler` ajoute une mesure à un total de 64 bits, avec la même règle : elle sature à `INT64_MAX` ou `INT64_MIN`. Il
  n'existe pas de type standard plus large pour t'aider.

Tous les arguments sont permis, bornes comprises. Aucun calcul intermédiaire ne doit déborder : UBSan arrête le test au
premier dépassement, même si le résultat final est juste. Tu peux ajouter des fonctions à toi dans le fichier.
