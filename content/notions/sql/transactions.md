---
title: Les transactions
level: 3
kind: conceptual
minutes: 6
summary: Une transaction groupe plusieurs écritures en un tout - toutes ou aucune ; en PHP, beginTransaction, commit, et rollBack dans le chemin d'erreur.
seeAlso: [sql.isolation]
---
## ACID

- **Atomicité** : toutes les écritures de la transaction, ou aucune.
- **Cohérence** : les contraintes (clés étrangères, unicité) sont respectées à la fin.
- **Isolation** : les transactions concurrentes ne voient pas les états intermédiaires des autres (selon le niveau).
- **Durabilité** : une fois validée, la transaction survit à une panne.

## En PHP avec PDO

```php
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$pdo->beginTransaction();
try {
    $pdo->prepare('UPDATE vehicles SET driver_id = ? WHERE id = ?')->execute([$driver, $vehicle]);
    $pdo->prepare('INSERT INTO assignments (vehicle_id, driver_id) VALUES (?, ?)')->execute([$vehicle, $driver]);
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
```

Le `rollBack` est dans le chemin d'erreur, **avant** de relancer l'exception. `ERRMODE_EXCEPTION` est le mode par
défaut depuis PHP 8 ; en mode silencieux (`ERRMODE_SILENT`, l'ancien défaut), une erreur SQL renvoie `false` sans
bruit et la transaction valide une moitié de travail.

## Les pièges

- Une instruction DDL (`CREATE`, `ALTER`) valide implicitement la transaction en cours dans MySQL.
- Une transaction longue garde des verrous : pas d'appel réseau, pas d'attente d'utilisateur dedans.
- Les vérifications « lire puis écrire » doivent être **dans** la transaction, sinon l'état a pu changer entre les
  deux.
