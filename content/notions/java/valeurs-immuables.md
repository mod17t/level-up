---
title: Les valeurs immuables en Java
level: 4
kind: conceptual
minutes: 9
summary: "Pourquoi un objet modifiable partagé change dans le dos de son propriétaire, comment écrire une classe vraiment immuable (copies à l'entrée, rien de modifiable à la sortie), et comment faire évoluer une valeur en en construisant une autre."
seeAlso: [php.immuabilite, conception.invariants, conception.invariant-de-representation, java.classes, java.collections]
---
## Le problème : un alias

```java
List<String> equipe = new ArrayList<>(List.of("Noa", "Sami"));
List<String> remplacants = equipe;       // la même liste, sous un second nom
remplacants.clear();
System.out.println(equipe);              // []
```

Une variable contient une **référence**. `=`, un argument, un champ ou un `return` copient la référence, pas l'objet.
`a == b` dit si deux références désignent le même objet, `a.equals(b)` si les contenus sont égaux.

## La recette d'une classe immuable

```java
public record Tarif(String nom, Map<String, Integer> centimes) {
    public Tarif {
        centimes = Map.copyOf(centimes);                    // copier d'abord
        if (centimes.isEmpty()) throw new IllegalArgumentException("tarif vide");   // vérifier ensuite
    }

    public Tarif renomme(String autreNom) {
        return new Tarif(autreNom, centimes);               // une autre valeur ; celle-ci ne bouge pas
    }
}
```

- champs `private final`, classe `final` (un record l'est déjà), aucune méthode qui modifie ;
- **à l'entrée**, copier tout objet modifiable reçu ;
- **à la sortie**, ne jamais donner un objet interne modifiable ;
- pour « modifier », passer par le constructeur : il revérifie les invariants.

Un record dont un composant est une `ArrayList`, un tableau ou un objet modifiable **n'est pas** immuable.

## Copie, vue, profondeur

| Écriture | Modifiable ? | Suit les changements de l'original ? |
|---|---|---|
| `new ArrayList<>(l)`, `new HashMap<>(m)` | oui | non |
| `List.copyOf(l)`, `Map.copyOf(m)` | non | non |
| `Collections.unmodifiableList(l)` | non | **oui**, c'est une vue |

Toutes ces copies sont **superficielles** : les éléments restent les mêmes objets. Si les éléments sont modifiables, il
faut les copier aussi. `Map.copyOf` ne promet aucun ordre de parcours, et refuse `null`.

## Ce que l'on y gagne

- **Partager sans copier** : personne ne peut changer la valeur, donc la donner ne coûte rien.
- **Des clés sûres** : une `HashMap` range une clé d'après son `hashCode`. Si le contenu de la clé change ensuite, la
  table la cherche dans la mauvaise case et ne la retrouve plus.
- **Des invariants définitifs** : vérifiés une fois, dans le constructeur.
- **L'historique** : l'ancienne valeur existe toujours, il suffit de garder sa référence.

## Les pièges

- `tarif.renomme("été");` seul sur sa ligne ne fait rien : le résultat est perdu.
- `final` protège la **variable**, pas l'objet qu'elle désigne.
- Construire une grande valeur élément par élément recopie tout à chaque fois. On remplit une collection **locale**, puis
  on construit la valeur une seule fois.
