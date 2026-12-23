L'arbre `v1` :

```text
      m
     / \
    d   t
   / \
  b   f
```

- **11** : ajouter `m` crée 1 nœud ; `d` et `t` en créent 2 chacun (eux-mêmes et une nouvelle racine) ; `b` et `f` en
  créent 3 chacun. 1 + 2 + 2 + 3 + 3 = 11. Seuls 5 servent encore à `v1` ; les autres appartenaient aux versions
  intermédiaires, que personne n'a gardées.
- **3** : ajouter `r` visite `m`, puis `t`, et pose `r` à gauche de `t`. Les trois nœuds du chemin sont neufs.
- `true false` : le côté gauche n'est pas sur le chemin, les deux versions partagent le même objet. Le côté droit est
  un nouveau nœud `t`.
- `null r` : le `t` de `v1` n'a toujours pas d'enfant gauche. L'ancienne version est intacte.
- `false true` : `f` est déjà là, et le dernier appel renvoie bien le nœud existant. Mais les appels qui
  l'attendaient recréent leurs nœuds sans regarder si quelque chose a changé : `v3` a le même contenu que `v2`, et ce
  n'est pas le même objet. Deux nœuds ont été créés pour rien.
- `false true` : `d` est sur le chemin, donc recréé ; `b` ne l'est pas, donc partagé.
