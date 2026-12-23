- Le `verifier` est tiré **avant** tout, car son empreinte part dans la première requête.
- Le `state` est vérifié **avant** l'échange : une réponse qui ne correspond à aucune demande est ignorée.
- Pièges : le mot de passe ne passe jamais par l'application ; un jeton dans l'URL finit dans l'historique et les
  journaux (c'était le flux « implicite », abandonné) ; le `verifier` dans l'URL de départ annulerait PKCE.
