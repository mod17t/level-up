## Ticket VIG-702 · Des tests pour l'escalade des alertes

> L'équipe d'astreinte a été réveillée deux fois pour rien le mois dernier, après une modification de
> `Escalation::notify` (ci-contre). Le code a été corrigé ; avant la prochaine modification, je veux qu'un test
> échoue dès qu'une règle de l'escalade change.

Écris les tests dans `tests/EscalationTest.php`. Ils sont vérifiés deux fois :

1. ils doivent **passer** sur le code actuel, qui est correct ;
2. ils doivent **échouer** sur chacune de ses versions légèrement modifiées (des mutants), chacune cassant une
   règle de l'escalade.

Le premier test est fourni.
