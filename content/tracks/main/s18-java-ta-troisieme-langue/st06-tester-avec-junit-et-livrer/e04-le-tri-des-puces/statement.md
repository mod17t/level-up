## Ticket SIL-1600 · Le tri des puces

Une personne relit chaque soir le journal du banc et décide du sort de chaque puce. Écris le tri automatique,
`TriDesPuces.trier(lignes, temperatureMax)`. Sont fournis : le record `Puce` et l'enum `Categorie` de la
saison, le record `Rapport` et l'exception vérifiée `JournalIllisibleException`.

### Le journal

Chaque ligne décrit une mesure : `identifiant;fréquence;consommation;température`, par exemple
`W12-0342;3250;1400;71` (MHz, mW, °C).

1. Les lignes vides ou faites d'espaces sont ignorées. Les espaces autour de chaque champ sont tolérés.
2. Une ligne est **invalide** si elle n'a pas exactement quatre champs, si un nombre n'est pas un entier, ou
   si le record `Puce` refuse la mesure. Les lignes sont numérotées à partir de 1, lignes vides comprises.
3. Si plus de 10 % des lignes non vides sont invalides (strictement plus), le journal est trop abîmé :
   `trier` lève `JournalIllisibleException` avec le nombre de lignes invalides et le nombre de lignes non
   vides.
4. Une puce peut être mesurée plusieurs fois (identifiants égaux une fois normalisés) : seule sa **dernière**
   mesure valide compte.

### Le classement

5. Une puce dont la température dépasse `temperatureMax` (strictement) est au `REBUT` ; sinon, sa catégorie
   est celle que donne `Puce.categorie()`.
6. Le `Rapport` contient :
   - `parCategorie` : **toutes** les catégories, dans l'ordre de l'enum, chacune avec les identifiants de ses
     puces triés par ordre alphabétique ;
   - `lignesInvalides` : les numéros des lignes invalides, par ordre croissant ;
   - `podium` : les identifiants des trois meilleures puces `PREMIUM` (au plus), de la meilleure à la moins
     bonne : la plus haute fréquence, puis la plus faible consommation, puis le plus petit identifiant ;
   - `rendement` : le pourcentage de puces (distinctes) qui ne sont pas au `REBUT`, arrondi au dixième ; `0.0`
     s'il n'y a aucune puce.
7. Les listes et la map du rapport ne doivent pas pouvoir être modifiées.

Un journal peut compter plusieurs centaines de milliers de lignes.
