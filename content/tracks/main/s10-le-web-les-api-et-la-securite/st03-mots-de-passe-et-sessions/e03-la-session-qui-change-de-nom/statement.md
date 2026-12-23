## Ticket SCN-933 · La session qui change de nom

`SessionManager` (ci-contre) gère les sessions de la billetterie. Il crée des sessions anonymes (le panier existe
avant la connexion) et produit le cookie. L'audit relève trois problèmes : l'identifiant ne change pas à la
connexion, les sessions n'expirent jamais, et la déconnexion ne fait rien. Complète :

- `login(string $id, int $userId): string` : la session `$id` doit exister (sinon `InvalidArgumentException`).
  Elle reçoit **un nouvel identifiant**, qui est renvoyé ; l'ancien ne vaut plus rien. Les données de la session
  (le panier) suivent, et l'utilisateur y est rattaché. Le compteur de durée maximale repart de la connexion ;
- `userOf(string $id): ?int` et `data(string $id): ?array` : `null` pour une session inconnue ou expirée. Une
  session expire après **1 800 secondes d'inactivité** (le dernier appel réussi à `userOf`, `data`, `put` ou
  `login`), ou **43 200 secondes après sa création** (ou sa dernière connexion), même active. Une session expirée
  est supprimée. Un appel réussi compte comme une activité ;
- `logout(string $id): void` : la session est supprimée côté serveur.

Le reste est déjà écrit : `start()`, `put()` et `cookie()`.
