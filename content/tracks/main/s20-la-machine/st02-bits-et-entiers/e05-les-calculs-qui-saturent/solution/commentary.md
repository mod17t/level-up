- **Un type plus large, quand il existe.** La somme, la différence et le produit de deux `int32_t` tiennent toujours dans
  un `int64_t` : le plus grand produit vaut 2³¹ × 2³¹ = 2⁶². On calcule exactement, puis on ramène dans les bornes. La
  conversion se fait **avant** l'opération : `(int64_t) a * b`, et non `(int64_t) (a * b)`, qui convertit un résultat déjà
  indéfini.
- **Comparer avant de calculer, sinon.** `cumuler` n'a pas de type standard plus large. Pour une mesure positive, on
  compare le total à `INT64_MAX - mesure` : cette soustraction part du plus grand nombre et descend, elle ne peut pas
  déborder. Pour une mesure négative, `INT64_MIN - mesure` remonte depuis le plus petit. Le signe de `mesure` choisit la
  borne à tester, sinon c'est le contrôle lui-même qui déborde.
- **`ajouter(a, -b)` est un piège** : `-INT32_MIN` n'existe pas en 32 bits. C'est le seul nombre dans ce cas, et la seule
  entrée où cette version de `soustraire` échoue.
- **La moyenne.** Sans 64 bits, `a / 2 + b / 2` perd une unité quand les deux nombres sont impairs. Une version juste : si
  les signes sont opposés, `a + b` ne peut pas déborder ; s'ils sont égaux, on part du plus proche de zéro et on ajoute la
  moitié de l'écart, qui tient toujours.
- `static` devant une fonction la garde privée à son fichier, un peu comme `private` en Java : `saturation.h` ne l'annonce
  pas.
- gcc offre aussi `__builtin_add_overflow`, qui fait l'addition et dit si elle a débordé. C'est une extension, avec des
  adresses : tu en verras le sens à l'étape 4.
