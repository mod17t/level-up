## Ce qui sert des saisons précédentes

Tu utilises le modulo depuis la saison 1 (`$i % 2`), et le hachage de la saison 8 en vit. Les nombres énormes de
l'étape 4 se calculent modulo un premier, à condition de savoir diviser : cette étape explique comment, et
pose les bases de la cryptographie de la saison 29.

## Division euclidienne et congruences

Pour b > 0, tout entier a s'écrit `a = b q + r` avec `0 ≤ r < b`. On note `a ≡ r (mod b)` : a et r ont le même
reste. Les congruences se manipulent comme des égalités pour `+`, `−` et `×` :

```text
(a + b) mod m = ((a mod m) + (b mod m)) mod m        idem pour − et ×
```

On peut donc réduire **à chaque étape** sans changer le résultat final, ce qui garde les nombres petits. La
division, elle, ne se réduit pas ainsi. Attention aux signes : en Python, `-7 % 3` vaut `2`, en PHP, Java et C,
`-1`.

## PGCD et algorithme d'Euclide

`pgcd(a, b) = pgcd(b, a mod b)`, et `pgcd(a, 0) = a` : tout diviseur commun de a et b divise `a − qb`, et
réciproquement. Le reste diminue au moins de moitié tous les deux tours : O(log min(a, b)) tours.

**Bézout** : il existe des entiers u et v (parfois négatifs) avec `a u + b v = pgcd(a, b)`. **Euclide étendu**
les calcule en suivant, pour chaque reste, son écriture comme combinaison de a et b :

```text
r₀ = a = 1·a + 0·b        r₁ = b = 0·a + 1·b
rᵢ₊₁ = rᵢ₋₁ − qᵢ rᵢ    et les coefficients suivent la même formule
```

Le dernier reste non nul est le PGCD, avec ses coefficients.

## L'inverse modulaire

Un inverse de a modulo m est un x avec `a x ≡ 1 (mod m)`. Il existe **si et seulement si** `pgcd(a, m) = 1` :
de `a u + m v = 1`, on tire `a u ≡ 1`, donc `x = u mod m`. Réciproquement, si d = pgcd(a, m) > 1, d divise
`a x mod m` pour tout x, qui ne vaut donc jamais 1.

## L'exponentiation rapide

`a^e` en O(log e) multiplications : `a^(2k) = (a^k)²` et `a^(2k+1) = a × (a^k)²`. En lisant les bits de e de
droite à gauche : à chaque bit, on élève la base au carré, et quand le bit vaut 1 on multiplie le résultat par la
base. Réduire modulo m à chaque multiplication garde des nombres de la taille de m.

**Fermat** : si p est premier et a non multiple de p, `a^(p−1) ≡ 1 (mod p)`. D'où `a^(p−2)` est l'inverse de a,
et `a^e ≡ a^(e mod (p−1))`.

## Compter modulo un premier

C(10⁶, 5 × 10⁵) a 300 000 chiffres. On calcule alors **modulo un nombre premier** p, souvent
1 000 000 007 : additions, soustractions et multiplications se réduisent à chaque étape. Pour diviser par x
(non multiple de p), on multiplie par son inverse, `pow(x, p - 2, p)` par Fermat. Ainsi
`C(n, k) ≡ n! × (k!)⁻¹ × ((n − k)!)⁻¹ (mod p)`, tant que n < p (sinon p divise n! et son inverse n'existe
pas).

Chaque `pow` coûte O(log p) multiplications. Quand il faut beaucoup de coefficients, on précalcule une fois
les factorielles jusqu'à n et leurs inverses : chaque C(a, b) avec a ≤ n ne coûte plus que deux produits.

## Les restes chinois

Le système `x ≡ r₁ (mod m₁)`, `x ≡ r₂ (mod m₂)` a une solution **si et seulement si**
`r₁ ≡ r₂ (mod g)` avec `g = pgcd(m₁, m₂)`, et elle est alors unique modulo `ppcm(m₁, m₂) = m₁ m₂ / g`. Pour la
trouver : `x = r₁ + m₁ t`, et il faut `m₁ t ≡ r₂ − r₁ (mod m₂)`. On divise tout par g, et on multiplie par
l'inverse de `m₁ / g` modulo `m₂ / g`. On fusionne ainsi les équations deux par deux.

## RSA, en miniature

Deux premiers p et q, `n = p q`, `φ = (p − 1)(q − 1)`, un exposant e premier avec φ, et `d = e⁻¹ mod φ`. La clé
publique est `(n, e)`, la clé privée d. Chiffrer : `c = mᵉ mod n`. Déchiffrer : `m = cᵈ mod n` (une
conséquence de Fermat appliquée modulo p et modulo q, recollée par les restes chinois).

Qui factorise n retrouve φ, puis d. Avec un n de douze chiffres, essayer les diviseurs jusqu'à √n prend un
instant ; un vrai n a plus de 600 chiffres. Le vrai RSA ajoute aussi un remplissage aléatoire, sans lequel un
même message donne toujours le même chiffré. **On n'utilise jamais sa propre cryptographie pour protéger quoi que
ce soit** : on utilise des bibliothèques éprouvées (saison 29).
