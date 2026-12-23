## Ticket FLO-1143 · Les tests qui clignotent

L'historique de la CI donne une ligne par exécution d'un test :
`['commit' => 'a1f3', 'test' => 'FleetTest::testImport', 'result' => 'pass' | 'fail']`, dans l'ordre
chronologique. Écris `FlakyDetector::verdicts(array $runs): array`, qui renvoie `test => verdict`, trié par nom de
test :

- `clignotant` : le test a eu les deux résultats sur un même commit, au moins une fois ;
- sinon `stable` : il n'a jamais échoué ;
- sinon `cassé:<commit>` : sa dernière exécution échoue ; `<commit>` est celui de la première exécution de la série
  d'échecs qui termine l'historique ;
- sinon `réparé` : il a échoué, mais sa dernière exécution passe.

Un résultat autre que `pass` ou `fail` lève une `InvalidArgumentException`.
