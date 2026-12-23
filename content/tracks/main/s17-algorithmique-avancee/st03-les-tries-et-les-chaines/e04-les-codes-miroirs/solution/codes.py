"""Bords, période et complétion en palindrome des codes de tri."""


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


def bords(code):
    """Longueurs des bords non vides du code, de la plus grande à la plus petite."""
    if not code:
        return []
    pi = fonction_prefixe(code)
    resultat = []
    k = pi[-1]
    while k > 0:
        resultat.append(k)
        k = pi[k - 1]
    return resultat


def periode(code):
    """Plus petite période du code (ValueError s'il est vide)."""
    if not code:
        raise ValueError("code vide")
    return len(code) - fonction_prefixe(code)[-1]


def completer_en_miroir(code):
    """Plus court palindrome qui commence par le code."""
    envers = code[::-1]
    pi = fonction_prefixe(envers)
    k = 0
    for c in code:
        while k > 0 and (k == len(envers) or c != envers[k]):
            k = pi[k - 1]
        if k < len(envers) and c == envers[k]:
            k += 1
    # k : longueur du plus long suffixe de code qui est un préfixe de envers, donc un palindrome
    return code + code[:len(code) - k][::-1]
