- Les deux méthodes posent la même question dans deux bases : combien de divisions entières avant qu'il ne reste
  qu'un seul chiffre ? C'est ⌊log_base n⌋, plus le chiffre qui reste. Une méthode privée commune évite de
  l'écrire deux fois.
- Commencer le compteur à 1 règle le cas de 0 sans test particulier : la boucle ne tourne pas, et 0 compte bien un
  chiffre.
- Tout se fait en **entiers exacts** : `intdiv` ne s'arrondit jamais de travers. La boucle fait au plus 19 tours en
  base 10 et 63 en base 2, même pour `PHP_INT_MAX`.
- La version avec `log10` passe sur les petits nombres, mais 10¹⁵ − 1 et dix-huit 9 la mettent en défaut : le
  logarithme à virgule tombe pile sur l'entier suivant.
