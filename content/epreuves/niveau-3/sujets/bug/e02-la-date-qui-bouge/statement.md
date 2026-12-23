## Bug FLO-1204 · Le planning des révisions affiche n'importe quoi

> Rapport du gestionnaire de flotte : « La fiche du véhicule AB-123-CD (mis en service le **5 janvier 2026**,
> révision tous les **90 jours**) affiche **quatre fois le 31 décembre 2026** comme prochaines révisions. Et depuis
> que j'ai ouvert le planning, la **date de mise en service** de la fiche n'est plus la bonne. Le compteur des
> révisions qui tombent un week-end affiche 0, ce qui m'étonne. »

`ServicePlan` est appelé par la fiche du véhicule, qui affiche ensuite la date de mise en service qu'elle a passée
en paramètre. Les tests existants passent. Trouve la cause, corrige-la dans `src/ServicePlan.php` sans changer les
signatures. Les tests cachés reproduisent le rapport et vérifient que le reste fonctionne toujours.
