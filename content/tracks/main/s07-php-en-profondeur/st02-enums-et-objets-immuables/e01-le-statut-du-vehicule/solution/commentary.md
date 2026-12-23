- `from` est strict : une valeur qui ne correspond à aucun cas lève une `ValueError`. Une donnée corrompue est
  repérée à la lecture, pas trois écrans plus loin.
- La règle « attribuable ou non » vit avec les cas. Quand un cas s'ajoute, le `match` sans `default` le signale :
  impossible d'oublier de décider.
- En base, on stocke `->value` : c'est la valeur stable. Le nom du cas peut être renommé dans le code sans migration.
