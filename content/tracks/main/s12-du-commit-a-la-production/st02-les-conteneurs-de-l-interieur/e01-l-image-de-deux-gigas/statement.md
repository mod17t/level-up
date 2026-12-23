## Exemple commenté : l'image de deux gigas

Le Dockerfile d'origine :

```dockerfile
FROM php:8.3-fpm
RUN apt-get update && apt-get install -y git unzip
COPY . /app
WORKDIR /app
RUN curl -sS https://getcomposer.org/installer | php && php composer.phar install
```

Trois défauts :

1. `COPY . /app` vient avant `composer install` : chaque modification du code, et même chaque commit (via
   `.git`), invalide le cache et relance l'installation.
2. Pas de `.dockerignore` : `.git` (900 Mo), `vendor` local, `node_modules` et `.env` partent dans l'image.
3. Les outils de construction (git, unzip, Composer) et les dépendances de développement restent dans l'image de
   production.

La version corrigée :

```dockerfile
FROM composer:2 AS deps
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --prefer-dist --no-scripts

FROM php:8.3-fpm
WORKDIR /app
COPY --from=deps /app/vendor ./vendor
COPY . .
USER www-data
```

et un `.dockerignore` :

```text
.git
vendor
node_modules
.env
var/cache
```

Une modification du code ne rejoue plus que le dernier `COPY` et ce qui le suit : quatre secondes au lieu de
quatre minutes.
