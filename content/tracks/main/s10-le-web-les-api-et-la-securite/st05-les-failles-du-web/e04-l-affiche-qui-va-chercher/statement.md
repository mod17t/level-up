## Ticket SCN-952 · L'affiche qui va chercher

Les organisateurs donnent l'URL de l'affiche de leur spectacle, et Scène la télécharge. Le testeur d'intrusion a
donné `http://169.254.169.254/latest/meta-data/` et récupéré les secrets du serveur. Écris `UrlGuard` :

- `__construct(Resolver $resolver)` : `Resolver` (fourni) donne les adresses IP d'un nom de domaine ;
- `check(string $url): string` : renvoie **l'adresse IP** à laquelle le téléchargement devra se connecter, ou lève
  `Blocked` (fournie) avec la raison du premier contrôle qui échoue, dans cet ordre :

| Contrôle | Raison |
|---|---|
| `parse_url` arrive à lire l'URL, et elle a un hôte | `url` |
| le schéma est `https` (sans tenir compte de la casse) | `schema` |
| pas d'utilisateur ni de mot de passe dans l'URL | `identifiants` |
| pas de port, ou le port 443 | `port` |
| l'hôte est une adresse IP littérale (IPv4, ou IPv6 entre crochets), ou un nom de domaine dont chaque étiquette suit `^[a-z0-9]([a-z0-9-]*[a-z0-9])?$` (sans tenir compte de la casse) et dont la **dernière** étiquette n'est faite que de 2 à 63 lettres | `hote` |
| pour un nom de domaine, le `Resolver` renvoie au moins une adresse | `resolution` |
| **toutes** les adresses (l'adresse littérale, ou toutes celles résolues) sont publiques | `adresse-interne` |

L'adresse renvoyée est l'adresse littérale, ou la **première** adresse résolue.

Une adresse n'est **pas publique** si elle est dans l'une de ces plages :

- IPv4 : `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`,
  `192.168.0.0/16`, `224.0.0.0/4`, `240.0.0.0/4` ;
- IPv6 : `::/128`, `::1/128`, `fc00::/7`, `fe80::/10`, `ff00::/8` ;
- une adresse IPv6 de la forme `::ffff:a.b.c.d` (plage `::ffff:0:0/96`) est jugée sur son adresse IPv4 `a.b.c.d`.

Une adresse que le `Resolver` renvoie mal formée n'est pas publique non plus.
