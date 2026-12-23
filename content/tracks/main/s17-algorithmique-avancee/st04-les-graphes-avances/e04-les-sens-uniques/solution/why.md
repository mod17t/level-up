Chaque zone source (aucune rue n'y entre depuis une autre zone) doit recevoir au moins une nouvelle rue
entrante, sinon on ne pourra jamais l'atteindre depuis le reste du plan ; de même, chaque zone puits doit
recevoir au moins une nouvelle rue sortante. Une nouvelle rue n'a qu'une entrée et qu'une sortie : elle règle
au plus une source et un puits. Il faut donc au moins `max(sources, puits)` rues ; un résultat classique (Eswaran et
Tarjan, 1976) montre qu'en choisissant bien quels puits relier à quelles sources, ce nombre suffit toujours.

Quand il n'y a qu'une zone, elle est à la fois source et puits (rien n'y entre ni n'en sort depuis une autre
zone), et la formule donnerait 1. Mais tout carrefour atteint déjà tous les autres : la réponse est 0. Le cas
doit être traité à part.
