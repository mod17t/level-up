---
title: Composer des services
level: 3
kind: procedural
minutes: 6
summary: Docker Compose décrit plusieurs services, leurs réseaux, leurs volumes et leur ordre de démarrage ; une sonde de santé dit quand un service est vraiment prêt.
seeAlso: [outillage.docker-compose, devops.conteneurs]
---
## Au-delà du démarrage

```yaml
services:
  app:
    build: .
    environment:
      DATABASE_URL: mysql://flotto@db:3306/flotto
    depends_on:
      db:
        condition: service_healthy
  db:
    image: mysql:8.4
    volumes:
      - dbdata:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "127.0.0.1"]
      interval: 5s
      retries: 10
volumes:
  dbdata:
```

- `depends_on` seul attend que le conteneur **démarre**, pas qu'il soit prêt : MySQL met plusieurs secondes à
  accepter des connexions. `condition: service_healthy` attend que la sonde réussisse ; elle passe par
  `127.0.0.1` (le réseau), car avec `localhost` MySQL répond par sa socket avant d'ouvrir son port.
- Un **volume nommé** survit à `docker compose down` ; `down -v` le supprime.
- Tous les services partagent un réseau : chacun joint les autres par leur nom.

## Vivant ou prêt

Une application expose souvent deux sondes :

- **vivante** (liveness) : le processus répond ; sinon, on le redémarre ;
- **prête** (readiness) : ses dépendances indispensables répondent ; sinon, on ne lui envoie pas de trafic, sans
  la redémarrer.

Une sonde de santé est rapide (délai court par vérification), ne fait pas de travail lourd, et ne révèle rien de
sensible.
