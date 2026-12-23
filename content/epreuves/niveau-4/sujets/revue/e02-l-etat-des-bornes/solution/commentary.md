**Tracer la boucle** : `for` avance par position. A est retiré, B glisse en position 0, la boucle passe à la
position 1 : C. B n'est jamais examiné. En plus, la liste de l'appelant est modifiée. Une liste en compréhension
construit une nouvelle liste sans ces deux défauts ; parcourir par indice avec `del` saute des éléments de la
même façon.

**Les chemins oubliés** : après trois échecs, `data` n'a jamais été affectée. `range(3)` fait bien trois
tentatives. Le cache, lui, garde pour toujours une donnée qui change à chaque minute : il lui faut une durée de
vie de quelques secondes, ou pas de cache du tout.

**Le réseau** : sans `timeout`, un service qui accepte la connexion mais ne répond pas bloque le programme sans
limite. `raise_for_status()` distingue une erreur du serveur d'une réponse valide, et on n'attrape que les
erreurs réseau (`requests.RequestException`), pas les fautes de programmation.

**La valeur par défaut mutable** est l'un des pièges classiques de Python : `def f(x=[])` crée la liste une seule
fois. Un commentaire utile explique le mécanisme et la conséquence, puis propose la correction.

**Ce qui ne compte pas** : l'emplacement des `import` et la vitesse des f-strings ne changent rien ici.
