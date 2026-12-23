## Le pont avec la saison 6

À la saison 6, un service recevait ses dépendances et ne savait rien de la base. Ici, le service reçoit une
connexion PDO et doit garantir qu'une opération en plusieurs écritures est **tout ou rien**.

## Atomicité

Affecter un conducteur à un véhicule, c'est deux écritures : la mise à jour du véhicule et une ligne
d'historique. Si la seconde échoue, la première doit disparaître. C'est le **A** d'ACID ; le **C**
(cohérence), le **I** (isolation, étape suivante) et le **D** (durabilité : ce qui est validé survit à une
panne) complètent le contrat.

```php
$pdo->beginTransaction();
try {
    // vérifications et écritures
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
```

Depuis PHP 8, PDO lève des exceptions par défaut. Un code qui passe en `ERRMODE_SILENT` reçoit `false` et
continue : la transaction valide une moitié de travail.

## Une instruction qui échoue

Une erreur sur une instruction n'annule **pas** la transaction : les écritures précédentes sont toujours là, en
attente. C'est le code qui choisit : `rollBack` pour tout annuler, ou continuer. D'où le `catch` qui annule
avant de relancer.

## Lire dans la transaction

« Le conducteur a-t-il déjà un véhicule ? » se vérifie **après** `beginTransaction`, juste avant d'écrire. Une
vérification faite avant peut être fausse au moment de l'écriture. L'étape suivante montre jusqu'où va cette
protection.

## Emboîter : les points de sauvegarde

Un service appelé dans une transaction déjà ouverte (un import qui affecte cinquante véhicules d'un coup) ne
peut pas ouvrir la sienne, ni valider celle de l'appelant. Il pose un point de sauvegarde :

```sql
SAVEPOINT affectation;      -- marque la position
ROLLBACK TO affectation;    -- annule depuis la marque, la transaction continue
RELEASE affectation;        -- retire la marque
```

`$pdo->inTransaction()` dit si une transaction est déjà ouverte.
