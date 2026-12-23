## Ticket ARE-821 · Retrouver le commit fautif

Le test `tests/BonusTest.php` vient d'être écrit : il échoue sur `HEAD` et il aurait passé en v2.3.0. Remets dans
l'ordre les commandes qui :

1. mettent le test à l'abri pour qu'il existe à chaque commit testé ;
2. lancent une recherche automatique entre v2.3.0 (juste) et `HEAD` (faux) ;
3. affichent les fichiers touchés par le commit fautif (Git le note dans la référence `refs/bisect/bad`) ;
4. ramènent le dépôt là où il était.

Certaines lignes ne servent à rien, ou casseraient la recherche.
