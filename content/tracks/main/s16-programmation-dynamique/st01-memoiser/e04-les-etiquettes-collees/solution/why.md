Après un premier code, il reste à lire la fin de l'étiquette ; elle est entièrement décrite par la position où
elle commence. Une étiquette de `n` caractères n'a donc que `n + 1` sous-problèmes.

Sans mémoïsation, chaque façon d'arriver à une position relance toute la lecture de la fin. Avec des codes qui
se chevauchent, le nombre de façons d'arriver à une position grandit exponentiellement (plus de deux millions
pour 22 `a` lus avec tous les codes de `a`) : la version naïve fait autant de travail qu'il y a de lectures,
alors que la version mémoïsée lit chaque fin une seule fois.
