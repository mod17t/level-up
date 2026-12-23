## Ticket SIL-1861 · Exemple commenté : la correction des mesures

Avant de chercher le bogue du banc, l'équipe lit une fonction saine. Elle corrige une mesure, puis la limite à une valeur
maximale, rangée dans la case 1 du tableau `bornes` :

```c
int32_t corriger(int32_t mesure, int32_t decalage, const int32_t *bornes) {
    int32_t valeur = mesure * 3 + decalage;
    if (valeur > bornes[1]) {
        valeur = bornes[1];
    }
    return valeur;
}
```

Voici ce que gcc 13 en tire avec `gcc -S -O1 -masm=intel`, sans `endbr64` ni les lignes qui commencent par un point (gcc
écrit `4[rdx]` pour `[rdx + 4]`) :

```asm
corriger:
    lea eax, [rdi + rdi*2]
    add eax, esi
    mov edx, DWORD PTR [rdx + 4]
    cmp eax, edx
    cmovg eax, edx
    ret
```

1. **Où sont les arguments ?** `mesure` dans `edi`, `decalage` dans `esi`, l'adresse `bornes` dans `rdx`. Les deux
   premiers sont des nombres de 32 bits, le troisième une adresse de 64 bits.
2. `lea eax, [rdi + rdi*2]` calcule 3 × mesure. Une addition et un petit produit en une seule instruction : gcc s'en sert
   souvent. L'adresse est calculée sur 64 bits, mais on ne garde que les 32 bits bas : la moitié haute de `rdi`, qui peut
   contenir n'importe quoi, n'y change rien.
3. `add eax, esi` ajoute le décalage : `eax` contient `valeur`.
4. `mov edx, DWORD PTR [rdx + 4]` lit `bornes[1]`, 4 octets. L'adresse n'est plus utile ensuite : gcc réutilise son
   registre pour y ranger la case lue.
5. `cmp eax, edx` compare `valeur` et la borne. `cmovg eax, edx` copie la borne dans `eax` seulement si `valeur` est plus
   grande, au sens des nombres signés. Il n'y a aucun saut : le `if` est devenu une copie sous condition.
6. `ret` revient à l'appelant. Le résultat est déjà dans `eax`.

Avec `mesure` = 4, `decalage` = 2 et `bornes[1]` = 10 : 4 × 3 = 12, puis 14 ; 14 > 10, donc la fonction rend 10.
