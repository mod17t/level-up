Elle se terminait toujours par le code 0, même quand des lignes étaient perdues ou que le fichier manquait. Le
planificateur, comme la CI ou un script avec `set -e`, ne lit que ce code : pour lui, chaque nuit était un succès.
Les messages, eux, partaient sur la sortie standard, mêlés aux données, là où personne ne les cherchait.
