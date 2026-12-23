Fixer la **première** borne démontée d'un morceau ne sépare rien : après elle, ses deux anciennes voisines se
touchent, et le gain des démontages à gauche dépend encore de ce qui reste à droite. Fixer la **dernière**, k,
sépare tout : pendant tous les démontages qui la précèdent, k reste en place et fait barrière. Ce qui est à
gauche de k ne voit jamais ce qui est à droite, et inversement : ce sont deux morceaux indépendants, du même type,
bordés par les mêmes bornes fixes (i et k, puis k et j). Quand k est enfin démontée, ses voisines sont
exactement les deux bornes qui bordent le morceau, d'où le gain `v[i] · v[k] · v[j]`. En essayant chaque k, on
couvre tous les ordres possibles, regroupés selon leur dernière borne.
