`Iterable[Robot]` en entrée promet le minimum à l'appelant : une liste, un tuple, un générateur ou le résultat
d'une requête conviennent, sans conversion de son côté. En sortie, `Plan` promet le maximum : l'appelant sait
exactement quels attributs il peut lire, et le vérificateur le contrôle.

Ce contrat a un prix : un itérable ne se parcourt peut-être qu'une fois. Si `planifier` parcourait
directement `robots` pour chaque colis, le premier colis épuiserait un générateur, et tous les suivants
resteraient à quai pour « zone non desservie », sans erreur. D'où la conversion en liste au début : la
fonction accepte large, puis se donne elle-même la structure dont elle a besoin.
