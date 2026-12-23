Un ordre d'itération qui dépend de l'ordre d'ajout dépend de l'histoire : du fichier lu, de l'ordre des
réponses réseau, des robots retirés puis remis. Deux exécutions avec les mêmes robots pourraient alors
produire des rapports, des affectations ou des journaux différents, et un test qui passe aujourd'hui pourrait
échouer demain. Trier par identifiant rend le comportement **déterministe** : mêmes données, même résultat,
quel que soit le chemin pris pour les obtenir.
