- `__post_init__` valide une dataclass juste après sa création.
- `sorted(…, key=lambda x: (…, …))` trie sur plusieurs critères ; `-x` inverse un critère numérique, et
  `False` se range avant `True`.
- `min(…, key=…)` choisit selon plusieurs critères de la même façon.
- `Iterable[X]` en entrée, un type précis en sortie ; un générateur ne se parcourt qu'une fois.
- `field(default_factory=dict)` donne à chaque instance son propre dict.
