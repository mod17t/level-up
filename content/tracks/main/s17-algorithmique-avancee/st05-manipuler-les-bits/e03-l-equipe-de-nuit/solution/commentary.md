- `noms` refuse d'abord ce qui ne peut pas être un masque de droits : un négatif (une infinité de 1 à gauche
  en Python), ou un bit au-delà du dernier droit (`m >> len(DROITS)` non nul).
- Une équipe est un masque de robots, de `0` à `2^n - 1`. Son union de droits se calcule à partir d'une
  équipe déjà vue : la même sans son robot de plus petit numéro (`equipe ^ bas`), plus petite donc déjà
  calculée. Chaque union coûte O(1) : 65 536 équipes pour 16 robots.
- L'équipe couvre la mission quand les droits exigés sont inclus dans son union ; on garde celle qui a le
  moins de bits à 1.
- Prendre d'abord le robot le plus riche en droits est un glouton, et il peut demander un robot de trop : le
  test « le plus riche ne suffit pas » le montre.
