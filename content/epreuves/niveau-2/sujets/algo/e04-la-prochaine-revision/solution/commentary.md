**Le multiple suivant** : `intdiv($km, $intervalle)` compte les révisions déjà passées ; la prochaine est la suivante.
À 30 000 km pile, le quotient vaut 2 et la prochaine révision est la troisième, à 45 000 km. `ceil($km / $intervalle)`
se trompe justement sur les multiples exacts (et sur 0).

**Une inégalité, pas une boucle** : on cherche le plus petit entier d tel que `km + d × kmParJour ≥ prochaine`, soit
`d ≥ reste / kmParJour`. C'est une division arrondie vers le haut, `intdiv(reste + kmParJour − 1, kmParJour)` en
entiers. Avancer jour par jour donnerait la bonne réponse, mais jusqu'à 10¹⁵ tours de boucle.

**Vérifier la réponse** : 4 jours à 300 km mènent de 29 000 à 30 200 ≥ 30 000, et 3 jours seulement à 29 900.
