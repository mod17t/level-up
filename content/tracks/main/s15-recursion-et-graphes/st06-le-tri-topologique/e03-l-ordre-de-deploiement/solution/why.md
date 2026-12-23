Un module n'est déployé que quand son degré tombe à zéro, c'est-à-dire quand **toutes** ses dépendances ont
été déployées avant lui. Prenons un module resté à la fin : au moins une de ses dépendances est aussi restée,
sinon son degré serait tombé à zéro. Cette dépendance a elle-même une dépendance restée, et ainsi de suite.
Comme il y a un nombre fini de modules, cette remontée finit par repasser par un module déjà vu : c'est un
cycle. Tout module restant est donc dans un cycle, ou en dépend (directement ou non).

Inversement, un module d'un cycle attend un autre module du cycle, qui attend lui-même… aucun ne peut
atteindre zéro le premier. Les modules restants sont donc exactement ceux du cycle et tous ceux qui en
dépendent.
