Il n'y a que trois listes d'entiers indépendantes : celle que désignent `matin` **et** `soir`, celle d'`essai`, et
`figee`. `vue` n'a pas de contenu à elle : elle montre celui de `matin`.

- `matin == soir` : même objet. `matin == essai` : deux objets, mais au même contenu, donc `equals` répond `true`.
- `soir.set(0, 3300)` change la liste commune : `matin` l'affiche. `essai` a été copiée avant, elle garde 3200.
- `vue` suit le changement, `figee` non : l'une est une vue, l'autre une copie.
- La clé est rangée avec le `hashCode` de `[3300, 2600]`. `soir.add(1500)` change son contenu, donc son `hashCode`.
  La table contient toujours **une** entrée, mais `get(matin)` la cherche avec le nouveau `hashCode` : `null`.
- `containsKey(List.of(3300, 2600))` a le bon `hashCode`, et trouve la bonne case. Mais `equals` compare avec le
  contenu actuel de la clé, `[3300, 2600, 1500]` : `false`. L'entrée n'est accessible par aucune clé.
- `soir.remove(2)` rend à la clé son contenu d'origine, et la recette « réapparaît ». Voilà pourquoi ce bogue est si
  difficile à reproduire : il dépend de ce que quelqu'un d'autre a fait de la liste entre-temps.

Avec une clé immuable (`List.copyOf(matin)` au moment du `put`), rien de tout cela ne peut arriver.
