## Ticket SIL-1724 · Les numéros en intervalles

Chaque puce gravée porte un numéro, de 0 à `Integer.MAX_VALUE` compris. L'usine suit l'ensemble des numéros déjà testés, par plages
de plusieurs millions. Les garder un par un remplit la mémoire. Écris la classe `Numeros`, un ensemble de numéros **rangé par
intervalles** :

- `new Numeros()` est l'ensemble vide.
- `ajouter(debut, fin)` ajoute tous les numéros de `debut` à `fin`, bornes **comprises**. Ceux qui sont déjà présents le restent.
- `retirer(debut, fin)` retire tous les numéros de `debut` à `fin`, bornes comprises. Les absents sont ignorés.
- Ces deux méthodes lèvent `IllegalArgumentException` (`plage invalide : 5-3`) si `debut` est négatif ou si `fin < debut` ;
  l'ensemble est alors inchangé.
- `contient(numero)` dit si le numéro est dans l'ensemble ; un numéro négatif n'y est jamais.
- `taille()` renvoie le nombre de numéros, dans un `long`.
- Deux `Numeros` sont égaux (`equals`) quand ils contiennent les **mêmes numéros**, quelle que soit la suite d'appels qui les a
  construits. `hashCode` respecte le contrat habituel. Un `Numeros` n'est égal à aucun objet d'une autre classe, ni à `null`.
- `toString()` écrit les numéros par ordre croissant, entre accolades, séparés par une virgule et une espace, en réunissant les
  numéros qui se suivent : `{1-5, 8, 10-12}`. Une suite de deux numéros s'écrit `4-5`, un numéro isolé `8`, l'ensemble vide `{}`.

L'ensemble peut compter 100 000 plages séparées. 400 000 appels à `ajouter`, `retirer` et `contient` doivent alors prendre moins de
trois secondes. Les autres méthodes peuvent parcourir toutes les plages.

**Commence par le commentaire de la classe** : écris ce que ton état interne représente, puis l'invariant qui dit quels états sont
permis. Le correcteur ne lit pas ce commentaire, mais les méthodes en découlent, et tu pourras comparer avec la solution.
