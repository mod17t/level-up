Parce que le programme est dans la même mémoire que les données, et qu'une instruction `ECRIRE` peut changer n'importe quel octet, y
compris celui de la prochaine instruction. Un programme décodé une fois pour toutes continuerait à exécuter l'ancienne version. Il y a
une seconde raison : au chargement, on ne sait pas quels octets seront exécutés. Un saut peut viser une adresse impaire, et le découpage
en instructions n'est alors plus le même. Seul `pc`, au moment du tour, dit ce qui est une instruction. Les vrais processeurs gardent des
instructions déjà décodées pour aller plus vite, et doivent justement surveiller les écritures dans ces octets.
