## Ticket SCN-900 · Un client peut voir les billets d'un autre

`TicketController` (ci-contre) sert l'API des billets de Scène. Le rapport d'intrusion a trouvé la fuite des
billets ; le modèle de menaces de l'équipe (exemple commenté de l'étape) en a trouvé d'autres. Corrige le
contrôleur pour qu'il respecte **toutes** les règles ci-dessous.

`handle(?User $viewer, string $method, string $path, array $body, array $headers): array` renvoie
`['status' => int, 'headers' => array, 'body' => array]`. `$viewer` vaut `null` si personne n'est connecté ;
`$headers` a des noms en minuscules. Fournis : `User` (`id`, `role` : `client`, `admin` ou `controleur`), `Ticket`
(`id`, `ownerId`, `event`, `seat`, `used`, `transferable`), `TicketStore`, `CsrfTokens`, `CustomerDirectory` et `AuditLog`.

**Les réponses.** Un succès : statut 200, en-tête `Content-Type: application/json`. Un billet s'affiche
`['id', 'event', 'seat', 'owner', 'used']`, dans cet ordre. Une erreur : en-tête
`Content-Type: application/problem+json`, corps `['type' => 'about:blank', 'title' => …, 'status' => …]`, avec
les titres `Authentification requise` (401), `Accès refusé` (403), `Ressource introuvable` (404), `Conflit` (409),
`Données invalides` (422, avec en plus la clé `errors`).

**Les routes**, et l'ordre des contrôles de chacune (le premier qui échoue donne la réponse) :

| Route | Contrôles, dans l'ordre | Succès |
|---|---|---|
| `GET /tickets` | connecté (401) | `['tickets' => [ids des billets du client, croissants]]` |
| `GET /tickets/{id}` | connecté (401) ; le billet existe et le client en est propriétaire, ou il est `admin` (404) | le billet |
| `POST /tickets/{id}/transfer` | connecté (401) ; le billet existe et le client en est propriétaire (404, même pour un `admin`) ; jeton `x-csrf-token` valide (403) ; `to` est un entier, différent du client, et le destinataire existe (422, `errors` : `['to' => 'destinataire invalide']`) ; billet non utilisé et transférable (409) | le billet, avec son nouveau propriétaire |
| `POST /tickets/{id}/scan` | connecté (401) ; rôle `controleur` (403) ; jeton `x-csrf-token` valide (403) ; le billet existe (404) ; non utilisé (409) | le billet, marqué utilisé |

Toute autre méthode ou tout autre chemin : 404. `{id}` n'est fait que de chiffres.

**Le journal d'audit**, une ligne par opération réussie, et seulement dans ce cas :
`transfert billet 12 : 7 -> 9 par 7` et `contrôle billet 12 par 3`.
