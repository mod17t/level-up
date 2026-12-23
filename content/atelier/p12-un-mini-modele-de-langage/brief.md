## Le projet

Avant d'utiliser des modèles locaux, tu en **construis** un, minuscule : il apprend une liste de noms de groupes
de musique (inventés ou réels, une centaine suffit) et en invente de nouveaux. Pas de bibliothèque d'IA : des
tableaux et des probabilités.

## Étapes

1. Découpe chaque nom en caractères, avec un marqueur de début et de fin : ce sont tes **tokens**.
2. Compte, pour chaque caractère, quels caractères le suivent et combien de fois. Divise : tu obtiens la
   probabilité du **prochain token**.
3. Génère : pars du début, tire le caractère suivant selon ces probabilités, recommence jusqu'au marqueur de fin.
4. Ajoute la **température** : élève les probabilités à la puissance 1/T avant de les renormaliser. Essaie 0,2,
   1 et 2.
5. Améliore le contexte : deux caractères précédents au lieu d'un. Puis lis comment l'**attention** permet à un
   transformer de regarder tout le contexte, et fais-en un schéma.

## Défi : trouve ce que l'IA a raté

Demande à Claude d'expliquer l'attention. Puis vérifie son explication sur un exemple que tu calcules toi-même
(trois tokens, des poids que tu choisis). Son explication tient-elle sur ton exemple ?
