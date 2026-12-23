- `_graphe` construit en un passage le degré de chaque module et le graphe des suivants, en ajoutant les
  modules cités seulement comme dépendances.
- `ordre_de_deploiement` est Kahn avec un tas ; `vagues` est Kahn par couches entières. Les deux vérifient à
  la fin que tout a été déployé, avec le même message.
- Le tas départage seulement les modules **prêts** : `z` passe avant `a`, parce que `a` attend `z`.
- `a_redeployer` est un parcours dans le graphe des **suivants** (qui dépend de moi ?), puis un filtre sur
  l'ordre de déploiement. Calculer l'ordre d'abord donne aussi la détection de cycle.
- Tout est linéaire (à un facteur log près pour le tas) : 10 000 modules en enfilade passent sans peine.
