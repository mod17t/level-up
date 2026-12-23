- Un en-tête ne contient pas le code de `printf`, seulement son annonce. Le code, lui, est dans la bibliothèque du C, que
  gcc relie au programme à la fin de la compilation : la dernière étape de la saison y revient.
- 182 / 4 donne 45, et le reste 2 est perdu. `%d` n'y est pour rien : la fonction rend un `int32_t`, qui ne peut pas
  contenir 45,5.
- gcc lit de haut en bas. Pour garder `main` en premier, on écrit la déclaration
  `int32_t moyenne(int32_t somme, int32_t nombre);` au-dessus : c'est exactement ce que fait un en-tête.
- `nombre = 0` range 0 dans `nombre`, et l'expression vaut 0, donc faux : la fonction ne s'arrête pas, et divise par zéro.
  Java refuse cette ligne, car un `int` n'y est pas un `boolean`. En C, seul l'avertissement de `-Wall` te sauve.
- `1111 1111` vaut 128 + 127 = 255 en non signé, et −128 + 127 = −1 en signé. Rien n'est recalculé : c'est la lecture qui
  change.
- `./releves` lance le fichier produit par la dernière compilation. Modifier `releves.c` ne le touche pas.
