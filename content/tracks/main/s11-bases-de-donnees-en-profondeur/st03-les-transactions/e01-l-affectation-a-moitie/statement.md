## Exemple commenté : l'affectation à moitié

Le code d'origine :

```php
$pdo->prepare('UPDATE vehicles SET driver_id = ?, status = ? WHERE id = ?')
    ->execute([$driverId, 'affecte', $vehicleId]);
$pdo->prepare('INSERT INTO assignments (vehicle_id, driver_id, assigned_at) VALUES (?, ?, ?)')
    ->execute([$vehicleId, $driverId, $at]);   // échoue : le véhicule reste « affecte » sans historique
```

La version corrigée :

```php
$pdo->beginTransaction();
try {
    $status = $pdo->prepare('SELECT status FROM vehicles WHERE id = ?');
    $status->execute([$vehicleId]);
    if ($status->fetchColumn() !== 'disponible') {
        throw new DomainException('véhicule indisponible');
    }
    $pdo->prepare('UPDATE vehicles SET driver_id = ?, status = ? WHERE id = ?')
        ->execute([$driverId, 'affecte', $vehicleId]);
    $pdo->prepare('INSERT INTO assignments (vehicle_id, driver_id, assigned_at) VALUES (?, ?, ?)')
        ->execute([$vehicleId, $driverId, $at]);
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
```

Les trois choix : la vérification se fait dans la transaction ; toute erreur, métier ou technique, annule ;
l'exception est relancée pour que l'appelant sache que rien n'a été fait.
