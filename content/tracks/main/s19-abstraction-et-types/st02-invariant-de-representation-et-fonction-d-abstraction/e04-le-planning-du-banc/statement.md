## Ticket SIL-1723 · Le planning du banc

`reserver` est démontrée, et pourtant des réservations se chevauchent encore : le coupable est ailleurs dans la classe. Complète
`Planning` pour que **chaque** méthode préserve l'invariant. Le record `Creneau(debut, fin)` est fourni : des minutes depuis
minuit, `debut` compris et `fin` exclue, avec `0 <= debut < fin <= 1440` ; toute autre valeur lève `IllegalArgumentException`.

L'invariant : la liste interne est triée et disjointe, chaque créneau finissant au plus tard au début de son voisin suivant. Deux
créneaux peuvent se toucher : `480-540` et `540-600`.

- `invariantRespecte(creneaux)`, statique et visible dans le paquetage, dit si une liste **quelconque** respecte cet invariant.
  Elle ne modifie pas la liste.
- `annuler(c)` retire le créneau réservé égal à `c` et renvoie `true`. Si aucun créneau réservé n'est égal à `c`, elle renvoie
  `false` et ne change rien.
- `changerFin(c, nouvelleFin)` remplace le créneau réservé `c` par un créneau de même début qui finit à `nouvelleFin`, plus tôt ou
  plus tard. Elle lève :
  - `IllegalArgumentException` (`créneau inconnu : 480-540`) si `c` n'est pas réservé ;
  - `IllegalArgumentException` si le nouveau créneau n'est pas valide (l'exception de `Creneau` convient) ;
  - `IllegalStateException` (`créneau occupé : 600-660`) si le nouveau créneau en chevauche un autre ; le message nomme le
    premier créneau gêné, dans l'ordre de la journée.

  Après un refus, le planning est exactement comme avant. Si plusieurs fautes se cumulent, laquelle est signalée n'est pas précisé.
- `premierLibre(duree)` renvoie, dans un `Optional`, le créneau de `duree` minutes qui commence le plus tôt possible dans la
  journée (de 0 à 1440) sans chevaucher aucune réservation, ou un `Optional` vide s'il n'y en a pas. Elle ne réserve rien. Une
  durée nulle ou négative lève `IllegalArgumentException` (`durée invalide : 0`).
- `creneaux()` renvoie les créneaux réservés dans l'ordre de la journée. La liste renvoyée refuse toute modification
  (`UnsupportedOperationException`) et ne change pas quand le planning change ensuite.

`reserver` et la méthode privée `occupe` sont déjà écrites. Avant de coder une méthode, dis-toi pourquoi elle préserve l'invariant.
