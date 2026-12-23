## Ticket SCN-922 · Le routeur de l'API

Les revendeurs reçoivent des 500 en HTML pour un chemin mal tapé. Écris le routeur de l'API, `Router` :

- `add(string $method, string $pattern, callable $handler): void` : enregistre une route. Le motif est fait de
  segments séparés par `/` ; un segment `{nom}` est un paramètre ;
- `dispatch(string $method, string $path): array` : renvoie la réponse `['status' => int, 'headers' => array,
  'body' => ?array]`.

**La correspondance.** Un motif correspond à un chemin s'ils ont le même nombre de segments, que chaque segment
fixe est identique et que chaque paramètre reçoit un segment non vide. `/orders/` ne correspond pas à `/orders`.
La valeur d'un paramètre est décodée avec `rawurldecode`. Le gestionnaire est appelé avec le tableau des paramètres
(nom ⇒ valeur) et sa réponse est renvoyée telle quelle.

**Plusieurs routes correspondent.** On compare les segments de gauche à droite : au premier segment où l'une a un
segment fixe et l'autre un paramètre, la route au segment fixe l'emporte. À égalité, la première enregistrée.

**Les erreurs**, toutes au format Problem Details, avec l'en-tête `Content-Type: application/problem+json` et le
corps `['type' => 'about:blank', 'title' => …, 'status' => …]` :

| Cas | Statut | Titre | En plus |
|---|---|---|---|
| aucune route ne correspond au chemin | 404 | `Ressource introuvable` | |
| des routes correspondent au chemin, aucune pour cette méthode | 405 | `Méthode non permise` | en-tête `Allow` : leurs méthodes, sans doublon, par ordre alphabétique, jointes par `", "` |
| le gestionnaire lève `ValidationFailed` (fournie) | 422 | `Données invalides` | clé `errors` : `$e->errors()` |
| le gestionnaire lève toute autre exception | 500 | `Erreur interne` | **rien d'autre** |

Pour une erreur 500, le routeur ajoute à son journal la ligne `NomDeLaClasse: message de l'exception`. La méthode
`journal(): array` renvoie la liste de ces lignes.
