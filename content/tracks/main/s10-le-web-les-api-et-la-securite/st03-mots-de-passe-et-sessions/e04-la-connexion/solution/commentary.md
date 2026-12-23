Chaque point de l'audit, avec ce qui pouvait mal tourner :

- **MD5** : `==` comparait l'ancien hachage avec conversion numérique (deux « 0e… » différents passaient).
  `hash_equals` compare les chaînes. Le motif `^[0-9a-f]{32}\z` ne reconnaît que les anciens hachages.
- **Migration** : à la connexion réussie, et seulement là, on refait le hachage : MD5, ou coût dépassé. Un échec
  ne réécrit rien.
- **Compte inconnu** : on vérifie le mot de passe contre un hachage factice. Le message était déjà le même (`null`),
  il fallait aussi le même **temps**.
- **Limite d'essais** : une liste d'instants d'échec par adresse, filtrée à chaque tentative (fenêtre glissante).
  Le refus se fait **avant** toute recherche et toute vérification : il ne coûte rien et ne révèle rien. Il
  s'applique aussi aux adresses inconnues, sinon la limite elle-même trahirait l'existence du compte.
- **Adresse nettoyée** avant tout, sinon `LIN@exemple` aurait son propre compteur d'échecs.

En production, les compteurs vivent dans un stockage partagé (Redis), et l'on limite aussi par adresse IP.
