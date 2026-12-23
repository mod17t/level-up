## Ticket SIL-1622 · La fiche d'une puce

Écris le record `Puce(String id, int frequence, int consommation)` (fréquence en MHz, consommation en mW).
L'enum `Categorie` est fourni : `Categorie.pour(frequence)` donne la catégorie de vente d'une fréquence.

- Une puce refuse les mesures impossibles, en levant `IllegalArgumentException` avec le message indiqué,
  dans cet ordre : un identifiant `null` ou vide (`identifiant vide`), une fréquence nulle ou négative
  (`fréquence invalide : <fréquence>`), une consommation nulle ou négative
  (`consommation invalide : <consommation>`).
- L'identifiant est **normalisé** : espaces retirés autour et lettres en majuscules (`" w12-0342 "` devient
  `"W12-0342"`). Deux puces aux mesures identiques dont les identifiants ne diffèrent que par la casse ou
  des espaces sont donc égales.
- `categorie()` : une puce qui consomme plus de `CONSOMMATION_MAX` (5000 mW) est au `REBUT` quelle que soit
  sa fréquence ; sinon, c'est la catégorie de sa fréquence.
- `efficacite()` : la fréquence par watt consommé (3000 MHz pour 1500 mW donnent `2000.0`).
