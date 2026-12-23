- **Ordre** : un parcours en largeur depuis 0 donne le parent de chaque carrefour et un ordre où chacun précède
  ses enfants ; on le traite à l'envers. Pas de récursion : une avenue de cent mille carrefours passerait sinon
  la limite de profondeur.
- **Trois états** par carrefour v, tout le dessous de v étant surveillé :
  - `pose[v] = couts[v] + Σ min(pose[e], couvert[e], attend[e])` : la borne de v surveille ses enfants, qui
    peuvent donc attendre ;
  - `couvert[v] = Σ min(pose[e], couvert[e]) + min sur e de (pose[e] − min(pose[e], couvert[e]))` : chaque
    enfant se débrouille sans v, et l'on force une borne chez l'enfant où c'est le moins cher (le surcoût est
    nul si un enfant préfère déjà en porter une) ; impossible pour une impasse ;
  - `attend[v] = Σ couvert[e]` : ni v ni ses enfants n'ont de borne, et chaque enfant doit être surveillé par
    ses propres enfants.
- **Réponse** : la racine n'a pas de parent, elle ne peut pas attendre : `min(pose[0], couvert[0])`.
- **Coût** : O(n). Placer des bornes aux voisins des impasses est optimal quand tous les coûts sont égaux, pas
  sinon (deux bouts à 1 et un milieu à 10).
