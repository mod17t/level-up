## Ticket SIL-1613 · Le rendement d'une plaquette

Le calcul du rendement a été recopié depuis un script PHP, et le tableau de bord affiche 0 % pour presque
toutes les plaquettes. Corrige et complète `Rendement.java` :

- `pourcentage(bonnes, total)` renvoie le pourcentage de bonnes puces, **arrondi au dixième** (3 sur 4 donne
  `75.0`, 2 sur 3 donne `66.7`). Un `total` nul ou négatif lève `IllegalArgumentException` avec le message
  `total invalide : <total>` ; un nombre de bonnes puces négatif ou supérieur au total lève
  `IllegalArgumentException` avec le message `bonnes hors limites : <bonnes>`. Le total est vérifié en
  premier.
- `pucesProduites(plaquettes, pucesParPlaquette)` renvoie le nombre total de puces d'un lot. Un lot peut
  compter un million de plaquettes de plusieurs milliers de puces.
- `verdict(pourcentage)` renvoie `"excellent"` à partir de 95 %, `"correct"` à partir de 80 %, et
  `"à analyser"` en dessous.

Le code de départ contient la structure : complète les parties marquées `À FAIRE` et corrige ce qui est faux.
