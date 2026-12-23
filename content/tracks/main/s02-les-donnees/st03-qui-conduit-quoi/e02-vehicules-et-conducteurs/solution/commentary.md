**La clé** : `v.driver_id` pointe vers `d.id`. La jointure interne écarte d'elle-même les véhicules de pool
(`driver_id` à `NULL`) : c'est exactement ce que demande le ticket, sans filtre supplémentaire.

**Le piège des deux `status`** : `drivers` a aussi une colonne `status`. Sans alias, `WHERE status = 'active'`
provoque une erreur « colonne ambiguë » ; avec le mauvais alias (`d.status`), tu filtres sur le conducteur au lieu
du véhicule, et le jeu « statuts croisés » le révèle.

**Le tri** : deux conducteurs portent le même nom dans le jeu « homonymes » ; le prénom les départage, puis
l'immatriculation départage les véhicules d'un même conducteur.
