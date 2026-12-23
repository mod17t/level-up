Pour `reserve(2)` : `début ` et `ok ` s'affichent, puis le `return` prépare la valeur `'réservé'`… mais le `finally`
s'exécute **avant** que la fonction rende la main, et affiche `fin` avec son retour à la ligne. Ce n'est qu'ensuite
que l'`echo` de l'appelant affiche `réservé`.

Pour `reserve(6)` : `début `, puis l'exception saute directement au `catch` (`ok ` n'est jamais affiché), qui
affiche `refus:limite `, prépare `'refusé'`, puis le `finally` affiche `fin`.

À retenir : la sortie du `finally` apparaît **avant** la valeur renvoyée, parce que l'appelant n'affiche cette valeur
qu'une fois la fonction terminée.
