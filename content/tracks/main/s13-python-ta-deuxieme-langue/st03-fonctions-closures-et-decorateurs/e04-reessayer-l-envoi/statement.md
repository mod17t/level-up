## Ticket VOL-1233 · Réessayer l'envoi

Écris le décorateur `reessayer` dans `passerelle.py` :

```python
@reessayer(fois=3, sur=(ConnectionError, TimeoutError), attente=attendre)
def envoyer_ordre(robot, ordre):
    ...
```

- La fonction décorée est appelée ; si elle lève une exception d'un des types de `sur` (par défaut
  `(ConnectionError,)`), elle est rappelée, jusqu'à `fois` **tentatives au total** (par défaut 3).
- Entre deux tentatives, si `attente` est donnée, elle est appelée avec le numéro de la tentative qui vient
  d'échouer (`attente(1)`, puis `attente(2)`…). Elle n'est pas appelée après la dernière tentative.
- Si la fonction réussit, son résultat est renvoyé tel quel (même `None`, même `0`).
- Si toutes les tentatives échouent, la **dernière** exception est relancée.
- Une exception d'un autre type traverse immédiatement, sans nouvelle tentative.
- La fonction décorée garde son nom (`__name__`) et sa docstring, et accepte les mêmes arguments, positionnels
  comme nommés.
- Après chaque appel, l'attribut `tentatives` de la fonction décorée vaut le nombre de tentatives faites lors
  de ce dernier appel.
- `fois` inférieur à 1 lève `ValueError` dès l'appel `reessayer(fois=0)`, **avant même** de recevoir la
  fonction à décorer.
