## Ticket FLO-339 · Protéger le calcul de l'entretien

Avant de corriger le TCO, l'équipe veut un filet de sécurité sur `LegacyMaintenance::total` (ci-contre). Écris
ses **tests de caractérisation** : ils doivent décrire ce que fait le code aujourd'hui, sans le juger.

Tes tests sont vérifiés comme à la saison 1 :

1. ils doivent **passer** sur le code actuel ;
2. ils doivent **échouer** sur des versions légèrement modifiées (des mutants) : chaque mutant change un
   comportement, comme le ferait un refactoring maladroit.

Les factures viennent d'une saisie manuelle : leur type est parfois écrit de façon inattendue. Le premier test est
fourni. Complète `tests/LegacyMaintenanceTest.php`.
