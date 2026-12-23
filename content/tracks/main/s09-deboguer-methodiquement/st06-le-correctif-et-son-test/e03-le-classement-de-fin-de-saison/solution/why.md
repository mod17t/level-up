Forfait : le champ `forfeit` était ignoré (test : un forfait saisi 0-0 doit donner 3 points à l'adversaire).
Match rejoué : les matchs étaient ajoutés au lieu d'être indexés par id (test : deux matchs de même id, seul le
second compte). Équipe sans match : le tableau était construit à partir des matchs (test : une équipe inscrite
sans match apparaît). Buts à l'extérieur : les buts étaient passés du point de vue de l'équipe à domicile (test :
une victoire à l'extérieur).
