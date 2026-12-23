## La carte de suivi

La carte de suivi des véhicules est découpée en **tuiles** carrées. Au niveau de zoom 0, une seule tuile couvre
toute la zone. À chaque niveau de zoom supplémentaire, chaque tuile est coupée en deux dans la largeur et en deux
dans la hauteur : son côté est divisé par 2. Écris la classe `Carte` :

- **`tuiles(int $zoom): int`** : le nombre de tuiles nécessaires pour couvrir toute la zone au niveau `$zoom`. Les
  niveaux vont de 0 à 31 ; un autre niveau lève une `InvalidArgumentException`.
- **`zoomMinimal(int $largeur, int $precision): int`** : la zone fait `$largeur` mètres de côté. Renvoie le plus petit
  niveau de zoom auquel le côté d'une tuile est **inférieur ou égal** à `$precision` mètres. Une largeur ou une
  précision inférieure à 1 lève une `InvalidArgumentException`.

Les largeurs vont jusqu'à 10¹⁸ mètres, et la réponse doit être **exacte**.

```php
Carte::tuiles(3);                   // 64
Carte::zoomMinimal(40_000, 5_000);  // 3 : 40 000 / 2³ = 5 000
Carte::zoomMinimal(40_001, 5_000);  // 4
Carte::zoomMinimal(100, 300);       // 0
```
