## Ticket SIL-1734 · Les programmes du banc

Un programme de test est une suite de paliers : les fréquences, en MHz, auxquelles le banc fait tourner une puce.
Chaque ajustement est noté avec son motif. L'équipe de nuit a décalé les paliers « pour un essai », et les trois
bancs qui partageaient ce programme ont été décalés. Impossible aussi de revenir en arrière : l'ancienne liste
n'existe plus.

La classe `Programme` de départ est fautive. Réécris-la pour qu'un programme soit une **valeur** : chaque ajustement
renvoie un autre programme, et aucun programme existant ne change.

### Un programme valide

`Programme.initial(nom, paliers)` crée un programme sans aucun ajustement. Il vérifie, dans cet ordre, et lève
`IllegalArgumentException` au premier défaut :

1. un nom `null` ou vide, espaces compris (`nom vide`) ;
2. une liste vide (`aucun palier`) ;
3. un palier nul ou négatif (`palier invalide : <palier>`, le premier de la liste qui pose problème) ;
4. des paliers qui ne sont pas strictement croissants (`paliers non croissants`).

`nom()` et `paliers()` les relisent. La liste rendue refuse toute modification (`UnsupportedOperationException`), et
modifier la liste donnée à `initial` ne change pas le programme. Cette liste n'est jamais `null` et ne contient pas de
`null` : les tests n'essaient pas ces cas.

### Les ajustements

- `decaler(ecart, motif)` ajoute `ecart` (positif ou négatif) à chaque palier.
- `ajouter(palier, motif)` insère un palier à sa place. S'il existe déjà : `palier déjà présent : <palier>`.
- `retirer(palier, motif)` retire un palier. S'il n'existe pas : `palier absent : <palier>`.

Un motif `null` ou vide (espaces compris) est refusé avant tout le reste (`motif vide`). Le programme obtenu respecte
les règles 2 et 3 ci-dessus, avec les mêmes messages : on ne peut pas retirer le dernier palier, ni descendre à 0.
Toutes ces erreurs sont des `IllegalArgumentException`.

### L'historique

- `historique()` renvoie les motifs des ajustements, du plus ancien au plus récent, dans une liste non modifiable.
- `version(n)` renvoie le programme tel qu'il était après ses `n` premiers ajustements, avec son historique d'alors.
  `version(0)` est le programme initial, et `version(historique().size())` le programme lui-même. Un autre `n`
  lève `IllegalArgumentException` (`version inconnue : <n>`).
- On peut ajuster une ancienne version : elle suit alors son propre chemin, sans toucher aux autres.

### L'égalité

Deux programmes sont égaux quand ils ont le même nom et les mêmes paliers. L'historique ne compte pas : décaler de 50,
puis de −50, redonne un programme égal au premier. Un programme sert de clé dans une `HashMap`.
