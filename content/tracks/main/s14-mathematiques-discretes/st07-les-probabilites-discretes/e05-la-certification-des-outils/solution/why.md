Suppose qu'une répartition valide existe. Chaque pas de la boucle relie deux robots incompatibles, donc change
d'équipe. Par récurrence sur le nombre de pas, le robot atteint après k pas est dans l'équipe du départ si k est
pair, dans l'autre si k est impair. La boucle revient au robot de départ après un nombre impair de pas : il
serait donc dans l'autre équipe que lui-même, ce qui est absurde. Aucune répartition n'existe. Le raisonnement
n'utilise jamais le fait que les robots de la boucle sont distincts : une boucle qui repasse par un robot est une
preuve tout aussi valable, et le vérificateur ne doit pas la refuser.
