## La facture d'entretien

Les garages partenaires envoient leurs factures d'entretien à FlottO. Tous les montants sont en **centimes**
(entiers), et le taux de TVA est un pourcentage entier entre 0 et 100. Écris la classe `Facture` :

- **`totalTtc(array $lignesHt, int $taux): int`** : le montant toutes taxes comprises d'une facture dont les lignes
  hors taxes sont `$lignesHt`. La TVA se calcule **une seule fois, sur le total hors taxes**, et s'arrondit au
  centime le plus proche (un demi-centime s'arrondit au centime supérieur). Une facture sans ligne vaut `0`.
- **`htDepuisTtc(int $ttc, int $taux): int`** : certains garages n'envoient que le montant toutes taxes comprises.
  Renvoie le montant hors taxes qui, augmenté de la TVA, donne `$ttc`, arrondi au centime le plus proche (un
  demi-centime s'arrondit au centime supérieur).

Un montant négatif ou un taux hors de 0 à 100 lève une `InvalidArgumentException`.

```php
Facture::totalTtc([1000, 2345], 20);   // 4014 : 3 345 hors taxes, et 669 de TVA
Facture::htDepuisTtc(1200, 20);        // 1000
Facture::htDepuisTtc(1000, 20);        // 833
```
