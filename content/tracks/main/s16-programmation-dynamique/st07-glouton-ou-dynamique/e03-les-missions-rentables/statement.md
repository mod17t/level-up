## Ticket VOL-1403 · Les missions rentables

Une mission est un quadruplet `(nom, debut, fin, valeur)`, avec `debut < fin` (des entiers) et une valeur
entière positive ou nulle. Un robot ne fait qu'une mission à la fois ; une mission peut commencer à l'heure
exacte où finit la précédente. Dans `missions.py`, `missions_max` garde le plus grand nombre de missions.
Mais les missions rapportent des valeurs différentes, et l'équipe veut maintenant la plus grande valeur
totale.

Complète **`missions_rentables(missions)`** : elle renvoie `(valeur, noms)`, la plus grande valeur totale
possible et les noms des missions gardées, rangés par heure de début. S'il y a plusieurs choix optimaux,
n'importe lequel convient.

Une nuit compte jusqu'à 10 000 missions. La liste reçue ne doit pas être modifiée.
