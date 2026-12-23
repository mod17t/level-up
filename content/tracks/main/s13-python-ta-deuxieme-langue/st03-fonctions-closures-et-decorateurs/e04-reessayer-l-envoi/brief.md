- Un décorateur à paramètres a trois niveaux : les paramètres, la fonction, l'appel.
- L'enveloppe accepte `*args, **kwargs`, les transmet et renvoie le résultat ; `@functools.wraps` garde le nom
  et la docstring.
- `except sur as e:` accepte un tuple de types ; `raise` seul dans un `except` relance l'exception en cours.
- Une fonction est un objet : on peut lui ajouter un attribut (`enveloppe.compte = 0`).
