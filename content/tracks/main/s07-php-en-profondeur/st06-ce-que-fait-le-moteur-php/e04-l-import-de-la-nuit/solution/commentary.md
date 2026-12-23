**La mémoire.** L'import ne garde, par plaque, que deux nombres : le premier et le dernier kilométrage importés. Le
dernier sert à détecter le compteur qui recule, la différence donne la distance. Avec 300 véhicules, c'est 600
entiers, que le fichier fasse mille lignes ou dix millions. Garder la liste des relevés (ou un `OdometerLog` par
véhicule, qui copie son tableau à chaque ajout) ferait grossir la mémoire et le temps avec le fichier.

**L'ordre des contrôles** suit le ticket, et chaque motif suppose les précédents : on ne compare un kilométrage qu'une
fois sûr que c'est un entier. La méthode `reject` renvoie le motif ou `null` : une seule sortie par ligne, lisible
comme la liste du ticket.

**La date.** `createFromFormat` accepte trop de choses : le 30 février devient le 2 mars, sans erreur. Reformater la
date lue et comparer au texte d'origine détecte ces dates « corrigées ». Le `!` du format remet à zéro les champs
non fournis.

**Le dernier relevé importé.** Une ligne rejetée ne doit rien changer : la comparaison se fait avec le dernier
relevé **importé**, et c'est seulement après tous les contrôles qu'on met `$range` à jour.

**`iterable` et une seule passe** : la fonction accepte un tableau dans les tests et un générateur en production, et
ne parcourt l'entrée qu'une fois. Les rejets, eux, s'accumulent : sur un fichier très corrompu, on pourrait n'en
garder que les premiers et un compteur.
