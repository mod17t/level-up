- Le mot de passe ne passe jamais par l'application : seul le serveur d'identité le voit.
- Le `challenge` voyage dans l'URL, visible ; le `verifier` reste sur le téléphone jusqu'à l'étape 6, envoyé
  directement au serveur. Un code intercepté à l'étape 4 ne sert à rien sans lui.
- Le `state` lie la réponse à une demande que l'application a vraiment lancée.
- La `redirect_uri` est comparée exactement : sinon un attaquant ferait envoyer le code chez lui.
- L'`access_token` vit 5 minutes ; le `refresh_token` en obtient un nouveau ; l'`id_token` (OIDC) dit qui est
  connecté.
