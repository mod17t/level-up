## Ticket VOL-1103 · Les autorisations de départ

Une **règle** est un couple `(premisses, conclusion)` : une liste de faits (des chaînes) et un fait. Elle
s'applique quand toutes ses prémisses sont connues, et sa conclusion devient alors connue. Une règle sans
prémisse s'applique toujours. Une même prémisse peut être répétée dans la liste.

- **`consequences(regles, faits)`** : l'ensemble (`set`) de tous les faits connus une fois qu'aucune règle ne
  peut plus rien apporter, faits de départ compris.
- **`preuve(regles, faits, but)`** : une liste d'indices de règles qui établit `but` :
  - rejouées dans l'ordre à partir de `faits`, chaque règle a toutes ses prémisses déjà connues ;
  - chaque règle apporte un fait **nouveau** ;
  - chaque fait apporté sert de prémisse à une règle **plus loin** dans la liste, ou est `but` lui-même.

  Renvoie `[]` si `but` est un fait de départ, `None` s'il ne peut pas être établi.

```python
regles = [
    (["prete", "quai_libre"], "depart"),   # 0
    (["pleine", "testee"], "prete"),       # 1
    (["pleine"], "chargee"),               # 2
]
faits = {"pleine", "testee", "quai_libre"}
consequences(regles, faits)        # {"pleine", "testee", "quai_libre", "prete", "chargee", "depart"}
preuve(regles, faits, "depart")    # [1, 0] : la règle 2 n'est d'aucune utilité pour « depart »
preuve(regles, faits, "pleine")    # []
preuve(regles, faits, "panne")     # None
```

La nouvelle ville a vingt mille règles, écrites dans n'importe quel ordre, et des chaînes de déductions très
longues : les deux fonctions doivent être **linéaires** en la taille totale des règles, et écrites **sans récursion**.
