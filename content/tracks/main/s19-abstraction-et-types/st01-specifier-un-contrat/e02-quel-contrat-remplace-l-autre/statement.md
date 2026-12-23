## Ticket SIL-1711 · Quel contrat remplace l'autre

L'équipe veut réunir plusieurs méthodes presque identiques, écrites par des services différents. Avant d'en supprimer
une, il faut savoir si celle qui reste peut prendre sa place **sans que les appelants s'en aperçoivent**.

Pour chaque question, compare les deux contrats A et B, et rien d'autre : tu ne sais pas comment les méthodes sont
écrites. « A peut remplacer B » veut dire : tout appel permis par B l'est encore par A, et toute réponse permise par A
l'était déjà par B. Toutes les listes contiennent des puces ou des fréquences valides, jamais `null`.
