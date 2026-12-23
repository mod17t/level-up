Chaque ligne du modèle de menaces devient un contrôle, à sa place dans l'ordre :

| Menace | Faille du contrôleur d'origine | Correctif |
|---|---|---|
| I, fuite | `GET /tickets/{id}` renvoyait n'importe quel billet | propriétaire ou admin, sinon 404 |
| T, altération | n'importe qui transférait n'importe quel billet | propriétaire seulement, 404 sinon |
| S, usurpation | aucun jeton anti-CSRF | `x-csrf-token` vérifié avant toute modification |
| T, état | un billet scanné se transférait encore | 409 si utilisé ou non transférable |
| E, privilège | tout client connecté pouvait scanner | rôle `controleur` exigé |
| R, répudiation | aucune trace | une ligne d'audit par opération réussie |

Les détails qui comptent :

- La recherche du billet ne se fait plus **avant** l'authentification : sans cela, un visiteur anonyme
  distinguerait les billets existants (404) des autres (401).
- `\z` dans le motif du chemin : avec `$`, `/tickets/12\n` passerait.
- `is_int($to)` refuse `"9"` et `9.0` : le cast `(int)` du code d'origine transformait n'importe quoi en
  identifiant, et `(int) null` donnait 0.
- Le journal n'écrit qu'après le succès : une tentative refusée n'apparaît pas comme un transfert.
- Une méthode par route garde chaque suite de contrôles lisible, dans l'ordre de la leçon.
