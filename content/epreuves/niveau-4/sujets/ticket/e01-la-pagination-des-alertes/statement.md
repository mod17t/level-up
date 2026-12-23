## Ticket VIG-930 · Paginer `GET /alerts`

> L'API publique renvoie toutes les alertes d'un coup : 40 000 lignes pour les gros clients, et des délais
> dépassés. Je veux une **pagination par curseur** : stable même si de nouvelles alertes arrivent pendant qu'un
> client parcourt les pages.

`AlertsEndpoint::handle(array $query, array $alerts): array` reçoit les paramètres de la requête (chaînes, comme dans
`$_GET`) et toutes les alertes du client. Une alerte est `['id' => 1042, 'level' => 'critical', 'message' => '…']` ;
les `id` sont des entiers distincts, les plus récentes ont les plus grands. La méthode renvoie une réponse
`['status' => int, 'body' => array]`.

**Les paramètres**

- `limit` : nombre d'alertes par page, entier de 1 à 100, 20 par défaut.
- `cursor` : absent pour la première page ; sinon, la valeur `next` reçue avec la page précédente.
- `level` : facultatif, `warning` ou `critical` ; ne garde que ces alertes.

**La réponse (200)**

- `body.data` : les alertes de la page, de la plus récente à la plus ancienne.
- `body.next` : le curseur de la page suivante, ou `null` s'il n'y a plus rien après cette page. Le curseur est
  opaque pour le client : `base64_encode` de `après:<id>`, où `<id>` est celui de la dernière alerte de la page.
  La page suivante contient les alertes d'`id` **strictement inférieur**.

**Les erreurs (400)** : `body` vaut `['error' => 'invalid_parameter', 'parameter' => <nom>]` pour le premier
paramètre invalide, dans l'ordre `limit`, `cursor`, `level`. Est invalide : un `limit` qui n'est pas un entier
écrit en chiffres (`'10'` oui ; `'10.5'`, `'abc'`, `''` non) ou hors de 1 à 100 ; un `cursor` qui n'est pas du
base64 valide de la forme `après:<entier positif>` ; un `level` autre que les deux valeurs prévues. Les paramètres
inconnus sont ignorés.
