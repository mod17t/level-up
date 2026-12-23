---
title: Les structures persistantes
level: 4
kind: conceptual
minutes: 8
summary: Des structures dont chaque modification renvoie une nouvelle version sans abîmer l'ancienne ; les versions partagent leurs nœuds immuables, et seul le chemin modifié est recréé.
seeAlso: [java.valeurs-immuables, algo.arbre-binaire, algo.liste-chainee, conception.invariant-de-representation]
---
## Le problème

Garder toutes les versions d'un registre de 4 000 recettes. Une copie complète par changement crée 4 000 nœuds pour en
modifier un. Après 10 000 changements : 40 millions de nœuds, presque tous identiques.

## L'idée

Une structure **persistante** garde toutes ses versions lisibles. « Modifier » renvoie une nouvelle version, qui
**partage** avec l'ancienne tout ce qui n'a pas changé. Le partage est sûr pour une seule raison : les nœuds sont
**immuables**. Si l'on pouvait en modifier un, toutes les versions qui passent par lui changeraient.

## La liste

```java
sealed interface Noms {
    record Fin() implements Noms {}
    record Suite(String nom, Noms reste) implements Noms {}
}
```

```text
v2 → [serveur] ─┐
                ├→ v1 → [eco] → [mobile] → (fin)
v3 → [tablette] ┘
```

| Opération | Nœuds créés |
|---|---|
| ajouter en tête | 1 |
| remplacer l'élément de position p | p + 1 (lui et ceux qui le précèdent) |
| mettre une liste devant une autre | la taille de la première ; la seconde est partagée |

## L'arbre binaire de recherche

```text
      m                  m'
     / \   ajouter r    / \
    d   t  ─────────►  d   t'      d est partagé
                          /
                         r'
```

On recrée les nœuds du **chemin** de la racine au nœud touché, on partage tous les autres : au plus la hauteur, plus un
nœud pour une clé neuve. Équilibré, un arbre d'un million de clés a une vingtaine de niveaux. Avec des clés ajoutées dans
l'ordre alphabétique, il devient une liste : il faut alors un arbre qui s'équilibre lui-même.

## La preuve

L'invariant se démontre par récurrence structurelle, en regardant seulement les endroits qui **construisent** un nœud :
une fois correct, un nœud immuable le reste. Pour un nœud neuf, il faut trois choses : son côté gauche est bien rangé, son
côté droit aussi, **et** sa clé sépare les deux.

## Les pièges

- Des **valeurs modifiables** dans des nœuds immuables : modifier l'une d'elles change toutes les versions.
- Une méthode récursive sur une **longue liste** déborde la pile ; sur un arbre peu profond, elle ne risque rien.
- `==` dit « même objet ». Il prouve l'égalité, mais deux versions égales peuvent être deux objets.
- Recréer le chemin quand rien n'a changé : renvoie plutôt la même version.

## Où elle sert

L'historique et l'annulation d'un éditeur, les versions d'un registre, la lecture par plusieurs tâches sans verrou. Git
fonctionne ainsi : un commit désigne tous les fichiers du projet, mais ceux qui n'ont pas changé sont partagés avec le
commit précédent.
