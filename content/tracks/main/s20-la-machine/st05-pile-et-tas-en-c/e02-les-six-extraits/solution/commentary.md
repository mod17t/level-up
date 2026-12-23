1. **Moyenne.** Le `return false` du milieu quitte la fonction sans `free(gardees)`. Compter les `malloc` et les `free` dans le texte ne
   suffit pas : il faut les compter sur chaque chemin. Le tableau `gardees` a n cases, il ne déborde donc jamais.
2. **Nom.** `struct nom b = a;` copie l'adresse, pas le texte : il n'y a qu'un bloc. `nom_detruire(&a)` remet `a.texte` à `NULL`, mais `b.texte`
   garde l'ancienne adresse. Pour deux propriétaires, il faut deux blocs : `b.texte = dupliquer(a.texte)`.
3. **Vue.** Rendre une structure est permis : elle est copiée chez l'appelant. Ce qui est périmé, c'est l'adresse qu'elle contient. gcc ne
   le signale pas toujours, car l'adresse est cachée dans un champ.
4. **Agrandir.** Si le bloc a été déplacé, `realloc` a déjà rendu l'ancien. `derniere` pointe dedans : usage après libération. Quand le bloc
   grandit sur place, tout semble marcher, et la faute dort. Il suffit de garder l'**indice** `n - 1`, qui reste juste, et de lire
   `plus[n - 1]`.
5. **Assembler.** Le bloc a a + b octets, et l'on en écrit a + b + 1 : le zéro final est bien copié, mais une case trop loin. C'est
   l'oubli le plus courant du C.
6. **Realloc en boucle.** Rien à redire. `realloc(NULL, …)` demande un premier bloc ; ensuite, il n'existe jamais qu'un bloc à la fois. En cas
   d'échec, l'ancien bloc existe toujours, et `free(t)` le rend.
