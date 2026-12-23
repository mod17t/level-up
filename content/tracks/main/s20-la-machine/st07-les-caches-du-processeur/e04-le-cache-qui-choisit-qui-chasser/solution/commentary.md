- **L'heure.** Le cache compte les accès, et chaque ligne note l'heure de son dernier accès. La ligne à chasser est celle dont l'heure est
  la plus petite. Oublier de mettre l'heure à jour sur une **touche** donne une autre règle, « premier arrivé, premier chassé » : elle
  passe beaucoup de petits essais, et se trompe dès qu'une ligne ancienne ressert.
- **Un seul bloc pour toutes les lignes.** L'ensemble e commence à la case `e * nb_voies`. Une seule allocation, une seule libération, un
  seul échec possible. Un tableau de pointeurs vers des ensembles marche aussi, à condition de tout rendre si l'une des allocations
  échoue.
- **`choisir_place`** rend tout de suite une place vide. Sinon, elle cherche un minimum, comme à la saison 4. Comme une ligne neuve a
  l'heure 0, le minimum tomberait de toute façon sur elle ; le dire clairement évite d'avoir à le démontrer.
- **`cache_contient`** se sert de `chercher`, qui ne modifie rien. Séparer « regarder » et « utiliser » permet au compilateur de t'aider :
  avec `const struct cache *`, une écriture par erreur dans les compteurs ne compile pas. Attention, ce `const` ne protège pas les
  lignes, qui sont derrière un autre pointeur : là, c'est à toi de tenir la promesse.
- **La structure cachée.** Une autre solution garde chaque ensemble sous forme de liste, du bloc le plus récent au plus ancien, et
  déplace le bloc utilisé en tête. Elle passe les mêmes tests, sans changer une ligne ailleurs : l'en-tête ne promettait que des
  fonctions.
- Un vrai cache regarde toutes les voies d'un ensemble **en même temps**, avec un comparateur par voie. C'est pour cela que leur nombre
  reste petit (8 ou 16 le plus souvent). Beaucoup de processeurs n'appliquent d'ailleurs qu'une approximation de LRU.
