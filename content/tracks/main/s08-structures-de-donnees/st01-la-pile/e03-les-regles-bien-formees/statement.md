## Ticket VIG-701 · Les règles bien formées

Écris la classe `BracketChecker` avec une méthode statique `firstError(string $rule): ?int`. Elle renvoie `null` si
la règle est bien formée, sinon la **position** (à partir de 0) de l'erreur à signaler à l'utilisateur.

Les symboles à vérifier sont `()`, `[]` et `{}`. Une règle est bien formée si chaque symbole fermant ferme le dernier
symbole encore ouvert, avec le bon type, et si tout ce qui a été ouvert est fermé.

- Un fermant qui ne correspond pas au dernier ouvrant, ou qui arrive alors que rien n'est ouvert : l'erreur est à
  la position de ce **fermant**.
- Une règle qui se termine avec des symboles encore ouverts : l'erreur est à la position du **plus ancien** symbole
  resté ouvert.
- Le texte entre apostrophes (`'sortie (nord)'`) est une valeur, pas une expression : les symboles qu'il contient
  sont ignorés. Une apostrophe jamais refermée est une erreur, à la position de cette apostrophe, sauf si une
  erreur de symbole la précède.

```php
BracketChecker::firstError("(zone = 'A' and [heure > 22])");   // null
BracketChecker::firstError('(zone = [A)]');                    // 10
BracketChecker::firstError("nom = '(entrée'");                 // null
```

Les règles ne contiennent que des caractères ASCII.
