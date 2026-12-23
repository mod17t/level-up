Effacer les versions écoulées depuis, ce serait perdre ce que le registre doit garder : les puces triées pendant
cette période l'ont été avec ces règles, et un client peut contester l'un de ces tris. Le registre raconte ce qui
s'est passé, y compris les erreurs ; rétablir est un événement de plus, avec son propre numéro. C'est aussi ce qui
garde l'invariant simple : on ajoute à la fin, on ne change et on ne retire jamais rien, donc un numéro déjà donné
désigne toujours le même contenu. Et cela ne coûte rien : la nouvelle version désigne le même dictionnaire que
l'ancienne, sans créer un seul nœud. C'est le choix que fait `git revert`, qui ajoute un commit au lieu de réécrire
l'histoire.
