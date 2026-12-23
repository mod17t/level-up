## Le pont avec les étapes 1 et 2

`Price`, `Show` et les règles de prix **lèvent** déjà des exceptions quand on leur demande l'impossible. Cette étape
regarde l'autre côté : **qui attrape**, et quoi en faire.

## Lever une exception

Une exception interrompt l'exécution et remonte la pile d'appels jusqu'au premier `catch` qui correspond à sa
classe. S'il n'y en a aucun, le programme s'arrête avec l'erreur.

- `InvalidArgumentException` : l'appelant a passé une valeur absurde (une quantité négative).
- `DomainException` : la demande est valide en soi, mais une règle métier la refuse (la salle est complète).
- **Une classe à toi** quand l'appelant doit pouvoir réagir à **ce** cas précis :

```php
final class PaymentDeclined extends RuntimeException {}
```

## Attraper : seulement ce que l'on sait traiter

```php
try {
    $gateway->charge($order->id, $order->total->cents);
} catch (PaymentDeclined) {
    // On sait quoi faire : la commande échoue, on propose une autre carte.
    $order->markFailed();
    return false;
}
```

Ici, seule `PaymentDeclined` est attrapée. Une panne du prestataire ou un bug **remontent** : l'appelant (ou la
page d'erreur et les logs) les verront.

Le contre-exemple, qu'on trouve partout dans le code ancien :

```php
try {
    // ...
} catch (Exception $e) {
    return false;   // un refus, une panne et un bug deviennent tous « false »
}
```

Le code ne plante plus, mais il ment : impossible de savoir ce qui s'est passé, et les bugs deviennent invisibles.

## L'ordre d'exécution

```php
try {
    echo "A ";
    throw new DomainException('x');
    echo "B ";             // jamais exécuté
} catch (DomainException $e) {
    echo "C ";
} finally {
    echo "D";              // toujours exécuté
}
// Affiche : A C D
```

`finally` s'exécute dans tous les cas : sans exception, après un `catch`, et même si le `try` ou le `catch` contient
un `return`. C'est l'endroit pour libérer une ressource (un fichier, un verrou).

## Vérifier avant de modifier

Si une méthode modifie l'état **puis** échoue, l'objet reste à moitié modifié. Dans un paiement, c'est une commande
marquée « payée » alors que la banque a refusé. La règle de l'étape 1 vaut aussi pour les appels extérieurs :
**d'abord ce qui peut échouer, ensuite ce qui modifie**.
