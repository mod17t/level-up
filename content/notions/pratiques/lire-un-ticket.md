---
title: Lire un ticket
level: 1
kind: procedural
minutes: 4
summary: Repérer le besoin, les critères d'acceptation, ce qui est hors périmètre et les questions à poser avant de coder.
seeAlso: [tests.premier-test-phpunit]
---
## Les quatre choses à extraire

Un ticket bien lu, c'est quatre réponses, écrites avant de toucher au code :

1. **Le besoin** : qui veut quoi, et pourquoi. « Les organisateurs veulent voir le classement pendant le tournoi. »
2. **Les critères d'acceptation** : les phrases vérifiables. « Une victoire vaut 3 points. » Chacune deviendra un
   test.
3. **Le hors périmètre** : ce que le ticket ne demande pas. Le faire quand même, c'est du temps perdu et du risque.
4. **Les zones d'ombre** : ce qui n'est pas dit et qui change le code. « Deux équipes à égalité de points : qui
   passe devant ? »

## Exemple

> **ARE-12** · Afficher le classement d'un tournoi. Victoire 3 points, nul 1, défaite 0. Classement par points
> décroissants. L'export PDF fera l'objet d'un autre ticket.

- Besoin : le classement, pendant le tournoi.
- Critères : barème 3/1/0, tri par points décroissants.
- Hors périmètre : l'export PDF.
- Zone d'ombre : le départage en cas d'égalité. On **demande**, on ne devine pas.

## À retenir

- Une question posée avant de coder coûte deux minutes ; la même découverte en revue de code coûte une journée.
- Les critères d'acceptation sont la liste de tes futurs tests.
