## Exemple commenté : le flux par code

L'application mobile de Scène se connecte via le serveur d'identité `id.scene.example`. Les échanges :

```
1. verifier  = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"        (aléatoire, gardé sur le téléphone)
   challenge = base64url(sha256(verifier)) = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM"

2. GET https://id.scene.example/authorize?response_type=code&client_id=scene-mobile
       &redirect_uri=scene://callback&scope=openid%20orders&state=x81kq
       &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256

3. (l'utilisateur se connecte sur id.scene.example)

4. 302 Location: scene://callback?code=SplxlOBeZQQYbYS6WxSbIA&state=x81kq

5. l'application vérifie que state vaut bien x81kq

6. POST https://id.scene.example/token
   grant_type=authorization_code&code=SplxlOBeZQQYbYS6WxSbIA&redirect_uri=scene://callback
   &client_id=scene-mobile&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk

7. 200 {"access_token": "eyJ…", "refresh_token": "…", "id_token": "eyJ…", "expires_in": 300}
```

Explique le flux.
