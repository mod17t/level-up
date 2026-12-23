- Un attribut déclaré dans le corps de la classe est un attribut de classe, partagé ; `self.x = …` crée un
  attribut d'instance qui masque celui de la classe pour cet objet seulement.
- Sans `__eq__`, `==` compare l'identité des objets ; une dataclass compare les champs.
- `order=True` compare les champs un à un, dans l'ordre où ils sont déclarés.
- `frozen=True` interdit l'affectation et rend l'objet hachable.
