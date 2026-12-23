Dans FlottO, la table `vehicles` ne contient pas le nom du conducteur, seulement son identifiant (`driver_id`) :
le nom vit dans la table `drivers`. On évite ainsi de recopier le nom dans chaque véhicule (et de devoir tout
corriger le jour où une conductrice change de nom).

Un même conducteur peut avoir **plusieurs** véhicules attitrés : une voiture et un utilitaire, par exemple.
