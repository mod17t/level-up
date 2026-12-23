- Chaque clé est une empreinte de la clé précédente, du texte normalisé et, pour un `COPY` du contexte, d'une
  empreinte des fichiers copiés : la chaîne des clés traduit « tout ce qui précède est identique ».
- L'empreinte des fichiers inclut leur chemin et leur contenu, triés : un renommage change la clé, l'ordre de
  parcours non.
- Le `.dockerignore` est appliqué une fois, avant tout `COPY` ; un fichier exclu est introuvable.
- Un dossier est comparé avec un `/` final : `src` n'attrape pas `srcold/`.
- Le plan bascule définitivement sur `build` au premier absent du cache.
