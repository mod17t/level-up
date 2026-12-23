## Ticket VIG-741 · Le tas min

`MinHeap` (ci-contre) range ses entiers dans le tableau `$items` ; `insert` (avec sa remontée), `peek` et `count`
sont écrits. Complète `extract(): int`, qui retire et renvoie le minimum en O(log n), en écrivant la descente.
Un tas vide lève une `UnderflowException`.

Après chaque opération, `$items` doit rester un tas valide : chaque parent plus petit ou égal à ses enfants.
