La zone sert de **clé** : `??=` crée la case la première fois, `++` compte. Un passage, O(1) par événement.

`ksort` trie par clé. `SORT_STRING` impose l'ordre des chaînes même si une zone avait un nom numérique (`'12'`,
que PHP transforme en clé entière). Sans lui, le résultat serait le même ici, mais l'intention est plus claire.
