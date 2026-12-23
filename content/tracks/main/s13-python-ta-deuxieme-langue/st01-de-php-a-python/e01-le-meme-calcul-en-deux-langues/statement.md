## Exemple commenté : le même calcul en deux langues

L'ancien script PHP qui résume les relevés de batterie :

```php
function batteryReport(array $readings): array {
    if (count($readings) === 0) {
        return ['moyenne' => null, 'faibles' => []];
    }
    $total = 0;
    $low = [];
    foreach ($readings as $r) {
        $total += $r['charge'];
        if ($r['charge'] < 20) {
            $low[] = $r['robot'];
        }
    }
    sort($low);
    return ['moyenne' => round($total / count($readings), 1), 'faibles' => $low];
}
```

Sa traduction en Python :

```python
def rapport_batteries(releves: list[dict]) -> dict:
    if not releves:
        return {"moyenne": None, "faibles": []}
    total = 0
    faibles = []
    for r in releves:
        total += r["charge"]
        if r["charge"] < 20:
            faibles.append(r["robot"])
    return {"moyenne": round(total / len(releves), 1), "faibles": sorted(faibles)}
```

Ce qui a changé, ligne à ligne :

1. `if not releves:` : la liste vide est **fausse** ; pas besoin de `len(releves) == 0`.
2. `null` devient `None`, `[]` reste `[]`, le tableau associatif devient un `dict` avec des clés entre
   guillemets.
3. `$low[] = …` devient `faibles.append(…)` : une **méthode** de la liste.
4. `total / len(releves)` : `/` donne toujours un flottant (`95 / 2` vaut `47.5`) ; `//` serait la division
   entière.
5. `sorted(faibles)` renvoie une nouvelle liste triée, qu'on peut mettre directement dans le `return`.

Appel : `rapport_batteries([{"robot": "R-12", "charge": 14}, {"robot": "R-07", "charge": 81}])` renvoie
`{"moyenne": 47.5, "faibles": ["R-12"]}`.
