- Un générateur peut garder un état (un dict) entre deux `yield`.
- `float(texte)` lève `ValueError` si le texte n'est pas un nombre ; `"nan"` est accepté par `float`.
- `itertools.islice(it, n)` arrête de tirer après n éléments : pratique pour essayer une fonction sur un flux
  sans fin.
- `dict.get(cle, defaut)` lit une valeur avec une valeur par défaut.
