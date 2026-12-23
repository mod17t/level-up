- `pipefail` est la correction du ticket : sans lui, le code du tube est celui de `gzip`, qui réussit toujours.
- `test -s` ne suffirait pas : une sauvegarde ratée compressée fait encore 20 octets. On vérifie que la dernière
  ligne du dump est celle que `mysqldump` n'écrit qu'à la fin (« Dump completed ») ; avec `-e` et `pipefail`, le
  script s'arrête là, avant de supprimer quoi que ce soit.
- Les anciennes sauvegardes ne sont supprimées qu'une fois la nouvelle vérifiée.
- `"$backup_file"` entre guillemets ; le message final va sur la sortie d'erreur, la sortie reste libre.
