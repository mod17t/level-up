- `missions = []` dans la classe : **une** liste pour tous les robots ; `self.missions.append` modifie cette
  liste commune. Correction : `self.missions = []` dans `__init__`.
- `b.vitesse = 4` crée un attribut d'instance sur `b` seulement : `a` et la classe gardent 6. Lire un attribut
  cherche d'abord dans l'objet, puis dans la classe ; affecter écrit toujours dans l'objet.
- Une classe ordinaire sans `__eq__` compare l'identité : deux robots distincts ne sont jamais égaux.
- `order=True` trie par `priorite`, puis par `ident` à égalité ; `in` utilise l'égalité générée.
- Deux colis égaux et figés ont le même hachage : l'ensemble n'en garde qu'un.
