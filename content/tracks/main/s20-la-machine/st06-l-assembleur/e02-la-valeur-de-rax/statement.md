## Ticket SIL-1862 · La valeur de rax

Pour trouver le registre abîmé, il faut savoir suivre un extrait à la main. Au départ, `rdi` contient l'adresse de ce
tableau, et `rsi` vaut 2 :

```c
int32_t t[5] = {10, -3, 7, 20, 5};
```

L'extrait s'exécute de haut en bas. Donne la valeur de `rax` **juste après** chaque ligne numérotée, de (1) à (10) : dix
réponses, une par ligne, sans le numéro.

`rax` est toujours lu en entier, comme un nombre **signé de 64 bits**, et écrit en décimal sans espace. Pour t'aider :
2³² vaut 4294967296.
