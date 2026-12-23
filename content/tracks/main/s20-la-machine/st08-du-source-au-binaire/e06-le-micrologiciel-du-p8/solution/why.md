Parce qu'un module peut viser un symbole défini dans un module qui vient après lui. Si l'on corrigeait chaque module dès qu'il est
placé, l'adresse de ce symbole ne serait pas encore connue : il faudrait soit refuser des programmes corrects, soit garder une
liste des octets à reprendre plus tard. Avec deux passes, la question ne se pose plus. La première place tout et relève les
adresses ; la seconde ne fait que lire une carte complète. Et si un nom manque à ce moment-là, on est sûr qu'il manque vraiment.
C'est aussi pour cela que les assembleurs lisent leur source en deux passes : un saut vers l'avant utilise une étiquette qui n'a
pas encore été lue.
