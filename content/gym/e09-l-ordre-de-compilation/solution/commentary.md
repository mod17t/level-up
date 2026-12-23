**L'algorithme de Kahn** : un module est **prêt** quand tous ceux dont il dépend sont compilés. On compte, pour
chaque module, combien de prérequis il attend encore ; compiler un module décrémente le compteur de ses suivants,
et ceux qui tombent à zéro deviennent prêts.

**Le plus petit ordre** : à chaque étape, on prend le plus petit nom parmi les modules **prêts**. Un tas min les
donne en O(log n). Trier une seule fois les racines ne suffit pas : un module libéré en cours de route peut être
plus petit que ceux qui attendaient déjà.

**Le cycle** : les modules d'un cycle attendent toujours un des leurs ; ils ne deviennent jamais prêts. Si l'ordre
final a moins de modules que l'entrée, il y a un cycle.

**Les paires répétées** : un `set` de suivants évite de compter deux fois la même dépendance (sinon le compteur ne
retomberait jamais à zéro).

**Coût** : O((n + m) log n).
