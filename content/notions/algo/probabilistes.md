---
title: Les algorithmes probabilistes
level: 3
kind: conceptual
minutes: 9
summary: Tirer au hasard pour être rapide en espérance quelle que soit l'entrée, ou pour répondre en peu de mémoire avec une erreur bornée ; et tester ce code avec une graine fixée.
seeAlso: [algo.hashing, algo.sorting, algo.bits]
---
## Deux familles

- **Las Vegas** : la réponse est toujours juste, seul le **temps** dépend du hasard. Le tri rapide ou la
  sélection rapide avec un pivot tiré au hasard : O(n log n) ou O(n) en espérance, **quelle que soit
  l'entrée**. Aucun adversaire ne peut préparer une liste qui les rend lents, puisqu'il ne connaît pas les
  tirages.
- **Monte-Carlo** : le temps est garanti, la **réponse** peut être fausse avec une probabilité bornée. Le
  filtre de Bloom, le test de primalité de Miller-Rabin.

## Le filtre de Bloom

Un tableau de `m` bits et `k` fonctions de hachage. Ajouter un élément met à 1 ses `k` bits ; un élément
**peut être présent** si ses `k` bits sont à 1.

- Aucun faux négatif : un élément ajouté a forcément ses bits à 1.
- Des faux positifs : les bits d'un élément jamais ajouté peuvent avoir été mis à 1 par d'autres. Après `n`
  ajouts, la probabilité vaut environ `(1 - e^(-kn/m))^k`.
- Quelques bits par élément au lieu de l'élément entier ; on ne peut pas retirer un élément.

Utile devant une recherche coûteuse : on ne va chercher en base que les colis que le filtre ne peut pas
écarter.

## L'échantillon de réservoir

Garder `k` éléments tirés uniformément d'un flux trop grand pour la mémoire, dont on ne connaît pas la
longueur :

```python
def reservoir(flux, k, rng):
    garde = []
    for i, x in enumerate(flux):
        if i < k:
            garde.append(x)
        else:
            j = rng.randrange(i + 1)
            if j < k:
                garde[j] = x
    return garde
```

Le `i + 1`-ième élément entre avec la probabilité `k / (i + 1)`, et une récurrence montre que chaque élément
vu reste avec la probabilité `k / (nombre vu)`.

## Mélanger sans biais

Fisher-Yates : pour `i` de `n - 1` à 1, échanger `t[i]` avec `t[j]`, `j` tiré dans `[0, i]`. Chaque ordre
sort avec la probabilité 1/n!. Échanger avec une position tirée dans tout le tableau donne nⁿ tirages pour n!
ordres : dès n = 3, n! ne divise pas nⁿ, donc certains ordres sortent plus souvent.

## Tester du code aléatoire

- Passer le générateur en paramètre (`random.Random(graine)`) : le test est **reproductible**.
- Tester des **propriétés** (taille, éléments valides, rien de perdu) plutôt qu'une sortie exacte.
- Pour l'uniformité, répéter des milliers de fois et accepter un écart de plusieurs écarts-types : assez
  large pour ne jamais échouer par malchance, assez serré pour attraper un biais réel.
- `hash()` sur des chaînes change à chaque lancement de Python : pour des hachages stables, `hashlib`.
