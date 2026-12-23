- `__post_init__` regroupe tous les invariants : un `Colis` invalide ne peut pas exister, et le reste du code
  n'a plus à vérifier.
- `re.fullmatch` vérifie la chaîne **entière** (`re.match` accepterait `C-12abc`).
- `0 < self.poids <= 25` enchaîne les comparaisons ; `isinstance(d, bool)` est écarté car `True` est un entier
  en Python.
- `replace` crée la copie et repasse par `__post_init__` : une copie invalide est impossible aussi.
- La propriété calcule le volume à la demande ; dans la clé de tri, `-c.volume_litres` inverse l'ordre.
