- L'heure est convertie en UTC avant d'être écrite : toutes les lignes, de tous les serveurs, se comparent.
- Le contexte est recopié champ par champ : c'est là qu'on renomme les champs réservés et qu'on nettoie chaque
  valeur.
- Le nettoyage est récursif et compare les noms en minuscules ; il s'appuie sur le **nom** du champ.
- Une exception devient un petit tableau : sa classe et son message, sans sa trace complète.
- `withContext` renvoie une copie : le journal partagé n'hérite pas du contexte d'une requête.
