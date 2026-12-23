## Pourquoi c'est important

Dans une entreprise, l'essentiel du code que tu touches existe déjà, souvent depuis des années, écrit par des
personnes parties depuis. Ce code fait gagner de l'argent tous les jours : on ne le jette pas, on le comprend puis
on l'améliore. La première compétence du legacy, c'est de **lire sans casser**.

## Le modèle MVC à la Zend Framework 1

De nombreuses applications PHP de 2006 à 2016 suivent Zend Framework 1 (ZF1). Une adresse désigne une méthode, par
convention :

```text
/shop/cart/add/product/17
  module : shop   contrôleur : CartController (Shop_CartController)   action : addAction()   product = 17
```

```php
class Shop_CartController extends Zend_Controller_Action
{
    public function addAction()
    {
        $productId = $this->_getParam('product');              // ENTRÉE : vient de l'adresse
        $products = new Shop_Model_DbTable_Products();
        $product = $products->find($productId)->current();     // DONNÉES : une ligne de la table
        $this->view->product = $product;                       // SORTIE : pour la vue
    }                                                          // vue : views/scripts/cart/add.phtml
}
```

Avant de modifier une action, repère toujours : les **entrées** (tout ce qui vient de l'utilisateur), les
**données** lues ou écrites, la **sortie** (`$this->view`), et les **erreurs** possibles.

## Les dates en secondes, un piège classique

```php
$days = (strtotime($end) - strtotime($start)) / 86400;
$months = (int) ($days / 30);
```

Un mois ne fait pas 30 jours (28 à 31), et `(int)` **tronque** : 1,97 devient 1. Le calendrier se compte avec
`DateTimeImmutable` :

```php
$diff = (new DateTimeImmutable('2026-01-01'))->diff(new DateTimeImmutable('2026-03-01'));
$months = $diff->y * 12 + $diff->m;   // 2
```

## Les autres signaux d'alerte

- Du SQL par concaténation (`fetchRow('id = ' . $id)`) : injection, comme à la saison 2.
- Une division sans vérifier le diviseur : en PHP 8, diviser par zéro lève `DivisionByZeroError`.
- Un calcul métier dans le contrôleur : impossible à tester sans tout l'écran.

## Le métier : le TCO

Le TCO (coût total de détention) d'un véhicule = perte de valeur (achat − revente) + carburant + entretien +
assurance sur la durée de détention. Ramené au kilomètre, il sert à comparer des véhicules. La fiche « Le TCO d'un
véhicule » détaille ses pièges.
