## Le pont avec les étapes précédentes

Tu as déjà appliqué trois principes sans les nommer : `PricingRule` permet d'ajouter une remise **sans modifier** le
code existant, `Capped` enveloppe une règle **au lieu d'en hériter**, et `Checkout` reçoit sa banque **par une
interface**. SOLID donne un nom à ces réflexes, et surtout un **symptôme** pour les repérer quand ils manquent.

## Les cinq repères

| Principe | Ce qu'il dit | Le symptôme qui le révèle |
|---|---|---|
| **S** : responsabilité unique | une classe a une seule raison de changer | une classe calcule, met en forme **et** envoie |
| **O** : ouvert-fermé | on ajoute un cas sans modifier le code existant | chaque nouveau cas modifie le même `match` |
| **L** : substitution de Liskov | une sous-classe s'utilise partout où sa mère est attendue | une méthode héritée lève une exception ou ne fait rien |
| **I** : ségrégation des interfaces | des interfaces petites et ciblées | des méthodes vides pour satisfaire une interface trop large |
| **D** : inversion des dépendances | le métier dépend d'abstractions | une classe métier fait `new SmtpMailer()` ou lit l'heure système |

## Ouvert-fermé en pratique

Aujourd'hui, `FeePolicies::for` contient un `match` sur le canal. Pour le canal « borne » du partenaire, il faut
**modifier** cette méthode. Une alternative : la classe **reçoit** sa table de politiques.

```php
$fees = new FeeCalculator([
    'guichet' => new NoFee(),
    'web' => new PercentFee(5, 50),
    'borne' => new FixedFee(100),   // nouveau canal : aucune ligne de FeeCalculator modifiée
]);
```

La classe est **fermée** à la modification (son code ne bouge plus) et **ouverte** à l'extension (on lui passe de
nouveaux cas). C'est aussi de l'inversion des dépendances : elle dépend de `FeePolicy`, pas des classes concrètes.

## Liskov : la sous-classe qui ment

```php
class Show { public function book(int $seats): void { /* ... */ } }

class ArchivedShow extends Show
{
    public function book(int $seats): void
    {
        throw new LogicException('Spectacle archivé');
    }
}
```

Tout code qui reçoit un `Show` et appelle `book()` peut maintenant planter. La sous-classe ne tient pas la promesse
de sa mère. Le remède : ne pas hériter, ou séparer une interface « consulter » d'une interface « réserver ».

## Des repères, pas des lois

Appliqués mécaniquement, ces principes produisent des dizaines de petites classes sans bénéfice. En revue de code,
on ne dit pas « ça viole le S de SOLID » : on dit **quel changement probable** le code rend difficile ou risqué.
C'est l'argument qui convainc.
