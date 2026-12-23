## Ticket VOL-1533 · L'autocomplétion des adresses

Les opérateurs tapent le début d'une adresse et attendent les premières propositions à chaque touche.
`annuaire.py` range les adresses dans un trie : chaque nœud est un dict `{"enfants": {...}, "fin": bool,
"passages": int}`, où `passages` compte les adresses rangées qui passent par ce nœud. `ajouter`, `compter` et
`noeuds` sont écrits. Complète :

- **`suggestions(prefixe, k)`** : les `k` premières adresses, dans l'ordre de tri des chaînes Python, parmi
  celles qui commencent par `prefixe` (moins s'il y en a moins). Le préfixe lui-même en fait partie s'il est
  une adresse rangée.
- **`retirer(adresse)`** : retire l'adresse et renvoie `True`, ou renvoie `False` si elle n'était pas rangée
  (rien ne change alors). Les nœuds qui ne mènent plus à aucune adresse disparaissent.

L'annuaire peut contenir des dizaines de milliers d'adresses sous un même préfixe, et les opérateurs
attendent une réponse à chaque touche : `suggestions` ne doit parcourir que ce qui est nécessaire.
