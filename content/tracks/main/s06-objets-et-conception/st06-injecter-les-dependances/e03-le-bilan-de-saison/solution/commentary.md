- **Code sans tests** : les tests de caractérisation d'abord (saison 5), sinon tu ne sais pas ce que tu casses.
- **Invariant** : une demande invalide lève une exception (étape 1). Un `false` silencieux se perd.
- **50 000 adresses** : `in_array` parcourt toute la liste à chaque appel ; un tableau indexé répond en temps
  constant (saison 4).
- **Recherche** : seule une requête préparée garde la saisie à l'état de donnée (saison 2).
- **Panne de la banque** : on n'attrape que ce qu'on sait traiter (étape 3).
- **Types stricts** : pas de conversion silencieuse (saison 1).
- **Horloge et fichiers** : on injecte ce qui touche le monde extérieur (étape 6).
