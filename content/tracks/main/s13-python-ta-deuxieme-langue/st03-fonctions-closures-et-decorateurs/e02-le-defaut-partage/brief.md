- Une valeur par défaut est évaluée une seule fois, quand Python lit la `def`.
- Une fermeture lit les variables qu'elle capture au moment où elle est appelée.
- `nonlocal` permet de réaffecter une variable de la fonction englobante ; chaque appel de la fonction
  englobante crée de nouvelles variables.
- `*args` reçoit un tuple des positionnels en trop, `**kwargs` un dict des nommés en trop.
