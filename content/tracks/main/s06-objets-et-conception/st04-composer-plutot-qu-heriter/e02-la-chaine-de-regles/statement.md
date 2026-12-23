## Ticket SCN-131 · La chaîne de règles

Complète `ChainedRules` (ci-contre) : construite avec un nombre quelconque de règles, elle les applique **dans
l'ordre donné**, chacune au résultat de la précédente. Sans aucune règle, le prix ne change pas. Elle est elle-même
une `PricingRule`.

Fournis : `Price` (`fromCents`, `cents`, `add`, `multiply`, `withDiscount`, `format`), l'interface `PricingRule`
(`apply(Price $price): Price`), et les règles `NoDiscount`, `PercentDiscount(int $percent)` et
`FixedDiscount(int $cents)`.
