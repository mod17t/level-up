- **Portes et processeur.** 250 + 6 = 256, soit un 1 suivi de huit 0 en binaire. La retenue sort du huitième additionneur, `r0` reçoit
  0 et `z` passe à 1. `z` regarde ce qui est rangé, pas le résultat exact.
- **C et entiers.** `adresse` ne peut pas valoir 256 : 255 + 1 est calculé dans un `int`, puis rangé sur 8 bits, ce qui donne 0. La
  condition est toujours vraie, et gcc prévient avec `-Wextra`. Rien n'est indéfini ici : aucun outil n'arrêtera cette boucle. Un
  compteur doit pouvoir contenir la valeur qui le fait sortir : prends un `size_t`.
- **Flottants.** 3 000 000 000 est entre 2³¹ et 2³². Avec 23 bits de fraction, deux `float` voisins y sont séparés de
  2³¹ / 2²³ = 2⁸ = 256. La différence vaut donc 0 ou au moins 256. Il faut une tolérance **relative** à la taille des nombres.
- **Pointeurs.** `*p++ = 5` écrit dans `t[1]`, puis avance `p` sur `t[2]`. `*p += 1` change donc 30 en 31.
- **Pile et tas.** Sans espace au début, `s` n'a pas bougé et tout va bien. Avec une espace, il désigne le deuxième octet du bloc, et
  l'allocateur chercherait l'en-tête au mauvais endroit. Garde l'adresse du bloc dans une variable, et avance avec une autre.
- **Assembleur.** Adresse de retour et deux `push` : 24 octets, il en manque 8. Presque aucune fonction ne le remarque, sauf celles
  qui utilisent des instructions exigeant l'alignement. Les `pop` sont dans le bon ordre, et `rbx` et `r12` sont préservés par
  l'appelée.
- **Caches.** Lire une colonne charge 1000 lignes de cache. Elles tiennent dans les 2048 : les 15 colonnes suivantes les retrouvent.
  Par lignes : 1 000 000 / 16 = 62 500 défauts. Par colonnes : 63 000, car quelques lignes de cache contiennent la fin d'une ligne de
  la carte et le début de la suivante, et sont chargées deux fois. Avec 512 lignes de cache, on passerait à 1 000 000. Avant de
  réécrire une boucle, compare ce qu'elle relit à la taille du cache.
- **Compilation.** Une variable globale sans `static` est exportée, comme une fonction. La garde ne concerne que les en-têtes inclus deux
  fois. `extern` ferait l'inverse de ce que l'on veut : un seul compteur, partagé.
