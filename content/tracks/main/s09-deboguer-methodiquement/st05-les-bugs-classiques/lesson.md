## Le pont avec l'étape précédente

Tracer l'état demande une hypothèse. Les plus probables sont connues : une poignée de familles de bugs reviennent
dans tous les projets, dans tous les langages. Les reconnaître, c'est savoir quelle hypothèse essayer en premier.

## Le catalogue

| Famille | Symptôme | Exemple |
|---|---|---|
| **bornes** (*off-by-one*) | un élément de trop ou de moins | `for ($i = 0; $i <= count($a); $i++)` |
| **dernier groupe** | la fin des données est ignorée | une série qui finit la liste n'est jamais comptée |
| **cas vide** | division par zéro, `max([])`, null inattendu | un tournoi sans match |
| **arrondis** | un centime en trop ou en moins | `round()` sur chaque part d'un partage |
| **comparaisons** | une égalité vraie qui ne devrait pas l'être | `'1e1' == '10'` |
| **état partagé** | une modification « à distance » | une référence, un objet partagé, une variable statique |
| **ordre** | le résultat change selon l'ordre des données | un tri sans critère de départage |
| **temps** | le bug n'arrive qu'à certaines dates | fuseau horaire, changement d'heure, fin de mois |

## Les flottants et l'argent

`0.1 + 0.2 == 0.3` est faux : ces nombres n'ont pas d'écriture exacte en binaire. Pour comparer des flottants, on
compare l'écart à une tolérance. Pour l'argent, on évite les flottants : on compte en **centimes entiers**.

Partager 100,00 € en trois avec `round()` donne 33,33 € trois fois : il manque un centime. La méthode **du plus
fort reste** calcule les parts entières par défaut, puis donne les centimes restants aux parts dont la partie
décimale était la plus grande. La somme est exacte par construction.

## Les pièges propres à PHP

- `==` convertit avant de comparer : `'1e1' == '10'` est vrai (deux nombres), `'10' < '9a'` compare des chaînes.
  `===` compare le type et la valeur.
- `array_search`, `strpos` renvoient `0` pour la première position, et `false` sinon : tester `!== false`.
- `in_array` sans troisième argument `true` compare avec `==`.
- Après `foreach ($a as &$v)`, `$v` reste une référence vers le dernier élément : la boucle suivante qui réutilise
  `$v` l'écrase. `unset($v)` après la boucle.
- `strlen` compte des octets, pas des lettres : `strlen('Arène')` vaut 6.

## Utiliser le catalogue

Face à un symptôme, passe le catalogue en revue : « un élément de trop » oriente vers les bornes, « un centime »
vers les arrondis, « seulement le dimanche » vers le temps. C'est une liste d'hypothèses à vérifier, pas une
réponse : chacune se confirme par un test ou une trace.
