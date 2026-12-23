Parce que l'historique en dépend : les amendes, les coûts, les trajets et les contrats passés référencent ce
véhicule. Le supprimer casserait ces liens (ou les supprimerait en cascade) et fausserait tous les rapports sur les
périodes où il roulait. On change son statut en `sold`, et chaque requête sur le parc actuel filtre ce statut.
