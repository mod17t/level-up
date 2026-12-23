## Exemple commenté : la session de bisect

Le bonus de victoire était juste en v2.3.0, il est faux sur `HEAD`. Un test le reproduit,
`test_bonus_de_victoire`, copié dans `/tmp/BonusTest.php` pour qu'il existe à chaque commit testé.

```
$ git bisect start
$ git bisect bad HEAD
$ git bisect good v2.3.0
Bisecting: 149 revisions left to test after this (roughly 7 steps)
$ git bisect run vendor/bin/phpunit /tmp/BonusTest.php
running vendor/bin/phpunit /tmp/BonusTest.php
OK (1 test, 1 assertion)
Bisecting: 74 revisions left to test after this (roughly 6 steps)
…
FAILURES! Tests: 1, Failures: 1.
Bisecting: 0 revisions left to test after this (roughly 0 steps)
…
4f2a91c is the first bad commit
    Arrondir les bonus au point inférieur
$ git bisect reset
```

Le commit `4f2a91c` ne fait que trois lignes : le bug est trouvé sans avoir lu les 299 autres. Explique la session.
