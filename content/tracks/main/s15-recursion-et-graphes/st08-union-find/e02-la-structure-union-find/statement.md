## Ticket VOL-1301 · La structure union-find

Dans `groupes.py`, la classe `UnionFind` sait déjà se créer et trouver la racine d'un élément. Complète-la :

- **`trouver(x)`** : ajoute la compression de chemin ;
- **`unir(a, b)`** : fusionne les groupes de `a` et `b`, en accrochant le plus petit sous le plus grand ;
  renvoie `True` si une fusion a eu lieu, `False` s'ils étaient déjà ensemble ;
- **`meme_groupe(a, b)`**, **`taille_du_groupe(x)`** et l'attribut **`groupes`** (le nombre de groupes, tenu à
  jour).

Puis écris **`liaisons_redondantes(carrefours, liaisons)`** : les liaisons `(a, b)` qui, au moment où on les
ajoute dans l'ordre de la liste, relient deux carrefours déjà reliés.

Les réseaux comptent jusqu'à 40 000 carrefours.
