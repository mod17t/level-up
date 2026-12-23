Trier tout le flux coûte O(n log n) et oblige à garder toutes les caméras en mémoire. Le tas de taille k ne garde que
les k meilleures vues jusqu'ici, et sait en O(1) laquelle est la moins bonne : chaque nouvelle caméra coûte O(log k),
et la mémoire reste celle de k caméras, même pour un flux immense.
