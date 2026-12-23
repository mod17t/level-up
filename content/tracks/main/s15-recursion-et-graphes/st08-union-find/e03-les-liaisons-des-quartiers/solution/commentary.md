- **Kruskal** : trier les liaisons par coût (la clé est le **troisième** champ : `sorted(liaisons)` seul trierait
  par premier carrefour), puis garder chaque liaison dont les bouts sont dans deux groupes différents.
- **Union-find** avec union par taille et compression, en boucle : chaque test coûte presque O(1), et le total
  est dominé par le tri, O(L log L). Un parcours du réseau pour chaque liaison coûterait O(L × n), soit des
  milliards d'opérations ici.
- Les liaisons d'un carrefour à lui-même, ou en double, sont écartées naturellement : leurs deux bouts ont déjà
  la même racine.
- **Impossible** : après toutes les liaisons, s'il reste plus d'un groupe, aucune liaison proposée ne relie
  ces groupes entre eux. On s'arrête aussi dès qu'il ne reste qu'un groupe : n − 1 liaisons ont été gardées.
- `sorted` renvoie une nouvelle liste : celle reçue n'est pas modifiée.
