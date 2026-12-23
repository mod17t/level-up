- Avec chaque code, on garde **tout ce qui sera vérifié** à l'échange : client, `redirect_uri`, challenge,
  utilisateur, instant.
- Le code est retiré **avant** les vérifications : une tentative ratée le consomme aussi. Un attaquant qui a volé
  le code n'a qu'un essai, et se fait refuser faute de `verifier`.
- Une seconde présentation d'un code **déjà échangé** est le signe d'un vol : le jeton émis est révoqué. D'où la
  table `code ⇒ jeton`.
- Toutes les comparaisons sont exactes : `redirect_uri` caractère pour caractère (un préfixe accepté laisserait
  passer `scene://callback.evil`), challenge avec `hash_equals`, méthode `S256` seule (avec `plain`, le challenge
  est le verifier : l'intercepter suffit).
- Le message d'erreur est le même (`invalid_grant`) pour toutes les causes d'échec à l'échange : il n'aide pas un
  attaquant à affiner ses essais.
