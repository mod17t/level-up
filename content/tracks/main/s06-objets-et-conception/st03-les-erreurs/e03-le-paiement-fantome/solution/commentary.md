La version d'origine cumulait deux erreurs.

1. **L'ordre** : `markPaid()` avant le débit. Un refus laissait donc la commande payée (incident 1). On débite
   d'abord, on marque ensuite.
2. **Le `catch` trop large** : `catch (Exception $e)` attrapait le refus, mais aussi la panne et les bugs, tous
   transformés en `false` (incident 2), et même la `DomainException` d'une commande déjà payée (incident 3).
   On n'attrape plus que `PaymentDeclined`, le seul cas que `Checkout` sait traiter.

Enfin, la règle « seule une commande en attente se paie » est vérifiée **avant** d'appeler la banque. `Order` la
garantit aussi dans `markPaid`, mais trop tard : à ce moment-là, la carte aurait déjà été débitée une seconde fois.

Méthode de débogage : pour chaque incident, suivre le chemin de l'exception ligne par ligne jusqu'au `catch` qui
l'attrape, et noter l'état de la commande à ce moment-là.
