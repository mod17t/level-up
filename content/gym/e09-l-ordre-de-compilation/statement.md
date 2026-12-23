## L'ordre de compilation

La chaîne de compilation de Silice doit compiler des modules dont certains dépendent d'autres.

- `ordre_de_compilation(modules, dependances)` reçoit la liste des noms de modules (chaînes distinctes) et une
  liste de paires `(avant, apres)` : `avant` doit être compilé avant `apres`. Une paire peut être répétée.
- Elle renvoie la liste de tous les modules dans un ordre qui respecte toutes les dépendances. S'il en existe
  plusieurs, elle renvoie **le plus petit dans l'ordre alphabétique** des listes : en premier, le plus petit nom
  compilable ; puis, parmi ce qui reste, le plus petit nom compilable, et ainsi de suite.
- S'il n'existe aucun ordre (une dépendance circulaire), elle renvoie `None`.
- Jusqu'à 30 000 modules et 60 000 dépendances.

```python
ordre_de_compilation(["noyau", "io", "app", "cli"], [("noyau", "io"), ("io", "app"), ("noyau", "cli")])
# ["noyau", "cli", "io", "app"]
ordre_de_compilation(["a", "b"], [("a", "b"), ("b", "a")])   # None
```
