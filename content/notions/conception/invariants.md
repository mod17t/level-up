---
title: Les invariants d'un objet
level: 2
kind: procedural
minutes: 5
summary: Les règles qu'un objet garantit à tout moment, vérifiées à sa construction et préservées par chacune de ses méthodes.
seeAlso: [conception.exceptions]
---
## Définition

Un **invariant** est une règle toujours vraie pour un objet : un prix n'est jamais négatif, une salle n'a jamais
plus de places vendues que de places. Si l'objet la garantit lui-même, aucun code appelant n'a besoin de la
revérifier, et aucun ne peut l'oublier.

## Où vérifier

- **Dans le constructeur** (ou une méthode de fabrication comme `fromCents`) : un objet invalide ne doit jamais
  exister.
- **Dans chaque méthode qui modifie l'état** : elle refuse ce qui casserait la règle, avant de modifier quoi que ce
  soit.
- **Les propriétés sont privées ou `readonly`** : sinon, n'importe qui peut contourner les vérifications.

```php
final class Price
{
    private function __construct(public readonly int $cents) {}

    public static function fromCents(int $cents): self
    {
        if ($cents < 0) {
            throw new InvalidArgumentException("Prix négatif : $cents");
        }
        return new self($cents);
    }
}
```

## Valeur ou entité

| | Objet-valeur | Entité |
|---|---|---|
| Exemple | un prix, une date, une adresse | un spectacle, une commande |
| Identité | sa valeur (deux prix de 15 € sont le même prix) | un identifiant qui ne change pas |
| Modification | immuable : une « modification » renvoie un nouvel objet | son état évolue, par des méthodes qui gardent ses règles |

## Les montants en centimes

Un nombre à virgule ne représente pas exactement 0,10 : `0.1 + 0.2` vaut `0.30000000000000004`. Les montants se
stockent en **entiers de centimes** et ne passent en euros qu'à l'affichage.
