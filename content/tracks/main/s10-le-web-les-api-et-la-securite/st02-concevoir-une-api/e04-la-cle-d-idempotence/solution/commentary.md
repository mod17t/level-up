- On garde, par client et par clé : l'**empreinte** du corps, la **réponse** et l'**instant**. L'empreinte suffit
  pour comparer : inutile de garder le corps entier.
- La forme canonique trie les clés des objets, récursivement, sans toucher aux listes. Sans ce tri, un client qui
  sérialise ses champs dans un autre ordre se verrait refuser un simple rejeu.
- L'emplacement est `json_encode([$client, $key])` : une concaténation `"$client:$key"` confondrait `a:b` + `c`
  et `a` + `b:c`.
- L'opération est appelée **en dehors** de tout `try` : une exception sort sans rien laisser derrière elle, et le
  client peut réessayer. Une 5xx est un échec temporaire, à ne pas figer ; une 4xx est une réponse définitive
  pour ce corps.
- L'en-tête `Idempotent-Replayed` est ajouté à une copie : le tableau gardé ne change pas.
- En production, la table vit dans Redis ou la base, et deux requêtes simultanées avec la même clé doivent être
  sérialisées (un verrou) : sinon les deux appellent l'opération.
