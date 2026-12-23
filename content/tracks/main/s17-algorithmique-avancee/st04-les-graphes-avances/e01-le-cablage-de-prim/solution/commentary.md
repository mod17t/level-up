- Prim ne trie pas tout : il garde dans un tas les liaisons qui sortent du réseau en construction.
- Les entrées périmées (vers une borne déjà reliée) sont ignorées à la sortie ; sans ce test, on ajouterait
  des liaisons qui ferment un cycle et le coût serait faux.
- Chaque choix est justifié par la propriété de coupe, comme pour Kruskal : les deux sont optimaux et donnent
  le même coût, avec parfois des liaisons différentes à coût égal.
- Un tas vidé trop tôt signale un plan non connexe : `None`.
