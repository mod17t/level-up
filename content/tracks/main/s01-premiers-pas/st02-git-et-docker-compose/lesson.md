## Pourquoi c'est important

Chaque ticket vit sur **sa propre branche**, et chaque commit raconte une étape. C'est ce qui permet à tes
collègues de relire ton travail, et à toi de revenir en arrière. Docker Compose, lui, fait tourner l'application
et sa base de données sur ton poste, à l'identique pour toute l'équipe.

## Git : les trois zones

Un fichier modifié passe par trois zones :

```text
dossier de travail  --git add-->  index (staging)  --git commit-->  historique
```

- `git status` montre où en est chaque fichier ;
- `git add src/Ranking.php` place **ce fichier** dans l'index ;
- `git restore --staged notes.txt` le retire de l'index, sans perdre la modification ;
- `git commit -m "…"` enregistre **seulement** le contenu de l'index ;
- `git diff` montre ce qui n'est pas encore dans l'index ; `git diff --staged`, ce qui y est.

## Git : la vie d'une branche

| Commande | Ce qu'elle fait |
|---|---|
| `git switch main` | revient sur la branche principale |
| `git pull` | récupère les derniers commits du serveur |
| `git switch -c ARE-30-export` | crée une branche et s'y place |
| `git push -u origin ARE-30-export` | publie la branche et la relie au serveur |

Une branche créée depuis un `main` **à jour** évite des conflits plus tard. Deux commandes sont à éviter tant
que tu ne sais pas exactement ce qu'elles font : `git push --force` (réécrit l'historique partagé) et
`git reset --hard` (efface tes modifications non commitées).

## Docker Compose

Un fichier `compose.yaml` décrit des **services** (un conteneur chacun) :

```yaml
services:
  web:
    image: nginx:1.27
    ports: ["8081:80"]       # port de TA machine : port DU conteneur
  cache:
    image: redis:7
```

- Les services se joignent **par leur nom** : depuis `web`, l'hôte `cache` désigne le conteneur Redis.
- `docker compose up -d` démarre tout en arrière-plan ; `docker compose logs web` affiche les journaux ;
  `docker compose exec web sh` ouvre un terminal dans le conteneur ; `docker compose down` arrête.
- Un **volume** garde les données quand le conteneur est recréé.
