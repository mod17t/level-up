---
title: L'environnement local avec Docker Compose
level: 1
kind: procedural
minutes: 4
summary: Un fichier compose.yaml décrit les services (PHP, base de données…) ; une commande les démarre tous.
seeAlso: [outillage.git-bases]
---
## Le fichier

```yaml
services:
  app:
    build: .
    ports:
      - "8080:80"        # port de ta machine : port du conteneur
    depends_on: [db]
  db:
    image: mysql:5.7
    environment:
      MYSQL_DATABASE: arene
```

## Les commandes

| Commande | Effet |
|---|---|
| `docker compose up -d` | construit si besoin et démarre tous les services, en arrière-plan |
| `docker compose ps` | liste les services et leur état |
| `docker compose logs -f app` | suit les journaux du service `app` |
| `docker compose exec app bash` | ouvre un terminal dans le conteneur `app` |
| `docker compose down` | arrête et supprime les conteneurs (les volumes restent) |

## Les deux pièges

- Le port : `"8080:80"` veut dire « http://localhost:8080 sur ta machine ».
- Le nom d'hôte : **depuis le conteneur `app`**, la base s'appelle `db` (le nom du service), pas `localhost`.

## À retenir

- Un service = un conteneur ; leur nom sert de nom d'hôte entre eux.
- `up -d` pour démarrer, `logs` pour comprendre, `down` pour arrêter.
