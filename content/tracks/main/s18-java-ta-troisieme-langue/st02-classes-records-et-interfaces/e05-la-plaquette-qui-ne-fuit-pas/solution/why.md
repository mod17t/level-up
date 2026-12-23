`final` porte sur la **référence** : le champ désignera toujours la même liste, mais rien n'empêche de modifier
cette liste. Si `puces()` la renvoie telle quelle, n'importe quel appelant peut écrire
`plaquette.puces().add(…)` et dépasser la capacité ou créer un doublon, sans passer par `ajouter` et ses
vérifications. Les invariants ne tiennent que si **tout** changement passe par les méthodes de la classe :
c'est pour cela qu'on ne laisse jamais sortir un objet modifiable de l'état interne, et qu'on renvoie une
copie que personne ne peut changer.
