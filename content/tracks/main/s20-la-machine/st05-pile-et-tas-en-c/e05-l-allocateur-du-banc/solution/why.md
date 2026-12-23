Parce que la taille est notée dans l'en-tête, à une distance fixe avant l'adresse rendue : l'allocateur la retrouve tout seul.
`free` fait la même chose. Cela évite à l'appelant de retenir la taille de chaque bloc, et de se tromper. Le prix : quelques octets
par bloc, et une règle stricte. Il faut rendre exactement l'adresse reçue : avec `p + 1`, l'allocateur lirait un en-tête
à un endroit où il n'y en a pas, et abîmerait la zone. C'est aussi pourquoi `free` n'accepte ni une adresse de la pile, ni le
milieu d'un bloc.
