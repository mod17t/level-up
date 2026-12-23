Les flottants ne représentent pas exactement la plupart des décimaux : `0.1 + 0.2` vaut
`0.30000000000000004`. Arrondir à chaque addition accumule des erreurs d'arrondi, qui peuvent décaler le total
d'un centième sur un grand nombre de colis. En additionnant d'abord puis en arrondissant une fois, l'erreur
reste minuscule et l'arrondi ne sert qu'à l'affichage. Pour des montants d'argent, on irait plus loin : des
entiers (centimes) ou `decimal.Decimal`.
