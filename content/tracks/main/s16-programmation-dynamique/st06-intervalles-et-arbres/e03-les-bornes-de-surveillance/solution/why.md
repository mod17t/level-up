Un carrefour sans borne doit être surveillé par un voisin : un enfant ou son parent. Les deux états « avec » et
« sans » ne disent pas lequel, alors que la décision du parent en dépend : si aucun enfant ne surveille v, le
parent **doit** porter une borne ; sinon, il est libre. Il faut donc distinguer, parmi les « sans borne », le
carrefour déjà surveillé par un enfant (`couvert`) et celui qui attend son parent (`attend`). Avec ces trois
états, le sous-arbre de v dit tout ce dont le reste de l'arbre a besoin : y a-t-il une borne en v (qui
surveille aussi le parent), et v a-t-il encore besoin du parent. Les sous-arbres des enfants ne se touchent
pas : une fois ces trois questions tranchées pour chacun, ils se combinent indépendamment.
