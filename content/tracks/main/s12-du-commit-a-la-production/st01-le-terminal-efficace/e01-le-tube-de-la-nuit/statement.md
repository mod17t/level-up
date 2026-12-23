## Exemple commenté : le tube de la nuit

Une ligne du journal d'accès :

```text
203.0.113.9 - - [14/Mar/2027:02:14:07 +0000] "GET /api/vehicles/42 HTTP/1.1" 500 312 "-" "flotto-mobile/4.2"
```

La question : quelles adresses ont reçu le plus d'erreurs serveur cette nuit ?

```bash
zcat access.log.1.gz access.log.2.gz \
  | grep -E '" 5[0-9][0-9] ' \
  | awk '{print $1}' \
  | sort \
  | uniq -c \
  | sort -rn \
  | head -5
```

Construit étape par étape :

1. `zcat` : les journaux de la nuit sont compressés ; on les lit décompressés, à la suite.
2. `grep -E '" 5[0-9][0-9] '` : le statut suit le guillemet fermant de la requête ; le motif évite de compter
   une URL ou une taille qui contiendrait « 500 ».
3. `awk '{print $1}'` : le premier champ, l'adresse.
4. `sort | uniq -c` : regrouper puis compter.
5. `sort -rn | head -5` : par nombre décroissant, les cinq premières.

Résultat : `412 203.0.113.9` en tête, l'application mobile d'un seul client qui réessayait en boucle.
