L'état est le couple `(arrêts déjà visités, arrêt actuel)`, avec les arrêts visités codés dans un masque.
Pour `n` arrêts, il y a `2^n` masques et `n` arrêts actuels possibles : `2^n × n` états (et moitié moins en
ne gardant que les masques qui contiennent le dépôt).

L'ordre de visite des arrêts déjà faits n'en fait pas partie, parce que la suite de la tournée n'en dépend
pas : depuis l'arrêt actuel, il reste les mêmes arrêts à visiter et le même retour au dépôt. Parmi tous les
chemins qui mènent au même état, seul le plus court peut faire partie de la meilleure tournée : on ne garde
que lui. C'est ce qui fait tomber le coût de `(n - 1)!` ordres à `2^n × n²` opérations.
