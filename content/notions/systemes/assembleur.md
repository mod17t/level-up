---
title: L'assembleur x86-64
level: 4
kind: conceptual
minutes: 8
summary: L'écriture lisible des instructions du processeur, avec ses registres, ses adresses calculées, ses sauts, et la convention qui permet à deux fonctions de s'appeler sans s'abîmer.
seeAlso: [systemes.processeur, systemes.pointeurs, systemes.pile-et-tas, systemes.entiers-machine]
---
## L'essentiel

Une ligne d'assembleur est une instruction. En syntaxe Intel, la destination est à gauche : `add rax, rcx` fait
rax ← rax + rcx. Les crochets désignent une case de la mémoire, l'adresse étant comptée en octets.

| Écriture | Effet |
|---|---|
| `mov rax, [rdi + rsi*8 + 16]` | lit 8 octets à cette adresse |
| `lea rax, [rdi + rsi*8 + 16]` | range l'adresse elle-même, sans lire |
| `mov eax, 7` | rax ← 7 : les 32 bits hauts passent à zéro |
| `movsxd rax, ecx` | élargit un nombre signé de 32 à 64 bits |
| `cmp DWORD PTR [rdi], 5` | compare 4 octets de la mémoire à 5 |

## Les conditions

`cmp a, b` calcule a − b et ne garde que des indicateurs. Le saut suivant décide du sens :

- signés : `jl` (plus petit), `jle`, `jg` (plus grand), `jge` ;
- non signés : `jb`, `jbe`, `ja`, `jae` ;
- égalité : `je`, `jne`.

Avec eax = 0xFFFFFFFF, `cmp eax, 1` puis `jl` saute (−1 < 1), mais `jb` ne saute pas (4 294 967 295 > 1).

## La convention d'appel (Linux x86-64)

| Rôle | Registres |
|---|---|
| arguments, dans l'ordre | rdi, rsi, rdx, rcx, r8, r9 |
| résultat | rax |
| à rendre intacts | rbx, rbp, r12, r13, r14, r15, et rsp |
| peuvent changer pendant un `call` | tous les autres |

Pour garder une valeur pendant un appel : sauver un registre préservé avec `push`, y copier la valeur, le remettre avec
`pop` avant `ret`. Juste avant un `call`, `rsp` est un multiple de 16. Au début d'une fonction, il lui manque 8 : avec un
nombre pair de `push`, il faut ajouter `sub rsp, 8`.

## Les erreurs classiques

- Oublier de multiplier l'indice par la taille d'un élément.
- Laisser une valeur dans `rcx` ou `rsi` pendant un `call` : cela marche tant que l'autre fonction n'y touche pas.
- Utiliser `jl` pour des tailles ou des adresses, `jb` pour des nombres signés.
- Lire un `int32_t` dans un registre de 64 bits, ou oublier de l'élargir avec son signe avant une addition de 64 bits.
- Dépiler dans le même ordre qu'on a empilé : les registres sont échangés.

## Voir l'assembleur de son code

`gcc -S -O1 -masm=intel f.c` écrit `f.s`. `objdump -d -M intel f.o` montre les instructions d'un fichier objet, avec leurs
octets. Ne devine pas ce que fait le compilateur : regarde.
