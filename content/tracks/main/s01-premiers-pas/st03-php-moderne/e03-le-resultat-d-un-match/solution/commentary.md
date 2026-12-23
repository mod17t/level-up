`match (true)` exprime les trois situations dans l'ordre : plus de buts marqués, autant, sinon moins. Le `default`
couvre la défaite.

Pour les points, `match ($outcome)` compare l'enum **strictement** à chaque cas. Comme les trois cas sont listés,
ajouter un quatrième cas à l'enum (forfait, par exemple) ferait lever une `UnhandledMatchError` au lieu de renvoyer
silencieusement une valeur fausse : c'est exactement ce qu'on veut.

Le cas `0-0` est un nul comme les autres : `$scored === $conceded` le couvre sans traitement particulier.
