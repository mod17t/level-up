---
title: Invariant de représentation et fonction d'abstraction
level: 4
kind: conceptual
minutes: 10
summary: "Séparer ce qu'un objet stocke de ce qu'il représente : quels états internes sont permis, quelle valeur chacun représente, ce que cela impose à equals, et la preuve par récurrence sur les appels que chaque méthode garde l'invariant vrai."
seeAlso: [conception.invariants, conception.contrats, maths.recurrence, algo.preuve, java.collections]
---
## Deux règles à écrire dans la classe

```java
/**
 * Une durée.
 *
 * Représente : 60 * heures + minutes, en minutes.
 * Invariant : heures >= 0 et 0 <= minutes < 60.
 */
public final class Duree {
    private final int heures;
    private final int minutes;
}
```

- La **fonction d'abstraction** (« représente ») donne, pour chaque état interne permis, la valeur qu'il représente.
- L'**invariant de représentation** dit quels états internes sont permis.

Ils ne s'adressent qu'à l'auteur de la classe. L'appelant lit le contrat des méthodes, qui ne parle que de la valeur.

## Ce que cela impose à equals

Sans l'invariant ci-dessus, (1, 90) et (2, 30) seraient deux états pour la même valeur, 150 minutes. `equals`, `hashCode` et
`toString` suivent la **valeur** :

- soit on compare les valeurs, en appliquant la fonction d'abstraction des deux côtés ;
- soit l'invariant n'autorise qu'**une écriture par valeur**, et comparer les champs suffit.

## La preuve

On démontre « après n appels, l'invariant est vrai », pour tout n, par **récurrence sur le nombre d'appels** :

1. **Base** : il est vrai juste après le constructeur, pour tous les arguments permis.
2. **Hérédité** : pour chaque méthode publique, on le suppose vrai **avant** l'appel, et on démontre qu'il l'est **après**,
   que la méthode finisse normalement ou par une exception.

Exemple, pour une liste de créneaux triée et disjointe : retirer un créneau r ne crée qu'une paire de voisins, (a, b). Avant l'appel,
a finissait au plus tard au début de r, et r au plus tard au début de b : donc a finit avant le début de b. Les autres paires n'ont
pas changé.

## Ce qui rend la preuve fausse

| Erreur | Exemple |
|---|---|
| Base oubliée | un constructeur qui accepte n'importe quoi |
| Invariant supposé à la fin | « après l'appel la liste est triée, car c'est l'invariant » |
| Sortie par exception oubliée | un champ modifié avant la vérification |
| État interne qui s'échappe | `return creneaux;` au lieu de `return List.copyOf(creneaux);` |

La dernière est la plus trompeuse : chaque méthode est juste, mais l'état change sans passer par elles.

## En pratique

- Une méthode `invariantRespecte()`, appelée à la fin de chaque méthode pendant la mise au point, montre le premier appel fautif.
- On vérifie tout **avant** de modifier : un appel refusé laisse alors l'état intact.
- L'invariant peut être faux un instant à l'intérieur d'une méthode, jamais quand elle rend la main.
- Un invariant plus exigeant rend certaines méthodes plus simples (chercher dans une liste triée) et d'autres plus délicates
  (ajouter sans casser l'ordre).
