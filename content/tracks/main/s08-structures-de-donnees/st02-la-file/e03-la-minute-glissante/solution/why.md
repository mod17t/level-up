Chaque horodatage entre une fois dans la file et en sort au plus une fois. Même si un appel en retire des milliers,
ces retraits ont été « payés » par les milliers d'appels qui les ont ajoutés : sur n appels, la boucle fait au
plus n tours au total, soit O(n) pour tout le flux.
