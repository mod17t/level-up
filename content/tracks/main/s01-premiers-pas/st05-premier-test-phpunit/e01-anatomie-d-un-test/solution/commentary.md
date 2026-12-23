L'appel à `Points::forMatch` est l'unique étape **Agir**. Les deux affectations préparent, l'assertion vérifie.

`assertSame(attendu, obtenu)` : l'attendu d'abord. L'ordre compte pour le message d'échec (« expected 1, got 0 »).
`assertSame` compare avec `===` : si le code renvoyait la chaîne `'1'`, le test échouerait, et c'est souhaitable.

Refaire le même nul 2-2 avec `assertEquals` ne teste rien de nouveau : cette assertion est seulement moins stricte. Le 0-0, lui, est un **cas limite** : un code qui écrirait
`if ($scored === $conceded && $scored > 0)` passerait le test 2-2 mais se tromperait sur 0-0.
