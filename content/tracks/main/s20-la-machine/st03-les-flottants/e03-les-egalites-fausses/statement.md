## Ticket SIL-1832 · Les égalités fausses

Le contrôle du banc compare des tensions avec `==`, et laisse passer des mesures qui n'en sont pas. Avant de le corriger,
vérifie que tu sais prévoir ce que donnent ces comparaisons.

Écris la sortie exacte de ce programme, une ligne par `printf`. `1e300` est le `double` 10³⁰⁰, `16777216` vaut 2²⁴, et les
calculs entre deux `float` se font en `float`.
