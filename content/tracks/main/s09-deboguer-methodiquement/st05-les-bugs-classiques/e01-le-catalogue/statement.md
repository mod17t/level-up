## Exemple commenté : le catalogue

Le rapport : « La cagnotte de 100 € a été partagée entre les trois premiers : 33,33 € chacun. Il manque un centime,
et l'équipe classée 4e a reçu un virement de 0 €. »

Le catalogue donne deux hypothèses, une par symptôme :

- **un centime manque** → arrondis. Le code calcule `round(100 * 1 / 3, 2)` pour chaque part : trois arrondis par
  défaut, la somme fait 99,99 €.
- **une équipe de trop** → bornes. La boucle est `for ($i = 0; $i <= $places; $i++)` : quatre tours pour trois
  places.

Chaque hypothèse est vérifiée par un test minimal (trois parts égales, trois places et quatre équipes) avant d'être
corrigée. Explique la démarche.
