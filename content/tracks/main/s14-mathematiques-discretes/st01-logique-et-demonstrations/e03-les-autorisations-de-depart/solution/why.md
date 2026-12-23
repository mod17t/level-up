Une prémisse d'une règle n'est décomptée qu'au moment où son fait devient connu, et un fait ne devient connu
qu'une fois (il entre alors dans la file, puis en sort une seule fois). Chaque couple (règle, prémisse) est
donc traité au plus une fois à la construction de l'index et une fois au décompte : le total est proportionnel
à la taille des règles. L'ordre des règles ne change que l'ordre des déductions, pas leur nombre. La version qui
repasse sur toutes les règles, elle, relit à chaque passage des règles qui n'ont pas changé.
