## La prochaine révision

Chaque véhicule passe en révision à chaque multiple de son **intervalle** (par exemple tous les 15 000 km : à
15 000, 30 000, 45 000 km…). Le planning d'atelier veut savoir quand un véhicule arrivera à sa prochaine révision.
Écris la classe `Revision` :

- **`prochaine(int $km, int $intervalle): int`** : le kilométrage de la prochaine révision d'un véhicule qui affiche
  `$km`. Un véhicule qui affiche exactement un multiple vient d'être révisé : sa prochaine révision est au multiple
  suivant.
- **`joursAvant(int $km, int $kmParJour, int $intervalle): int`** : le véhicule roule `$kmParJour` km chaque jour.
  Renvoie le nombre minimal de jours au bout desquels il **atteint ou dépasse** le kilométrage de sa prochaine
  révision.

Un kilométrage négatif, un intervalle ou un kilométrage quotidien inférieur à 1 lèvent une
`InvalidArgumentException`. Les kilométrages et les intervalles vont jusqu'à 10¹⁵ : la réponse doit être exacte, et
immédiate.

```php
Revision::prochaine(29_999, 15_000);        // 30000
Revision::prochaine(30_000, 15_000);        // 45000
Revision::joursAvant(29_000, 300, 15_000);  // 4 : 3 jours mènent à 29 900, 4 à 30 200
```
