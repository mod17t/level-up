Parce que `log10` calcule sur un nombre à virgule. Pour un entier juste sous une puissance de 10, comme
999 999 999 999 999, le vrai logarithme vaut 14,999 999 999 999 999 56… : il faudrait plus de 16 chiffres exacts
pour le distinguer de 15. Le résultat arrondi vaut exactement 15, la partie entière aussi, et on compte 16 chiffres
au lieu de 15. Les divisions entières, elles, ne perdent rien.
