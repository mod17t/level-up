- **Le bac.** Les étapes 2 et 3 sont une hérédité correcte, mais sans base elle ne démontre rien : `new Bac(5, 3)`, puis
  `ajouter()`, donne 6 plaquettes dans un bac de 3. Le constructeur doit refuser ses arguments impossibles.
- **Le relevé.** L'étape 2 est l'hypothèse, au bon moment. L'étape 3 dit la même chose **après** l'appel, sans raison :
  ajouter 3200 puis 3000 donne `[3200, 3000]`. L'étape 4 s'appuie sur elle, et l'erreur se propage.
- **Le planning.** L'étape 4 est vraie : l'appel lui-même ne change rien. Mais ensuite, `planning.creneaux().add(…)` modifie
  la liste interne sans passer par aucune méthode démontrée. Le champ est privé, pas l'objet qu'il désigne.
- **Le cumul.** Ajouter -5 à un cumul vide lève l'exception, mais `total` vaut déjà -5 pour une liste vide. Un écart au milieu
  d'une méthode est permis tant qu'il est réparé avant la sortie ; ici, l'une des deux sorties ne le répare pas. Vérifier
  `m` en premier suffit.
- **Le déplacement.** Deux appels qui préservent l'invariant, l'un après l'autre, le préservent. Si `reserver` refuse, la liste
  est toujours triée et disjointe : l'invariant tient. Mais l'ancien créneau a disparu, et l'appelant ne s'y attend sûrement
  pas : c'est au **contrat** de dire ce que devient le planning après un refus.
- **L'ensemble.** De « listes égales, donc mêmes ensembles », on ne tire pas la réciproque : c'est l'erreur de logique de la
  saison 14. Deux remèdes : garder la liste triée (une seule écriture par ensemble), ou comparer les ensembles.
