## Ticket VOL-1453 · Les adresses proches

Dans `adresses.py`, `distance(a, b)` calcule la distance d'édition avec deux lignes de table. Le carnet de
Volta compte des milliers d'adresses, et l'on ne propose que celles qui sont à une distance de 1 ou 2 de la
saisie : calculer la distance complète pour chacune est trop lent. Complète :

- **`distance_bornee(a, b, limite)`** : la distance entre `a` et `b` si elle vaut au plus `limite`, `None`
  sinon. Elle doit répondre vite quand la distance dépasse nettement la limite, même pour des chaînes de
  plusieurs milliers de caractères.
- **`corrections(saisie, adresses, limite)`** : la liste des couples `(adresse, distance)` pour les adresses à
  distance au plus `limite`, triée par distance croissante, puis dans l'ordre du carnet à distance égale.

La liste reçue ne doit pas être modifiée.
