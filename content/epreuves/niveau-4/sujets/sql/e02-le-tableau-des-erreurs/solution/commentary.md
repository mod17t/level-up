**Une fonction sur la colonne** : `YEAR(created_at)` doit être calculé pour chaque ligne avant d'être comparé ;
l'arbre de `idx_created`, rangé par date complète, ne peut pas servir. C'est pour cela que l'index n'est même pas
candidat.

**rows × filtered** : `rows` estime les lignes lues par la méthode d'accès (ici, tout le projet 42 via son index) ;
`filtered` le pourcentage qui survit aux autres conditions. 1 % de 1 840 000 : environ 18 400 lignes utiles pour
près de deux millions lues.

**La plage** : une borne inférieure incluse et une borne supérieure exclue. `BETWEEN … '2027-12-31'` s'arrête au
31 décembre à minuit pile, et perd toute la journée du 31 si la colonne contient une heure.

**L'ordre des colonnes** : d'abord les colonnes comparées par égalité (dans n'importe quel ordre entre elles), puis
la colonne de plage. Placée avant, la plage arrête l'utilisation des colonnes suivantes : `(project_id, created_at,
level)` lit toutes les lignes de l'année du projet, tous niveaux confondus. Trois index séparés ne se combinent
qu'exceptionnellement.

**Ce qui reste** : regrouper et trier sur un agrégat se fait forcément après la lecture. Le problème n'était pas ces
mots dans Extra, mais le nombre de lignes concernées. Ajouter `service` à la fin de l'index le rend couvrant
(« Using index ») : plus aucune lecture de la table.

**Mesurer** : EXPLAIN n'est qu'une estimation ; EXPLAIN ANALYZE exécute et donne les temps et les lignes réels.
