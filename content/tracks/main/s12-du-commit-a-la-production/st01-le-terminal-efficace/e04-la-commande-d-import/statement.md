## Ticket FLO-1113 · La commande d'import

`fleet-import` importe un fichier CSV de relevés kilométriques. Elle est lancée chaque nuit par le planificateur,
et parfois à la main dans un tube. Réécris `ImportCommand::run(array $args, $out, $err): int` : `$args` sont les
arguments sans le nom du programme, `$out` et `$err` les flux de sortie et d'erreur, et la valeur renvoyée est le
code de sortie. La commande reçoit un `FileReader` et un `ReadingSink` (dans `support`).

**Les arguments.** `usage : fleet-import [--dry-run] [--since=AAAA-MM-JJ] <fichier.csv>`

- `--help`, où qu'il soit avant `--` : la ligne d'usage sur la sortie, code 0, rien d'autre.
- Les options peuvent être placées avant ou après le fichier. Après `--`, tout est un argument, même s'il commence
  par un tiret. Un argument d'un seul caractère `-` n'est pas une option.
- Code 2, avec un message puis la ligne d'usage sur la sortie d'erreur, si : une option est inconnue
  (`option inconnue : --x`), la date de `--since` n'est pas une date réelle au format `AAAA-MM-JJ`
  (`date invalide : 2027-02-30`), ou il n'y a pas exactement un fichier (`un fichier attendu`).

**Le fichier.**

- Introuvable (`read` renvoie `null`) : `fichier introuvable : <chemin>` sur les erreurs, code 1.
- La première ligne doit être exactement `plate,read_on,km`, sinon `en-tête invalide`, code 1, rien n'est
  importé.
- Les lignes vides sont ignorées sans message ; les fins de ligne peuvent être `\n` ou `\r\n`.
- Chaque ligne est vérifiée dans cet ordre : 3 champs (`nombre de champs`), une plaque non vide
  (`plaque manquante`), une date réelle `AAAA-MM-JJ` (`date invalide`), un kilométrage fait uniquement de
  chiffres (`kilométrage invalide`). Une ligne fautive produit `ligne <n> ignorée : <raison>` sur les erreurs,
  `<n>` étant son numéro dans le fichier (l'en-tête est la ligne 1), et le traitement continue.
- Avec `--since`, les relevés antérieurs à la date sont écartés sans message.
- Chaque relevé retenu est enregistré par `ReadingSink::save` (sauf avec `--dry-run`) et écrit sur la sortie sous
  la forme `AB-123-CD 2027-03-14`, une ligne chacun.

**La fin.** Sur les erreurs : `<n> relevé(s) importé(s)`, ou `<n> relevé(s) à importer (simulation)` avec
`--dry-run`. Code 0 si aucune ligne n'a été ignorée, 1 sinon.

Chaque message se termine par un retour à la ligne.
