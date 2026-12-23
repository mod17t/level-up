## Exemple commenté : démarrée trop tôt

Le fichier d'origine :

```yaml
services:
  app:
    build: .
    depends_on: [db, mailpit]
  db:
    image: mysql:8.4
  mailpit:
    image: axllent/mailpit:v1.21
```

Au démarrage, Compose lance `db` et `mailpit`, puis `app` dès que leurs conteneurs existent. MySQL initialise
encore ses fichiers : la première connexion de l'application échoue, et sa commande de migration s'arrête.

La correction :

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
      timeout: 3s
      retries: 10
      start_period: 20s
  mailpit:
    image: axllent/mailpit:v1.21
volumes:
  dbdata:
```

- La sonde dit quand MySQL répond vraiment ; `app` l'attend.
- `start_period` laisse vingt secondes d'initialisation sans compter les échecs.
- Le volume nommé garde les données entre deux `down`.
