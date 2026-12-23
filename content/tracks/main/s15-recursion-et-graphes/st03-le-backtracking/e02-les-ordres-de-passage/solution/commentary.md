- Pour des ordres de passage, chaque niveau propose **tous** les arrêts restants : `restants[:i] +
  restants[i + 1:]` les garde tous sauf celui qu'on vient de choisir.
- `restants[i + 1:]` produirait des combinaisons (des sous-ensembles dans l'ordre d'origine), pas des
  permutations.
- `restants.remove(arret)` modifierait la liste pendant qu'on la parcourt, et sans la restaurer.
- `list(chemin)` enregistre une copie ; `explorer(list(arrets))` évite de toucher à la liste reçue.
- n arrêts donnent n! ordres : 10 arrêts, 3,6 millions. Énumérer tous les ordres n'est raisonnable que pour
  quelques arrêts ; d'où l'élagage dans les exercices suivants.
