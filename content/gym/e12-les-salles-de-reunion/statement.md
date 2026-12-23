## Les salles de réunion

Les revues de conception de Silice se tiennent dans des salles. Chaque revue occupe une salle de son début
(inclus) à sa fin (exclue) : une revue qui finit à 10 h libère sa salle pour une revue qui commence à 10 h.

- `Salles.minimum(int[][] revues)` reçoit les revues sous la forme `{debut, fin}` (minutes, `debut < fin`), dans
  n'importe quel ordre.
- Elle renvoie le **nombre minimal de salles** pour tenir toutes les revues.
- Jusqu'à 200 000 revues. Le tableau reçu ne doit pas être modifié.

```java
Salles.minimum(new int[][] {{0, 30}, {5, 10}, {15, 20}});   // 2
Salles.minimum(new int[][] {{7, 10}, {2, 4}});              // 1
Salles.minimum(new int[][] {{1, 5}, {5, 9}});               // 1 : la fin est exclue
```
