## Le pont avec l'étape précédente

Une image décrit un service. Une application réelle en a plusieurs : PHP, MySQL, Redis, un serveur de courriel de
test. Docker Compose les décrit ensemble, avec leurs liens.

## Démarré n'est pas prêt

```yaml
services:
  app:
    build: .
    depends_on:
      db:
        condition: service_healthy
      mailpit:
        condition: service_started
  db:
    image: mysql:8.4
    volumes: [dbdata:/var/lib/mysql]
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "127.0.0.1"]
      interval: 5s
      retries: 10
  mailpit:
    image: axllent/mailpit:v1.21
volumes:
  dbdata:
```

`depends_on` sous sa forme courte (`depends_on: [db]`) attend seulement que le conteneur `db` soit **lancé**.
MySQL met ensuite plusieurs secondes à accepter des connexions. Avec `condition: service_healthy`, Compose
attend que la sonde de `db` réussisse ; un service sans sonde ne peut pas être attendu ainsi. La sonde passe par
`127.0.0.1`, donc par le réseau : avec `localhost`, `mysqladmin` passe par le fichier de socket, auquel MySQL répond
déjà pendant son initialisation, avant d'ouvrir le port 3306.

Compose démarre par **vagues** : d'abord les services sans dépendance, puis ceux dont toutes les dépendances sont
prêtes, et ainsi de suite. Une dépendance circulaire rend le démarrage impossible.

## Les volumes

Un volume nommé (`dbdata`) vit hors du conteneur : `docker compose down` le garde, `down -v` le supprime. Un
montage de dossier (`./src:/app/src`) partage les fichiers de ta machine, pratique en développement.

## Les sondes d'une application

Un orchestrateur (Compose, Kubernetes) interroge l'application elle-même :

- **vivante** : « le processus répond-il ? ». Si non, on le redémarre. Cette sonde ne vérifie aucune
  dépendance : redémarrer l'API ne répare pas une base en panne.
- **prête** : « peut-elle servir du trafic ? ». Elle vérifie les dépendances **indispensables** (la base). Si
  non, on ne lui envoie plus de requêtes, sans la redémarrer. Une dépendance **facultative** (le courriel) en
  panne rend l'application dégradée, pas indisponible.

Une sonde répond vite, considère une vérification trop lente comme un échec, et ne renvoie jamais de message
d'erreur interne : elle est souvent joignable sans authentification.
