- `__len__`, `__iter__`, `__contains__`, `__getitem__`, `__repr__` sont appelées par `len`, `for`, `in`, `[]`,
  `repr`.
- Un `dict` retrouve une valeur par sa clé sans parcours.
- `isinstance(valeur, Type)` teste le type d'une valeur.
- `__iter__` peut être un générateur (`yield`, `yield from`).
