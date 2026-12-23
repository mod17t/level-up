## Ticket SIL-1755 · Le simplificateur de règles

À force d'être combinées par des programmes, les règles de tri se remplissent de morceaux inutiles : « (toujours et
fréquence ≥ 3000) », « non (non (…)) »… Le service qualité veut des règles courtes, qui acceptent les mêmes puces.

Écris `Regles.simplifier(regle)`. Les types `Regle`, `Puce` et `Categorie` de l'exercice précédent sont fournis ; la classe
`Regles` ne contient ici que cette méthode.

**L'ordre du travail** : pour un nœud, on simplifie d'abord ses sous-règles, puis on réécrit le nœud une seule fois, avec la
première ligne du tableau qui convient. « Côté » désigne ici un côté déjà simplifié.

| Nœud | Condition | Résultat |
|---|---|---|
| `Non(r)` | r est `Constante(b)` | `Constante(!b)` |
| `Non(r)` | r est elle-même `Non(s)` | s |
| `Et` | un côté est `Constante(false)` | `Constante(false)` |
| `Et` | un côté est `Constante(true)` | l'autre côté |
| `Ou` | un côté est `Constante(true)` | `Constante(true)` |
| `Ou` | un côté est `Constante(false)` | l'autre côté |
| `Et`, `Ou` | les deux côtés sont égaux (`equals`) | ce côté |
| tous | aucune condition ci-dessus | le même nœud, avec ses sous-règles simplifiées, dans le même ordre |

- Une feuille est renvoyée telle quelle.
- **Rien de plus** : on ne distribue pas les négations, on ne fusionne pas deux seuils différents, « a ou non a » reste
  tel quel, et `Et(a, b)` n'est pas égal à `Et(b, a)`.
- Une règle peut avoir quelques milliers de niveaux. Chaque sous-règle ne doit être simplifiée qu'**une fois** : à deux
  appels par niveau, vingt niveaux demandent déjà un million d'appels.

**Exemple.** Dans `Non(Et(Constante(true), Non(FrequenceMin(3000))))`, le `Et` devient `Non(FrequenceMin(3000))` ; le nœud
du dessus est alors la négation d'une négation, et le résultat est `FrequenceMin(3000)`.
