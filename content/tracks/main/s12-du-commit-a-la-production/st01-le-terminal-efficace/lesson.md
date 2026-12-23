## Le pont avec la saison 1

À la saison 1, le terminal servait à lancer Git et Docker Compose. Il sert aussi à **répondre à des questions** :
quelles adresses ont reçu des erreurs cette nuit ? Quel fichier a grossi ? Les outils Unix font chacun une seule
chose, et on les branche entre eux.

## Les tubes

```bash
grep '" 500 ' access.log | awk '{print $1}' | sort | uniq -c | sort -rn | head -10
```

Lis-le de gauche à droite : les lignes en erreur 500, leur premier champ (l'adresse), triées, comptées (`uniq -c`
ne compte que des lignes identiques **consécutives**, d'où le tri), triées par nombre décroissant, les dix
premières. Chaque étape se teste seule : on construit un tube en ajoutant une commande à la fois.

## Sortie et erreurs

Un programme a deux flux d'écriture : la **sortie** (1) pour ses résultats, les **erreurs** (2) pour ses
messages. Si une commande d'import écrit « 12 relevés importés » sur sa sortie, la commande suivante du tube le
prend pour une donnée.

- `cmd > out.txt` : la sortie dans un fichier, les erreurs à l'écran.
- `cmd > out.txt 2> err.txt` : chacune dans son fichier.
- `cmd > all.txt 2>&1` : les erreurs vont là où va la sortie, donc dans le fichier. L'ordre compte : `2>&1`
  copie la destination **actuelle** de la sortie.

## Les codes de sortie

Chaque commande se termine par un nombre : `0` pour un succès, autre chose pour un échec. Par convention, `1`
pour une erreur pendant le travail, `2` pour un mauvais usage (option inconnue, argument manquant). Le
planificateur, la CI et les scripts ne regardent **que** ce nombre. Une commande PHP qui affiche une erreur mais
se termine par `0` est vue comme un succès.

En PHP, une commande renvoie son code (`exit($code)` ou la valeur de retour d'une commande Symfony), écrit ses
données sur `STDOUT` et ses messages sur `STDERR`.

## Les scripts

`set -euo pipefail` en tête : le script s'arrête à la première commande en échec (`-e`), refuse une variable non
définie (`-u`), et un tube échoue si l'une de ses commandes échoue (`pipefail`). Et toujours `"$variable"` entre
guillemets.
