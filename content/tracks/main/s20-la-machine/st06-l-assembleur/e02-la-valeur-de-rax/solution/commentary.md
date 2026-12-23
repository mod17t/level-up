1. **7** : l'adresse est t + 2 × 4 octets, la case `t[2]`.
2. **11** : `lea` calcule 2 + 2 × 4 + 1 et ne lit rien.
3. **4294967293** : la case `t[1]` vaut −3. Écrire `eax` met à zéro le haut de `rax` : lu sur 64 bits, le résultat est
   2³² − 3. C'est l'erreur classique d'une somme de `int32_t` faite sur 64 bits.
4. **-3** : `movsxd` recopie le signe dans les 32 bits hauts.
5. **110** : −3 < 2 avec signe, `jl` saute par-dessus `add rax, 5`. Il reste 100 + 10.
6. **116** : `jb` lit −3 sans signe, soit 2⁶⁴ − 3. Ce n'est pas plus petit que 2 : pas de saut, 110 + 5 + 1.
7. **8** : `mov eax, 6` efface aussi les 32 bits hauts, qui étaient à 1. Puis 6 + 2.
8. **5** : `rcx` vaut t + 8 octets, et `[rcx + 8]` désigne donc t + 16 octets, la case `t[4]`.
9. **2** : la pile rend d'abord 5, dans `rcx`, puis 2, dans `rax`. Empiler deux registres et les dépiler dans le même ordre
   les **échange**.
10. **-3** : 2 − 5.
