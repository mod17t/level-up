---
title: Les contrats
level: 4
kind: conceptual
minutes: 8
summary: "Ce qu'une méthode exige (précondition) et ce qu'elle garantit (postcondition), exceptions et effets compris, sans dire comment ; ce qu'il laisse libre ; et comment savoir si un contrat peut en remplacer un autre."
seeAlso: [conception.invariants, conception.interfaces, java.tests, conception.invariant-de-representation]
---
## Définition

Un **contrat** décrit un appel vu de l'extérieur :

- la **précondition** : ce que l'appelant doit respecter ;
- la **postcondition** : ce que la méthode garantit en échange. Valeur renvoyée, exceptions promises, effets.

Hors de la précondition, **rien** n'est promis : la méthode peut répondre faux ou lever n'importe quelle exception, et
la faute est chez l'appelant.

```java
/**
 * Renvoie l'indice d'une puce de consommation minimale.
 *
 * Exige : la liste ne contient pas null.
 * Lève IllegalArgumentException si la liste est vide.
 * La liste reçue n'est pas modifiée.
 * Non précisé : quel indice est renvoyé si plusieurs puces ont la consommation minimale.
 */
public static int indicePlusSobre(List<Puce> puces)
```

## Exigence ou promesse

| Formulation | Entrée vide | Peut-on la tester ? |
|---|---|---|
| « Exige : la liste n'est pas vide » | interdite à l'appelant | non, rien n'est promis |
| « Lève une exception si la liste est vide » | permise, réponse fixée | oui |

## Ce qu'on écrit, ce qu'on n'écrit pas

- On écrit : les cas vides, les égalités, les valeurs impossibles, ce qui est modifié, ce qui est laissé libre.
- On n'écrit pas : l'algorithme, les champs privés, les étapes. Un contrat dit **quoi**, jamais **comment**.
- Ce qui n'est pas écrit n'est pas promis, même si le code d'aujourd'hui le fait.

## Comparer deux contrats

B peut remplacer A sans casser les appelants si :

1. B accepte toutes les entrées que A permettait (il n'exige rien de plus) ;
2. pour ces entrées, toute réponse permise par B l'était déjà par A (il garantit au moins autant).

B est alors **plus fort** que A, ou équivalent. Pour réfuter, un **contre-exemple** suffit : une entrée permise, et une
réponse que B permet et que A interdit.

- « Le premier indice » est plus fort que « un indice ».
- « Le premier indice » et « le dernier indice » sont **incomparables** : sur `[W1, W7, W1]`, l'un donne `0`, l'autre `2`.
- Exiger moins **et** garantir moins rend aussi deux contrats incomparables.

## Tester un contrat

Un test vérifie ce qui est promis, ni plus ni moins, et reste dans la précondition. Quand plusieurs réponses sont
permises, on vérifie une **propriété** de la réponse :

```java
int i = indicePlusSobre(puces);
assertEquals(900, puces.get(i).consommation());        // et non assertEquals(0, i)
```
