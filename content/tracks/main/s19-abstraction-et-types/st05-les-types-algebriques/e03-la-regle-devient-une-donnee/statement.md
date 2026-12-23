## Ticket SIL-1753 · La règle devient une donnée

Les règles de tri sont recopiées en `if` dans trois programmes. L'équipe les a remplacées par une donnée, fournie avec
le record `Puce` et l'enum `Categorie` de la saison 18 :

```java
public sealed interface Regle {
    record Constante(boolean valeur) implements Regle {}
    record FrequenceMin(int mhz) implements Regle {}
    record ConsommationMax(int mw) implements Regle {}
    record DansCategorie(Categorie categorie) implements Regle {}
    record Non(Regle regle) implements Regle {}
    record Et(Regle gauche, Regle droite) implements Regle {}
    record Ou(Regle gauche, Regle droite) implements Regle {}
}
```

Complète la classe `Regles`.

**`accepte(regle, puce)`** dit si la règle accepte la puce :

- une constante répond toujours sa valeur ;
- `FrequenceMin` accepte les puces d'au moins `mhz` MHz, `ConsommationMax` celles d'au plus `mw` mW (seuils compris) ;
- `DansCategorie` accepte les puces dont `puce.categorie()` est la catégorie donnée ;
- `Non` inverse la réponse de sa règle, `Et` demande que ses deux côtés acceptent, `Ou` qu'un côté **au moins** accepte.

**`texte(regle)`** écrit la règle en français, exactement ainsi :

| Règle | Texte |
|---|---|
| `Constante(true)`, `Constante(false)` | `toujours`, `jamais` |
| `FrequenceMin(3000)` | `fréquence ≥ 3000` |
| `ConsommationMax(1500)` | `consommation ≤ 1500` |
| `DansCategorie(PREMIUM)` | `catégorie PREMIUM` |
| `Non(r)` | `non (R)`, où R est le texte de r |
| `Et(g, d)` | `(G et D)`, où G et D sont les textes de g et de d |
| `Ou(g, d)` | `(G ou D)` |

Les parenthèses s'écrivent toujours, même en double : `Non(Et(…))` donne `non ((… et …))`. Une règle peut contenir
quelques milliers de conditions imbriquées.
