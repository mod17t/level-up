Prolonger une phase de recharge par un relevé exige de connaître le **dernier** relevé de cette phase : c'est
lui qui doit être plus petit, et c'est l'écart avec lui qui doit rester sous la limite. En définissant chaque
case comme « la meilleure phase qui se termine par ce relevé », ce dernier élément est connu, et la case se
calcule à partir de toutes les cases précédentes.

La contrainte d'écart ne change que la condition qui autorise un prolongement. La somme ne change que la valeur
optimisée : une phase d'un seul relevé vaut ce relevé, et un prolongement ajoute sa valeur au lieu de 1. Dans
les deux cas, la réponse est le meilleur de toutes les cases, puisque la meilleure phase peut se terminer
n'importe où.
