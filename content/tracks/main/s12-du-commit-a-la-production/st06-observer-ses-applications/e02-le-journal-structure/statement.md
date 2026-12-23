## Ticket FLO-1101 · Le journal structuré

`JsonLogger` écrit une ligne JSON par événement dans un flux. Le code de départ gère les niveaux et
`withContext`. Complète-le pour qu'il respecte toutes ces règles :

1. Chaque ligne commence par `ts`, `level`, `msg`, puis le contexte de `withContext`, puis celui de l'appel (qui
   l'emporte en cas de même clé). Une ligne se termine par `\n` ; JSON sans échappement des accents ni des `/`.
2. `ts` est l'heure de l'horloge **en UTC**, au format `2027-03-14T10:00:02Z`.
3. Les événements sous le niveau minimal ne sont pas écrits ; un niveau inconnu lève une
   `InvalidArgumentException`.
4. Un champ du contexte nommé `ts`, `level` ou `msg` ne remplace pas le champ de base : il est écrit sous le nom
   `ts_`, `level_` ou `msg_`.
5. Masquage : la valeur de tout champ dont le nom, en minuscules, vaut `password`, `token`, `authorization` ou
   `secret`, ou se termine par `_password` ou `_token`, est remplacée par `[masqué]`, à toute profondeur.
6. Un champ dont la valeur est une exception (`Throwable`) devient `{"class":"…","message":"…"}`.
