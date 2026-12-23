Chaque contrôle ferme une porte connue :

- **Le schéma** : `file://`, `gopher://` ou `http://` ouvrent d'autres protocoles ou des services internes.
- **Les identifiants** : `https://cdn.example@10.0.0.5/` trompe les lecteurs humains (et certains analyseurs) sur
  l'hôte réel.
- **L'hôte** : une dernière étiquette alphabétique écarte les écritures numériques détournées (`2130706433`,
  `0x7f.1`, `127.1`) que des bibliothèques réseau traduisent en 127.0.0.1.
- **Les plages** : une comparaison bit à bit sur les octets d'`inet_pton`. `strncmp` compare les octets entiers,
  un masque traite le dernier octet partiel (`/12`, `/10`, `/7`).
- **IPv4 dans IPv6** : `::ffff:127.0.0.1` est la même machine que `127.0.0.1`.
- **Toutes les adresses** : un DNS qui renvoie une adresse publique et une interne passe sinon une fois sur deux.

Renvoyer l'adresse vérifiée est le point clé : le téléchargement se connecte à **elle**, avec l'en-tête `Host`
d'origine. Résoudre une seconde fois laisserait l'attaquant répondre autre chose. Et le client HTTP ne suit pas
les redirections : chaque nouvelle URL repasse par `check`.

`filter_var` avec `FILTER_FLAG_GLOBAL_RANGE` (PHP 8.2) couvre une bonne partie de ces plages ; savoir les écrire
permet de vérifier ce que fait une telle option.
