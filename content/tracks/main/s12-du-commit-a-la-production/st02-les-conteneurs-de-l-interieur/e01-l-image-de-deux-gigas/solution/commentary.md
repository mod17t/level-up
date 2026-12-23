- Les fichiers de dépendances sont copiés seuls, avant l'installation : le cache de l'installation ne dépend plus
  que d'eux.
- Le `.dockerignore` réduit le contexte et empêche un secret d'entrer dans une couche.
- L'étape `deps` porte Composer ; l'image finale ne garde que `vendor`.
- `USER www-data` : le processus ne tourne pas en `root`.
