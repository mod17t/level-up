Parce qu'un tableau PHP est un dictionnaire ordonné : `array_filter` garde chaque élément **avec sa clé**, ce qui
est indispensable pour un tableau associatif (`['Albatros' => 7, …]` ne doit pas perdre ses noms d'équipes). Pour
une liste, on appelle `array_values` dès qu'on a besoin d'indices consécutifs (boucle `for`, encodage JSON en
tableau plutôt qu'en objet).
