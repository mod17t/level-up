## Exemple commenté : la panne du vendredi soir

Le script de déploiement de FlottO contenait :

```bash
git pull
composer update --no-dev
```

`composer.json` déclare `"flotto-tools/journal": "^3.5"`, une bibliothèque de journalisation (fictive) maintenue
par une autre équipe. Le lock, commité, la fixe en 3.5.2, version avec laquelle la CI a tourné. Vendredi soir, le
déploiement installe la 3.9.0, sortie le matin même, avec un bug qui casse le format des journaux. La correction :

```bash
git pull
composer install --no-dev --no-interaction
```

La montée de version se fait désormais sur une branche : `composer update flotto-tools/journal`, CI, revue, puis fusion
du nouveau lock. Explique cette panne et sa correction.
