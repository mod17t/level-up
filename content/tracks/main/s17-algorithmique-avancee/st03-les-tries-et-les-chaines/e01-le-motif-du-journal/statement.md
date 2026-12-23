## Exemple commenté : chercher un motif au fil du journal

Le cours calcule la fonction préfixe sur `motif + séparateur + texte`. Voici l'autre façon : on calcule `pi`
sur le motif seul, puis on fait avancer `k` caractère par caractère sur le journal.

```python
def fonction_prefixe(s):
    pi = [0] * len(s)
    k = 0
    for i in range(1, len(s)):
        while k > 0 and s[i] != s[k]:
            k = pi[k - 1]
        if s[i] == s[k]:
            k += 1
        pi[i] = k
    return pi


def occurrences(journal, motif):
    """Positions de début de chaque occurrence du motif, chevauchements compris."""
    if not motif:
        raise ValueError("motif vide")
    pi = fonction_prefixe(motif)
    m, k, trouvees = len(motif), 0, []
    for i, c in enumerate(journal):
        while k > 0 and c != motif[k]:
            k = pi[k - 1]
        if c == motif[k]:
            k += 1
        if k == m:
            trouvees.append(i - m + 1)
            k = pi[k - 1]
    return trouvees
```

1. `k` est la longueur de la partie du motif reconnue à la fin de ce qui a été lu du journal.
2. Quand le caractère suivant ne prolonge pas cette partie, on se replie sur son plus long bord, déjà connu
   grâce à `pi` : on ne relit jamais le journal.
3. Une occurrence complète se termine en `i` et commence donc en `i - m + 1`. On se replie alors sur le bord
   du motif entier, pour ne pas manquer une occurrence qui chevauche celle-ci.
4. `occurrences("aabaabaa", "aabaa")` renvoie `[0, 3]`.
