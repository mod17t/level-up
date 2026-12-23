- Une liste dans une case se transforme en lignes d'une table d'association.
- Ce qui décrit l'agence va dans `agencies` ; le véhicule ne garde que la clé étrangère.
- Une association qui a une durée porte ses propres colonnes ; sa clé inclut `since` pour permettre plusieurs
  périodes.
- Les contraintes (`UNIQUE` sur la plaque, `CHECK` sur les litres) font respecter les règles par la base
  elle-même.
