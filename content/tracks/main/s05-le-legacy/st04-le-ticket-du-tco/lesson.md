## Pourquoi c'est important

C'est le ticket de la saison : corriger un calcul métier faux dans du code ancien. Tout sert : lire le code
(étape 1), le protéger (étape 2), le découper (étape 3), puis corriger règle par règle, chacune avec son test.
Avant le ticket, un bilan mélange les étapes de la saison avec les précédentes : fais-le de mémoire, il te dit
quelles fiches relire.

## Méthode pour corriger un calcul métier

1. **Lis les règles** comme des critères d'acceptation. Pour chacune, écris l'entrée qui la vérifie et le
   résultat attendu, calculé à la main.
2. **Compare** avec ce que fait le code actuel : quelles règles sont violées, et pour quelles entrées ?
3. **Corrige une règle à la fois** : une règle, un test qui passe, puis la suivante.
4. **Vérifie les cas limites** : zéro, vide, valeur absente (`null`), dates en fin de mois.

## Les outils de la correction

```php
// Mois complets du calendrier
$diff = (new DateTimeImmutable($start))->diff(new DateTimeImmutable($end));
$months = $diff->y * 12 + $diff->m;

// Une valeur qui n'existe que dans certains cas
$refund = $order['cancelled_at'] !== null ? ($order['refund'] ?? 0.0) : 0.0;

// Une division protégée : null plutôt qu'un plantage
$average = $count > 0 ? round($total / $count, 2) : null;
```

- `??` donne une valeur par défaut quand une clé vaut `null`.
- Un résultat « pas encore calculable » se représente par `null`, que l'interface affichera proprement, plutôt que
  par 0 (qui serait une fausse information) ou une erreur.
- Arrondis : arrondis là où la règle le dit (le total au centime), et calcule le reste à partir de la valeur
  arrondie si c'est elle qui est affichée.

## Ce qu'on ne fait pas dans ce ticket

Le contrôleur contient aussi une injection SQL. Elle mérite d'être corrigée, mais dans **un commit séparé** (et
idéalement un ticket) : un relecteur doit pouvoir comprendre chaque changement isolément.
