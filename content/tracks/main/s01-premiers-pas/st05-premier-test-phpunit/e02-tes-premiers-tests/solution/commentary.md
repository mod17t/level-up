Un test par règle (victoire, nul, défaite), plus les **cas limites** : le 0-0, le total sur plusieurs matchs et le
total sans match.

- « Un nul rapporte 0 point » est attrapé par n'importe quel test de nul.
- « Un 0-0 compte comme une défaite » n'est attrapé que par un test **sur 0-0** : un nul 2-2 ne suffit pas.
- « Le total oublie le dernier match » est le plus sournois. Avec `[[2, 1], [0, 0], [3, 2], [0, 4]]`, le dernier
  match est une défaite : il vaut 0 point, l'oublier ne change rien, et le mutant passe. Il faut un dernier match
  qui **compte** : ici `[3, 2]`, une victoire, en dernière position (7 points attendus, 4 avec le mutant).

Leçon : un test vaut par les bugs qu'il attrape, pas par son nombre. Choisir ses données de test, c'est se demander
« quelle erreur ce test détecterait-il ? ».
