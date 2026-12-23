## Le projet

Un jeu qui tient dans un terminal : un quiz sur tes films préférés, un pendu, un mini roguelike où l'on descend
des étages. Le langage est libre (PHP, Python, JavaScript…). Le but n'est pas le jeu : c'est de **regarder
travailler** un agent et d'apprendre à le **piloter**.

## Étapes

1. Crée un dossier vide, initialise un dépôt Git, puis lance `claude` dedans.
2. Décris le jeu en quelques phrases : les règles, ce qui s'affiche, comment on gagne.
3. Observe la boucle : Claude lit, propose une action (créer un fichier, lancer une commande), **attend ton
   accord**, l'exécute, regarde le résultat, recommence. Lis chaque action avant d'accepter.
4. Refuse au moins une fois (une commande que tu ne comprends pas, un fichier inutile) et dis à Claude quoi faire à
   la place.
5. Fais une modification que tu regrettes, puis reviens en arrière : appuie deux fois sur Échap (ou tape
   `/rewind`) et choisis le point de retour.
6. Joue. Note ce qui ne marche pas et demande une correction **précise** (« quand je tape une lettre déjà
   proposée, le jeu me retire une vie »), pas « ça marche pas ».

## Défi : trouve ce que l'IA a raté

Relis le code du jeu comme si un collègue te l'avait envoyé. Cherche : un cas non géré (saisie vide, majuscules),
une condition de victoire fausse, une fonction morte. Note ce que tu as trouvé dans tes notes de projet.

## Garde en tête

Claude écrit vite et avec assurance, même quand il se trompe. Tu restes l'auteur : si tu ne comprends pas une
ligne, demande-lui de l'expliquer avant de l'accepter.
