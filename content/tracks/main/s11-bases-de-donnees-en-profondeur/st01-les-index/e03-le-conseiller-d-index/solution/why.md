Toutes les lignes retenues ont la même valeur pour cette colonne : trier sur elle ne déplace aucune ligne. Dans
l'index, ces lignes forment un bloc contigu, rangé par les colonnes suivantes. MySQL peut donc ignorer la colonne
fixée, qu'elle apparaisse dans l'`ORDER BY` ou entre deux colonnes de l'index.
