- La liste des méthodes **sûres** est courte et fermée : toute autre méthode, même inconnue, est protégée. Une
  liste de méthodes « à protéger » oublierait `PATCH` ou une méthode exotique.
- `Origin` présent et différent, `null` compris : refus. Absent : le jeton décide seul (de vieux navigateurs ou
  des clients non navigateurs ne l'envoient pas).
- Le jeton est lié à la session par le HMAC : celui d'un autre compte ne sert à rien.
- `hash_equals` compare en temps constant ; la comparaison est exacte (pas de majuscules, pas d'espaces).
