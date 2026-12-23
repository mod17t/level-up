## Ticket VOL-2210 · Le relevé des batteries de la nuit

> Chaque robot envoie des relevés de télémétrie pendant sa tournée. Le matin, je veux un résumé par robot, et
> savoir lesquels surveiller. Le fichier est écrit par plusieurs passerelles : les lignes arrivent dans le
> désordre, et certaines sont abîmées.

Une ligne de relevé ressemble à ceci :

```text
2026-05-03T02:14:07+00:00 robot=R-12 batterie=81 position=4,7
```

- L'horodatage vient en premier (format ISO 8601, avec son fuseau). Suivent des paires `clé=valeur` séparées par
  des espaces, **dans n'importe quel ordre** ; les clés autres que `robot` et `batterie` sont ignorées.
- Une ligne est **rejetée** si son horodatage est illisible, s'il manque `robot` ou `batterie`, ou si `batterie`
  n'est pas un entier de 0 à 100 écrit en chiffres. Une ligne vide (ou faite d'espaces) est ignorée sans être
  rejetée.

`analyser(lignes)` reçoit la liste des lignes du fichier et renvoie :

```python
{
    "robots": {
        "R-12": {"releves": 3, "minimum": 64, "derniere": 70, "a_surveiller": False},
    },
    "rejetees": [4, 9],  # numéros des lignes rejetées, à partir de 1, dans l'ordre du fichier
}
```

Pour chaque robot : le nombre de relevés valides, la batterie minimale, la batterie du relevé **le plus récent**
(à horodatage égal, celui qui vient le plus loin dans le fichier), et s'il est **à surveiller** : sa dernière
batterie est sous 15, ou sa batterie a chuté de **plus de 30 points** entre deux relevés consécutifs dans l'ordre
du temps.
