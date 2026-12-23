- **Première boucle** : la terminaison est juste (`lo < hi` garantit `mid < hi`), mais l'invariant « la réponse
  est dans `[lo, hi]` » est faux au départ quand aucun indice ne convient : la réponse n'est alors dans aucune
  case de la liste.
- **Correction** : partir de `hi = count($a)`. La case « après la fin » est un candidat qui signifie « aucun » :
  l'invariant devient vrai dès le départ, et le résultat `count($a)` se teste facilement.
- **Le compteur** : la quantité `count($events) - $m` ne diminue que dans une branche. Une seule branche qui ne
  la fait pas diminuer suffit à rendre la boucle infinie.
- La bonne remarque de revue nomme la cause, propose la correction **et** le test qui l'aurait détectée.
