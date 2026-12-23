La jointure associait chaque plein d'un véhicule à chacune de ses réparations : avec 3 pleins et 2 réparations,
6 lignes, donc chaque plein compté deux fois et chaque réparation trois fois. Un véhicule sans réparation (ou
avec une seule) gardait des pleins justes, car le `LEFT JOIN` ne produisait alors qu'une ligne par plein : c'est
pour cela que l'erreur ne se voyait que sur certains véhicules.
