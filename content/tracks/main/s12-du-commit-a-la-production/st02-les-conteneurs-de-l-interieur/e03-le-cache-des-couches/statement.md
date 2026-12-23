## Ticket FLO-1122 · Le cache des couches

Pour expliquer à l'équipe ce que fera la prochaine construction, écris un simulateur du cache de construction.

`BuildCache::keys(array $instructions, array $context): array` renvoie une clé (une chaîne) par instruction.
`BuildCache::plan(array $instructions, array $context, array $cache): array` renvoie, pour chaque instruction,
`'cache'` ou `'build'`.

- `$instructions` : les lignes du Dockerfile, par exemple `'COPY composer.json composer.lock ./'`.
- `$context` : le contexte de construction, `chemin => contenu` (par exemple `'src/Fleet.php' => '<?php …'`).
- `$cache` : les clés connues, issues des constructions précédentes.

**Les clés.** Deux instructions ont la même clé si et seulement si :

- leurs textes **normalisés** sont égaux (espaces de début et de fin retirés, suites d'espaces réduites à un seul,
  premier mot en majuscules) ;
- la clé de l'instruction précédente est la même (la première instruction n'a pas de précédente) ;
- pour un `COPY` qui lit le contexte, les fichiers copiés sont les mêmes : mêmes chemins, mêmes contenus.

**Les `COPY`.** Les mots qui suivent `COPY` sont les sources, sauf le dernier (la destination) et ceux qui
commencent par `--`. Un `COPY` qui contient `--from=` copie depuis une autre étape et ne lit pas le contexte.
Une source désigne :

- `.` : tous les fichiers du contexte ;
- un fichier du contexte, par son chemin exact ;
- un dossier (avec ou sans `/` final) : tous les fichiers dont le chemin commence par `<dossier>/`.

Une source qui ne désigne aucun fichier lève `BuildError` avec le message `COPY : <source> introuvable`.

**Le `.dockerignore`.** S'il est dans le contexte, chaque ligne non vide qui ne commence pas par `#` est un motif.
Un fichier est exclu du contexte si son chemin est égal au motif, commence par `<motif>/`, ou correspond au motif
avec `fnmatch`. Le `.dockerignore` lui-même reste dans le contexte, sauf s'il est exclu.

**Le plan.** Une instruction est `'cache'` si sa clé est dans `$cache` et que toutes les précédentes sont
`'cache'` ; dès qu'une instruction est `'build'`, toutes les suivantes le sont.
