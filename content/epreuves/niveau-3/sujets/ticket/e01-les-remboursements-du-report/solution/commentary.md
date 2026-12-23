**Un billet déjà vu** : un ensemble des billets examinés (un tableau associatif `billet => true`) suffit. Le test se
fait **avant** tout le reste, et le billet est marqué même si sa demande est refusée : c'est ce qui fait de la
demande suivante un doublon.

**Les motifs dans l'ordre de priorité** : un `match (true)` qui teste les conditions dans l'ordre du ticket rend la
priorité visible d'un coup d'œil. Le doublon est traité à part, puisqu'il ne dépend pas de la demande elle-même.

**Les jours calendaires** : `DateTimeImmutable::diff()` donne `days` (toujours positif) et `invert` (vrai si la
date d'arrivée est avant celle de départ). Compter `86 400` secondes par jour ou soustraire les numéros de jour du
mois casse aux changements de mois, d'année et aux années bissextiles.

**L'arrondi** : `intdiv($price * 80, 100)` reste en entiers, sans passer par un flottant (`4999 * 0.8` vaut
`3999.2000000000003`). Le calcul est fait billet par billet, comme le dit le ticket.

**Les constantes** : 14, 30 et 80 sont nommés une fois en haut de la classe ; le jour où la billetterie change ses
délais, une seule ligne bouge.
