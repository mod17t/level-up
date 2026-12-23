## Ticket VOL-1400 · L'optimiseur de la nuit

Volta réunit dans `optimiseur.py` trois décisions que l'équipe prend chaque nuit. Pour chacune, à toi de
choisir la méthode, et de la justifier.

### Les jetons de recharge

Les bornes acceptent des jetons de plusieurs valeurs (une liste d'entiers strictement positifs, tous
différents), disponibles en quantité illimitée.

- **`rendre_jetons(montant, valeurs)`** : un dict `{valeur: quantité}` qui paie **exactement** `montant` avec le
  moins de jetons possible (seules les valeurs utilisées y figurent) ; `{}` pour un montant nul ; `None` si
  c'est impossible. S'il y a plusieurs façons optimales, n'importe laquelle convient.
- **`premier_contre_exemple(valeurs, limite)`** : le répartiteur actuel paie toujours avec le plus gros jeton
  qui ne dépasse pas ce qu'il reste à payer, et recommence. Renvoie le plus petit montant entre 1 et `limite`
  pour lequel cette règle ne trouve pas le plus petit nombre de jetons (parce qu'elle en utilise plus, ou
  parce qu'elle bloque alors qu'un paiement existe) ; `None` s'il n'y en a pas. Les montants impossibles ne
  comptent pas.

Les montants et les limites vont jusqu'à 20 000, avec au plus une dizaine de valeurs.

### Les tournées équilibrées

`demandes` est la liste des quantités à livrer aux arrêts d'une rue, dans l'ordre de la rue. On la découpe en
**tournées consécutives** (chaque tournée prend les arrêts suivants), sans dépasser la `capacite` du robot.
Une tournée de charge `c` laisse `capacite - c` de place vide, et l'équipe veut éviter les robots à moitié
vides : la **pénalité** d'un découpage est la somme des carrés des places vides de ses tournées.

- **`tournees_equilibrees(demandes, capacite)`** : `(penalite, tournees)`, un découpage de pénalité minimale,
  `tournees` étant la liste des tournées, chacune la liste de ses demandes. `ValueError` si une demande est
  nulle, négative ou plus grande que la capacité. S'il y a plusieurs découpages optimaux, n'importe lequel
  convient.

Jusqu'à 2000 demandes et une capacité de 1000. Aucune liste reçue ne doit être modifiée.
