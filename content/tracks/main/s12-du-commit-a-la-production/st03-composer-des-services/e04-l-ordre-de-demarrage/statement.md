## Ticket FLO-1133 · L'ordre de démarrage

L'équipe veut vérifier son fichier compose dans la CI, avant que quelqu'un ne le lance. Écris `StartupPlan`.

`StartupPlan::waves(array $services): array` reçoit les services du fichier compose, décodés :
`nom => configuration`. Dans une configuration :

- `depends_on` (facultatif) a deux formes : une liste de noms (`['db', 'mailpit']`), ou un tableau
  `nom => ['condition' => …]`. Sans condition, ou dans la forme courte, la condition est `service_started`. Les
  conditions connues : `service_started`, `service_healthy`, `service_completed_successfully`.
- `healthcheck` (facultatif) : le service a une sonde si la clé existe et que `disable` n'y vaut pas `true`.

Le résultat est la liste des **vagues** de démarrage : la première contient les services sans dépendance, chaque
suivante ceux dont toutes les dépendances sont dans les vagues précédentes. Chaque vague est triée par nom.

`StartupPlan::stopOrder(array $services): array` renvoie l'ordre d'arrêt : les vagues de la dernière à la
première, chacune triée par nom, mises bout à bout.

Les erreurs lèvent `ComposeError`. Les services sont examinés par ordre alphabétique, et leurs dépendances aussi ;
la première erreur rencontrée est levée :

1. `app dépend de redis, service inconnu` ;
2. `condition inconnue pour app → db : service_ready` ;
3. `app attend que db soit en bonne santé, mais db n'a pas de sonde`.

Si ces vérifications passent et que des services ne peuvent jamais être placés :
`dépendance circulaire : api, app, worker` (tous les services non placés, triés).
