## Ticket SIL-1872 · Touche ou défaut ?

Avant d'écrire un simulateur, il faut savoir faire son travail à la main. Huit questions, avec deux caches minuscules de 256 octets,
aux lignes de 32 octets :

- le cache **PETIT** : 8 ensembles, une ligne par ensemble (correspondance directe) ;
- le cache **À DEUX VOIES** : 4 ensembles de 2 lignes, avec la règle LRU.

Un `int32_t` occupe 4 octets. Les adresses sont écrites en décimal. On ne compte que les lectures de tableaux : `i` et `s` restent dans
des registres.

Prends une feuille : dessine les ensembles, et note le bloc que contient chacun après chaque accès.
