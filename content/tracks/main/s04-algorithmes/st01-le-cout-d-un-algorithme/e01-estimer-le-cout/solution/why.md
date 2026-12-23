Parce qu'elle est invisible : deux `foreach` imbriqués sautent aux yeux à la relecture, alors que `in_array`
ressemble à une simple vérification. Le code paraît linéaire, passe tous les tests sur de petits jeux de données,
et ne s'effondre qu'en production. Il faut connaître le coût des fonctions de la bibliothèque standard
(`in_array`, `array_search`, `array_unique`…) pour le voir.
