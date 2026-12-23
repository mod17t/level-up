## Ticket VOL-1524 · Le minimum qui ment

Les robots du centre de tri se rechargent à une rangée de bornes. `bornes.py` garde le niveau de chaque
borne dans un arbre de segments, pour que le superviseur trouve vite le niveau le plus bas d'une rangée. Le
code a été écrit à la hâte et l'équipe a reçu trois signalements :

1. « Juste après le démarrage, le niveau le plus bas de **toutes** les bornes est faux ; il se corrige tout
   seul après quelques mises à jour. »
2. « Quand une borne est réparée et que son niveau **remonte**, le minimum de sa rangée reste parfois
   l'ancien niveau, beaucoup trop bas. »
3. « Le minimum des bornes 3 à 7 semble ignorer la borne 7. »

Corrige `bornes.py` pour que la classe `Bornes` respecte ses docstrings, sans changer son interface ni sa
complexité : chaque opération en O(log n), sur des dizaines de milliers de bornes. Commence par reproduire
chaque signalement par un test.
