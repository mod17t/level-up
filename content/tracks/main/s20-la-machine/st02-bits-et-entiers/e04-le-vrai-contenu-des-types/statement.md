## Ticket SIL-1823 · Le vrai contenu des types

Un outil du P8 affiche des nombres absurdes, et l'équipe soupçonne les conversions. Elle a réuni les cas douteux dans un
seul programme. gcc avertit deux fois en le compilant ; ici, c'est voulu, et rien n'y est indéfini : ces lignes ont une
seule réponse avec gcc.

Écris la sortie exacte de ce programme, une ligne par `printf`. Prends un brouillon : écris les bits quand c'est utile.
`4294967295` est le plus grand `uint32_t`.
