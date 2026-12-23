## Pourquoi c'est important

Un ticket mal lu coûte plus cher qu'un bug : on code vite, mais la mauvaise chose. Avant d'écrire une ligne, un
développeur expérimenté range chaque phrase du ticket dans une case. Cette lecture prend cinq minutes et évite
souvent une journée de travail à refaire.

## Les quatre cases

Prenons un ticket d'une autre application, Scène (billetterie) :

> **SCN-40 · Limiter les billets par commande**
>
> Pour éviter la revente, un client ne peut pas acheter plus de 6 billets par commande pour un même concert.
> Le message d'erreur sera rédigé par l'équipe communication (SCN-41).

| Case | Question à se poser | Dans SCN-40 |
|---|---|---|
| **Besoin** | Quel problème réel, pour qui ? | Limiter la revente au marché noir |
| **Critères d'acceptation** | Qu'est-ce qui sera vérifié pour dire « c'est fait » ? | Au plus 6 billets par commande et par concert |
| **Hors périmètre** | Qu'est-ce qui est explicitement exclu ? | Le texte du message (SCN-41) |
| **Zones d'ombre** | Qu'est-ce que le ticket ne dit pas, et qui change le code ? | 6 billets exactement : accepté ? Deux commandes de 6 : autorisé ? |

Un **critère d'acceptation** est vérifiable : on peut écrire un test qui passe ou échoue. « Le client est content »
n'en est pas un ; « une commande de 7 billets est refusée » en est un.

## Trouver les zones d'ombre

Passe chaque phrase du ticket au crible de quatre questions :

1. **Les limites** : que se passe-t-il à 0, à la valeur maximale, juste au-dessus ?
2. **Les répétitions** : et si l'action est faite deux fois ? Par la même personne ?
3. **Les états** : et si l'objet est dans un autre état (annulé, complet, fermé, déjà payé) ?
4. **Les égalités** : quand on trie ou on départage, que se passe-t-il à égalité ?

Ne garde que les questions **dont la réponse change le code**. « De quelle couleur est le bouton ? » ne change
rien à ta logique ; « 6 est-il inclus ? » change une comparaison.

## Le piège

Choisir soi-même une règle quand le ticket est muet. Ton choix peut sembler évident ; il peut aussi contredire ce
que le métier attend. Une question posée tôt coûte un message ; une règle inventée coûte une correction en
production.
