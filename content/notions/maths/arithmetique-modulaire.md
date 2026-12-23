---
title: L'arithmétique modulaire
level: 3
kind: procedural
minutes: 15
summary: Division euclidienne, PGCD et algorithme d'Euclide, identité de Bézout, congruences, inverse modulaire, exponentiation rapide, petit théorème de Fermat, restes chinois, et un RSA miniature pour comprendre (pas pour protéger).
seeAlso: [maths.denombrement, algo.hashing, maths.recurrence]
---
## Division et congruences

Pour b > 0, `a = b q + r` avec `0 ≤ r < b`. On note `a ≡ r (mod b)`. Les congruences se manipulent comme des
égalités pour `+`, `−` et `×` : on peut réduire **à chaque étape** sans changer le résultat final. Attention : en
Python, `-7 % 3` vaut `2` (le reste est toujours positif), en PHP et en C il vaut `-1`.

## PGCD et algorithme d'Euclide

`pgcd(a, b) = pgcd(b, a mod b)`, et `pgcd(a, 0) = a`. Le nombre de tours est logarithmique : le reste diminue
au moins de moitié tous les deux tours.

**Bézout** : il existe des entiers u et v avec `a u + b v = pgcd(a, b)`. L'algorithme d'Euclide **étendu** les
calcule en remontant les divisions (ou, sans récursion, en tenant à jour deux combinaisons).

## L'inverse modulaire

`a` a un inverse modulo `m` (un x avec `a x ≡ 1 (mod m)`) **si et seulement si** `pgcd(a, m) = 1`. Euclide
étendu le donne : de `a u + m v = 1`, on tire `a u ≡ 1`. Si m est premier, Fermat donne aussi `x = a^(m−2) mod m`.

## L'exponentiation rapide

`a^e` en O(log e) multiplications : `a^(2k) = (a^k)²` et `a^(2k+1) = a × (a^k)²`. En lisant les bits de e de
droite à gauche, on élève au carré à chaque bit et on multiplie quand le bit vaut 1. Réduire modulo m à chaque
étape garde des nombres petits.

## Compter modulo un premier

Pour compter des configurations par milliards, on calcule modulo un premier p (souvent 1 000 000 007). Diviser
par x revient à multiplier par son inverse `x^(p−2) mod p` : `C(n, k) ≡ n! (k!)⁻¹ ((n − k)!)⁻¹ (mod p)` tant que
n < p. Factorielles et inverses précalculés une fois, chaque coefficient ne coûte plus que deux produits.

## Les restes chinois

Le système `x ≡ r₁ (mod m₁)`, `x ≡ r₂ (mod m₂)` a une solution unique modulo `ppcm(m₁, m₂)` si et seulement si
`r₁ ≡ r₂ (mod pgcd(m₁, m₂))`. On fusionne les équations deux à deux avec Euclide étendu.

## RSA, en miniature

Choisir deux premiers p et q, `n = p q`, `φ = (p − 1)(q − 1)`, un e premier avec φ, et `d = e⁻¹ mod φ`. Chiffrer :
`c = m^e mod n` ; déchiffrer : `m = c^d mod n`. La sécurité repose sur la difficulté de factoriser n : avec n de
quelques chiffres, on le casse en un instant. Le vrai RSA demande des nombres de plus de 600 chiffres, un
remplissage aléatoire et une bibliothèque éprouvée (saison 29) : **on n'écrit jamais sa propre cryptographie pour
de vrai**.
