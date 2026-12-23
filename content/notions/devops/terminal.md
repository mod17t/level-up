---
title: Le terminal efficace
level: 3
kind: procedural
minutes: 6
summary: Des petites commandes reliées par des tubes, des flux séparés (sortie, erreurs), des codes de sortie qui disent si tout s'est bien passé, et des scripts qui s'arrêtent à la première erreur.
seeAlso: [outillage.git-bases, devops.conteneurs]
---
## Les tubes

Chaque commande lit son entrée, écrit sa sortie ; le tube `|` branche la sortie de l'une sur l'entrée de la
suivante.

```bash
grep ' 500 ' access.log | awk '{print $1}' | sort | uniq -c | sort -rn | head -10
```

| Commande | Rôle |
|---|---|
| `grep motif` | garde les lignes qui contiennent le motif (`-v` : celles qui ne le contiennent pas) |
| `awk '{print $1}'` | découpe chaque ligne en champs et en affiche certains |
| `cut -d, -f2` | découpe sur un séparateur |
| `sort`, `sort -rn` | trie (alphabétique ; numérique décroissant) |
| `uniq -c` | compte les lignes identiques **consécutives** : d'où le `sort` avant |
| `head -n`, `tail -n`, `tail -f` | le début, la fin, la fin en continu |
| `xargs` | transforme des lignes en arguments d'une commande |

## Trois flux

- `0` l'entrée, `1` la sortie, `2` les erreurs. `> f` redirige la sortie, `2> f` les erreurs, `2>&1` envoie les
  erreurs là où va la sortie **à ce moment** : `cmd > f 2>&1` met tout dans `f`, `cmd 2>&1 > f` non.
- Un programme bien élevé écrit ses résultats sur la sortie et ses messages sur les erreurs : on peut alors
  brancher sa sortie sur une autre commande sans la polluer.

## Les codes de sortie

`0` veut dire succès, tout autre nombre un échec (`1` erreur générale, `2` mauvais usage). `$?` donne le code de
la dernière commande ; `a && b` lance `b` si `a` a réussi, `a || b` s'il a échoué. Dans un tube, le code est
celui de la **dernière** commande, sauf avec `set -o pipefail`.

## Les scripts

```bash
#!/usr/bin/env bash
set -euo pipefail   # arrêt à la première erreur, variable inconnue = erreur, tube en échec = échec
```

Toujours mettre les variables entre guillemets (`"$file"`) : un nom de fichier avec un espace devient sinon deux
arguments.
