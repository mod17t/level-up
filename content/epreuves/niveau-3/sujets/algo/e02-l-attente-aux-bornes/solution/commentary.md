**Simuler dans l'ordre d'arrivée** : on trie les véhicules par heure d'arrivée (un tri stable garde l'ordre de la
liste à égalité). Chaque véhicule prend la borne qui se libère le plus tôt ; il commence à `max(arrivée, libération)`.

**Un tas des libérations** : tant qu'une borne n'a jamais servi, le véhicule commence à son arrivée. Sinon, la borne
qui se libère le plus tôt est le minimum d'un tas (`SplMinHeap`) : on l'extrait, puis on y remet la nouvelle heure de
libération. O(n log k) en tout, au lieu de chercher la borne libre parmi toutes les bornes (O(n × k)).

**Les pièges** : une borne libérée à la minute `t` sert un véhicule arrivé à `t` sans attente ; un véhicule qui arrive
après la libération ne commence pas avant son arrivée ; la liste n'est pas triée.
