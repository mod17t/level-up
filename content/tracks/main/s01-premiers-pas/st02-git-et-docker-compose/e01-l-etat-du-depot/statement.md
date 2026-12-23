## Exemple commenté : ce que dit `git status`

`git status` range les fichiers en trois groupes :

- **Changes to be committed** : déjà ajoutés avec `git add`, ils partiront dans le prochain commit ;
- **Changes not staged for commit** : modifiés, mais pas encore ajoutés ;
- **Untracked files** : nouveaux, et inconnus de Git.

`git add .` ajoute **tout** le dossier, y compris des fichiers que tu ne voulais pas committer (notes, fichiers de
configuration locale). Ajoute plutôt les fichiers un par un.

Lis la sortie de la première question, puis réponds.
