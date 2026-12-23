## Ticket FLO-1153 · La bascule et le retour

Écris `ReleaseManager`, construit avec un `Server`, une `Clock` (dans `support`) et le nombre de versions à
garder (`$keep`, 5 par défaut). Les versions vivent dans des dossiers `releases/<nom>`, et `current` pointe vers
l'une d'elles.

**`deploy(string $version): string`** renvoie le nom du dossier déployé.

1. La version doit avoir la forme `v4.2.0` (trois nombres), sinon `InvalidArgumentException`.
2. Le nom du dossier : la date de l'horloge au format `YmdHis`, un tiret, la version
   (`20270314103000-v4.2.0`). S'il existe déjà : `DeployError` « version déjà présente : <nom> ».
3. Déposer la version (`upload`), basculer `current` dessus (`link`), interroger la sonde (`healthy`).
4. Si la sonde échoue :
   - s'il y avait une version courante, rebasculer dessus, supprimer le nouveau dossier, et lever `DeployError`
     « sonde en échec, retour à <ancien nom> » ;
   - sinon, lever `DeployError` « sonde en échec, aucune version précédente », sans rien supprimer.
5. Si elle réussit : supprimer les dossiers les plus anciens pour n'en garder que `$keep`.

**`rollback(): string`** bascule `current` sur la version qui précède la version courante (dans l'ordre des noms)
et renvoie son nom ; sans version précédente (ou sans version courante) : `DeployError` « aucune version
précédente ». Elle ne supprime rien. Si la sonde échoue ensuite : `DeployError` « sonde en échec après retour
arrière ».

Les tests vérifient l'**ordre** des opérations sur le serveur.
