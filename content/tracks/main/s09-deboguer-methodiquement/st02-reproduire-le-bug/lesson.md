## Le pont avec l'étape précédente

Un message d'erreur te dit où le programme a planté. Mais la plupart des bugs ne plantent rien : ils donnent un
**mauvais résultat**. Un utilisateur écrit « mon équipe est 4e alors qu'elle devrait être 3e », et c'est tout ce que
tu as. Avant d'ouvrir le code, il faut transformer cette phrase en un test qui échoue.

## Du rapport au test

Un bon rapport contient l'attendu, l'observé et les données. Souvent, il faut les reconstituer :

> « Les Ours et les Loups ont 4 points chacun. Les Ours ont une meilleure différence de buts, mais le classement
> met les Loups devant. »

- **Données minimales** : deux équipes, assez de matchs pour leur donner 4 points chacune avec des différences de
  buts différentes. Pas la saison entière.
- **Attendu** : `['Ours', 'Loups']`. **Observé** : `['Loups', 'Ours']`.
- **Le test** :

```php
#[TestDox('À égalité de points, la meilleure différence de buts passe devant')]
public function test_difference_de_buts(): void
{
    $matches = [['Ours', 'Loups', 3, 0], ['Loups', 'Lions', 2, 0], ['Ours', 'Lions', 0, 1], ['Loups', 'Ours', 1, 1]];
    $this->assertSame(['Ours', 'Loups', 'Lions'], Ranking::of($matches));
}
```

On le lance sur le code actuel : il doit **échouer**, avec un message qui ressemble au rapport. S'il passe, il ne
reproduit pas le bug.

## Les bugs qui ne se reproduisent pas

« Chez moi, ça marche. » Le résultat dépend alors de quelque chose que le test ne contrôle pas :

| Source | Comment la contrôler |
|---|---|
| l'heure, le jour, le fuseau horaire | injecter une horloge (saison 6) et la figer dans le test |
| l'aléatoire | injecter le générateur, ou fixer sa graine |
| l'ordre des données | trier explicitement, ou fournir les données dans l'ordre qui casse |
| l'environnement | noter la version de PHP, la configuration, le fuseau du serveur |

Un code qui écrit `new DateTimeImmutable()` au milieu d'une méthode ne peut pas être testé « un samedi » : le
rendre reproductible, c'est le rendre injectable.

## Le test reste

Une fois le bug corrigé, le test de reproduction devient un **test de non-régression**. Il échouait avant, il passe
après, et il échouera de nouveau si quelqu'un réintroduit le bug.
