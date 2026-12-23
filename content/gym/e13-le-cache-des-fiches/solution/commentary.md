**Deux structures, une par besoin** : une `HashMap` retrouve un maillon par sa clé en O(1) ; une liste
**doublement chaînée** garde l'ordre des usages, la plus récente en tête et la moins récente en queue.

**Pourquoi doublement chaînée** : pour déplacer en tête un maillon du milieu, il faut le retirer, donc relier son
voisin d'avant à son voisin d'après. Un maillon qui connaît ses deux voisins se retire en O(1).

**Les sentinelles** : deux maillons vides en tête et en queue évitent tous les cas « liste vide » ou « premier
maillon ».

**Écrire** une clé déjà présente change la valeur et compte comme un usage, sans faire grossir le cache. Une
nouvelle clé qui fait déborder le cache éjecte le maillon de queue, qu'on retire aussi de la table (d'où la clé
gardée dans le maillon).

**En Java**, `LinkedHashMap` en ordre d'accès avec `removeEldestEntry` fait exactement cela. En entretien, on
attend souvent qu'on sache le construire soi-même, puis qu'on cite la classe toute faite.
