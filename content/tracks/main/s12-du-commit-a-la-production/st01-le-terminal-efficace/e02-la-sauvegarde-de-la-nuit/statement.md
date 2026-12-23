## Ticket FLO-1111 · La sauvegarde de la nuit

La sauvegarde nocturne de la base « réussissait » depuis trois semaines : les fichiers faisaient 20 octets, car
`mysqldump` échouait au milieu du tube et `gzip`, lui, se terminait bien.

Remets le script dans l'ordre. Il doit s'arrêter à la première erreur (y compris dans un tube), écrire une
sauvegarde datée, vérifier qu'elle est complète, puis seulement supprimer les sauvegardes de plus de quatorze
jours, et signaler la fin sur la sortie d'erreur.
