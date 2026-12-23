- **Moyenne.** B accepte tout ce que A acceptait, et répond pareil. L'inverse est faux : un appelant de B peut passer
  une liste vide, ce que A ne permet pas. B est plus fort.
- **Plus petite fréquence.** Un appelant de A peut compter sur l'exception (il l'attrape pour afficher « lot vide »),
  un appelant de B sur `-1`. Pour la liste vide, les réponses permises n'ont rien en commun : incomparables.
- **Consommation minimale.** Deux puces à 900 mW : A permet les deux, B une seule. Le contre-exemple doit être une
  réponse **permise** par A : renvoyer la puce à 1100 mW, A l'interdit aussi.
- **Rangement.** Le silence de B est une liberté : la méthode peut trier la liste reçue. Les appelants de A, eux,
  comptent sur une liste intacte. A est plus fort.
- **Recherche.** Avec B, un appelant peut passer une liste non triée, ce que A ne permet pas. Et pour `[5, 5]`, B permet
  l'indice `1`, que A interdit. Chaque contrat a un avantage : incomparables.
- **Mesure.** Si f = 3000, A permet de 2990 à 3010, B de 2998 à 3002 : tout ce que B permet, A le permet déjà. Le premier
  choix donne le bon argument et la mauvaise conclusion : c'est bien le plus précis qui remplace l'autre.
