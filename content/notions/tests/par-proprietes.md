---
title: Tester par propriétés
level: 4
kind: conceptual
minutes: 8
summary: "Vérifier une phrase « vraie pour toute entrée » sur des centaines d'entrées tirées au hasard : quatre familles de propriétés, un générateur à graine fixe qui vise les cas limites, et la réduction du contre-exemple."
seeAlso: [java.tests, maths.logique, algo.probabilistes, java.types-algebriques]
---
## L'exemple et la propriété

Un test par exemple vérifie une entrée choisie. Une **propriété** est une phrase vraie pour toutes les entrées permises ;
le test en tire des centaines au hasard et cherche un **contre-exemple**. S'il en trouve un, la phrase est réfutée. S'il
n'en trouve pas, rien n'est prouvé : il n'a pas trouvé, c'est tout. Les deux sortes de tests se complètent : l'exemple
documente et fixe une valeur exacte, la propriété explore.

```java
@Test
void allerRetour() {
    Random hasard = new Random(7);                                   // graine fixée : l'échec se rejoue
    for (int essai = 0; essai < 1000; essai++) {
        int[] mesures = hasard.ints(hasard.nextInt(6), -2, 3).toArray();   // 0 à 5 valeurs, de -2 à 2
        assertArrayEquals(mesures, Codec.lire(Codec.ecrire(mesures)), "essai " + essai);
    }
}
```

## Quatre familles

| Famille | Forme | Attrape |
|---|---|---|
| Aller-retour | `defaire(faire(x))` égale `x` | une information perdue en route |
| Invariant | le résultat vérifie toujours une règle | un résultat mal formé |
| Modèle simple | même réponse qu'une version lente et sûre | presque tout, si l'on a un modèle |
| Idempotence | `f(f(x))` égale `f(x)` | un travail à moitié fait, une dérive |

Une propriété trop faible laisse passer des méthodes absurdes. Pour chacune, cherche la méthode absurde qui la respecte :
« triée » accepte la liste vide, « mêmes éléments » accepte la liste non triée. Ensemble, elles ne laissent que le tri.

## Le générateur

- **Reproductible** : graine fixée ou affichée dans le message d'échec, avec l'entrée.
- **Petit domaine** : peu de valeurs différentes, donc des doublons, des égalités, des éléments déjà présents.
- **Près des seuils** : la valeur exacte et ses deux voisines, tirées souvent.
- **Tailles courtes, zéro compris** : la plupart des bogues se voient sur une petite entrée.
- **Récursif pour un arbre**, avec une profondeur qui diminue et des feuilles quand elle atteint zéro.

Pour vérifier un générateur, casse le code exprès : si le test passe encore, c'est le générateur qu'il faut changer.

## Réduire

Un contre-exemple de trente éléments cache la cause. On retire des blocs, gros puis petits, en gardant chaque liste plus
courte qui échoue encore, jusqu'à un tour complet sans aucun retrait possible. Le résultat est **minimal** : enlever un
seul élément fait disparaître l'échec. Il n'est pas forcément le plus court de tous, mais il se lit d'un coup d'œil, et il
devient un test par exemple qui empêchera le bogue de revenir.
