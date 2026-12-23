## Ticket VIG-31

Sur un site, quelques caméras déclenchent beaucoup plus de détections que les autres : un reflet, une porte qui
bat… Le gestionnaire veut repérer les **3 caméras qui ont produit le plus d'événements**.

Écris `TopCameras::find(array $events, int $limit = 3): array`.

- `$events` est une liste d'événements `['camera' => 'CAM-07', 'at' => '2026-11-30 07:12:03']`.
- Le résultat associe l'identifiant de chaque caméra retenue à son nombre d'événements :
  `['CAM-07' => 412, 'CAM-02' => 97, 'CAM-11' => 97]`.
- Du plus grand nombre au plus petit. **En cas d'égalité, par identifiant croissant.**
- S'il y a moins de caméras que `$limit`, on les renvoie toutes.

> **Contexte métier** · une caméra « bavarde » n'est pas forcément en panne, mais elle noie les alertes utiles :
> c'est souvent elle qu'on recadre ou dont on règle la zone de détection en premier.
