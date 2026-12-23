**Tracer branche par branche** : 30 jours n'est pas `> 45`, mais `> 15` : ×1,2, soit 120. 60 jours avec récidive :
×1,5 puis +50 dans la première branche, et le second `if` est faux (`60 <= 45`) : 200. 15 jours n'est pas `> 15` :
aucune majoration, mais la récidive ajoute 20 : 120.

**Le code mort** : `global $TAUX` importe la variable, mais elle n'est jamais utilisée. Un lecteur pressé croit qu'un
taux de 10 % s'applique.

**Les frontières** : les comparaisons `> 45` et `<= 45` découpent les cas ; c'est autour de 45/46 (et 15/16) que se
cachent les erreurs de décalage. Ce sont les premiers tests de caractérisation à écrire.
