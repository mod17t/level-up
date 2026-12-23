## Ticket VOL-1202 · Les tests de l'autonomie

Le module `livraison.py` décide si un robot peut livrer un colis sans entamer sa réserve de batterie. Il est
déjà écrit et juste, mais il n'a aucun test. Avant de bâtir le planificateur dessus, écris ces tests dans
`tests/test_livraison.py`.

```python
CONSOMMATION = {"plat": 1.5, "cote": 2.5, "descente": 1.0}  # % de batterie par km
RESERVE = 10  # % de batterie jamais utilisés


def peut_livrer(charge: float, distance_km: float, terrain: str = "plat") -> bool:
    """Vrai si le robot peut faire l'aller-retour (2 × distance) sans entamer la réserve.

    L'égalité pile est acceptée : un robot qui revient avec exactement la réserve livre.
    Une charge hors de [0, 100] ou un terrain inconnu lèvent ValueError.
    """


def robots_capables(charges: dict[str, float], distance_km: float, terrain: str = "plat") -> list[str]:
    """Identifiants des robots capables de livrer, du plus chargé au moins chargé.

    À charge égale, l'ordre alphabétique des identifiants départage.
    """
```

Tes tests sont d'abord exécutés sur le module juste : ils doivent tous passer. Ils sont ensuite exécutés sur
sept versions boguées, chacune avec une erreur différente : pour chacune, au moins un de tes tests doit
échouer. Le rapport te dit quelles versions passent entre les mailles.

Cela fait huit exécutions : chacune dispose de 5 s (plus le démarrage de Python), et le temps de correction
affiché est leur somme. Il peut donc dépasser 5 s sans que rien ne soit trop lent.
