## Ticket SIL-1722 · L'étape fausse

Avant d'accepter une classe, l'équipe relit sa preuve comme elle relit son code. Voici six preuves courtes : pour chacune, trouve
ce qui ne va pas. Certaines classes sont vraiment boguées, d'autres non, et une preuve peut être juste.

« La première étape fausse » est la première, dans l'ordre de lecture, qui ne découle pas des précédentes ni du code montré.
Les champs sont tous privés. `List.equals` compare les éléments un à un, dans l'ordre.
