**Trier, puis balayer.** Une fois les règles triées par début, on les range en **groupes** : une règle rejoint le
groupe en cours si elle commence avant `$groupEnd`, la fin la plus tardive du groupe. Sinon, plus aucune règle
déjà vue ne court encore : un nouveau groupe commence.

**Pourquoi c'est juste.** Dans un groupe d'au moins deux règles, chacune chevauche une autre : une règle qui
rejoint le groupe chevauche celle qui porte `$groupEnd` (commencée avant elle, finie après son début), et la
première règle du groupe est chevauchée par la deuxième. À l'inverse, une règle seule dans son groupe ne chevauche
rien : celles d'avant sont finies, celles d'après commencent après sa fin.

**Les bornes.** `>=` dans le test de nouveau groupe : une règle qui commence pile à la fin du groupe le touche
sans le chevaucher (fin exclue).

**Le coût.** Le tri coûte O(n log n), le balayage O(n). Comparer toutes les paires, c'est 1,25 milliard de
comparaisons pour 50 000 règles : le test caché de volume l'interdit.

**Une erreur fréquente.** Ne comparer chaque règle qu'à la **précédente** dans l'ordre trié : une règle longue
(`[0, 1440)`, toute la journée) chevauche des règles bien plus loin dans la liste. Le test caché « une règle
couvre toute la journée » le vérifie.
