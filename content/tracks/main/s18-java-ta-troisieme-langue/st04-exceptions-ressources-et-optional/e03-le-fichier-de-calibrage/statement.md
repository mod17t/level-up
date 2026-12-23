## Ticket SIL-1643 · Le fichier de calibrage

Le banc lit ses réglages dans un fichier de calibrage :

```
# seuils de la plaquette W12
frequence_min = 2600
consommation_max=5000
```

Écris la classe `Calibrage` (l'exception vérifiée `CalibrageInvalideException` est fournie : son message
commence par `ligne <numéro> : `) :

- `Calibrage.lire(lignes)` lit les lignes du fichier et renvoie le calibrage. Les lignes vides (ou faites
  d'espaces) et celles qui commencent par `#` (après d'éventuels espaces) sont ignorées. Chaque autre ligne
  est `clé = valeur` ; les espaces autour de la clé et de la valeur sont tolérés.
- Une ligne mal écrite lève `CalibrageInvalideException` avec le numéro de la ligne dans le fichier (la
  première ligne est la ligne 1, commentaires et lignes vides compris) et l'un de ces messages, vérifiés dans
  cet ordre : `signe = manquant`, `clé vide`, `clé en double : <clé>`, `valeur non entière pour <clé>`.
  Seul le premier `=` sépare la clé de la valeur.
- `valeur(cle)` renvoie la valeur d'une clé, ou rien si la clé est absente, sans jamais renvoyer `null`.
- `valeurOu(cle, defaut)` renvoie la valeur, ou `defaut` si la clé est absente.
