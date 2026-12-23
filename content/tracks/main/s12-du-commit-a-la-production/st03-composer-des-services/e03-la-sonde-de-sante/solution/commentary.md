- Chaque vérification est encadrée par deux lectures de l'horloge et un `try`/`catch (Throwable)` : une
  exception comme une `Error` PHP devient un simple `échec`, et la boucle continue.
- Deux drapeaux suffisent pour l'état global : un indispensable en échec, un facultatif en échec.
- Le corps ne contient que des états fixes ; le message de l'exception n'en sort jamais.
- `ksort` avant `json_encode` donne un corps stable, facile à comparer et à surveiller.
- Un tableau vide s’encoderait `[]` ; le transtypage `(object)` donne toujours un objet JSON, `{}` quand il est vide.
