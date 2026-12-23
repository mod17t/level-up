Le compteur de lignes avance **avant** tout `continue` : les lignes sautées comptent dans la numérotation, ce qui
permet de retrouver la ligne fautive dans le fichier d'origine.

`yield $number => new Reading(...)` produit le relevé immédiatement : rien n'est accumulé. Le test « paresse » le
vérifie avec un flux qui compte ce qu'on lui demande ; le test du million vérifie que la mémoire ne grossit pas.

`ctype_digit` refuse d'un coup le signe moins, la virgule, le point et la chaîne vide (en PHP 8,
`ctype_digit('')` vaut `false`). Une conversion `(int)` seule aurait transformé `'12.5'` en 12 et `''` en 0 sans
rien dire.

L'exception arrive au moment où la ligne fautive est lue : les relevés précédents ont déjà été produits. Pour un
import, c'est voulu : on sait jusqu'où on est allé.
