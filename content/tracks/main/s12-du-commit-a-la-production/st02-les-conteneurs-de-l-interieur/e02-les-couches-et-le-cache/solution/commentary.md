- Le contenu copié change : le `COPY` des fichiers de dépendances et tout ce qui suit sont rejoués.
- Le cache compare l'instruction, pas le résultat : une couche `apt-get update` peut vieillir sans fin.
- Un conteneur partage le noyau ; l'isolation vient du noyau lui-même.
- Les couches s'empilent : une suppression masque, elle n'efface pas. Un secret ne doit jamais entrer dans une
  couche.
- Le PID 1 reçoit le signal d'arrêt ; un script qui ne le relaie pas oblige Docker à tuer le processus.
