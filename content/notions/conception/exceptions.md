---
title: Signaler et traiter les erreurs
level: 2
kind: procedural
minutes: 5
summary: Lever une exception précise au plus près du problème, et ne l'attraper que là où l'on sait quoi en faire.
seeAlso: [conception.invariants]
---
## Lever

Une exception interrompt le déroulement normal et remonte jusqu'au premier `catch` qui lui correspond. On en lève une
quand une méthode **ne peut pas faire ce qu'on lui demande** : un argument invalide, une règle métier violée, un
service extérieur qui refuse.

- `InvalidArgumentException` : l'appelant a passé une valeur interdite (un prix négatif).
- `DomainException` : la demande est valide en soi, mais une règle métier l'interdit (plus de places).
- Une **exception à toi** (`final class PaymentDeclined extends RuntimeException {}`) quand l'appelant doit pouvoir
  réagir à ce cas précis.

## Attraper

- N'attrape que ce que tu sais **traiter** : réessayer, proposer autre chose à l'utilisateur, annuler proprement.
- Attrape la classe la plus **précise** possible. Un `catch (Exception $e)` qui renvoie `false` avale aussi les bugs,
  qui deviennent invisibles.
- `finally` s'exécute toujours, exception ou pas : c'est l'endroit pour libérer une ressource.

## L'ordre des opérations

Vérifie **avant** de modifier l'état. Si une exception part au milieu d'une modification, l'objet risque de rester à
moitié modifié.
