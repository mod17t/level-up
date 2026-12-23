## Exemple commenté : la file des messages

Le service de l'atelier reçoit les messages des boîtiers et les traite dans l'ordre d'arrivée. Version d'origine :

```php
$pending = [];
// ... des milliers de $pending[] = $message;
while ($pending !== []) {
    $message = array_shift($pending);
    handle($message);
}
```

Avec 200 000 messages en attente, le traitement prend une vingtaine de secondes, et quatre fois plus si la file double. Nouvelle version :

```php
$pending = new SplQueue();
// ... des milliers de $pending->enqueue($message);
while (!$pending->isEmpty()) {
    handle($pending->dequeue());
}
```

Elle traite les mêmes messages en moins d'une seconde. Explique pourquoi.
