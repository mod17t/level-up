## Du P8 à ton ordinateur

À l'étape 1, tu as simulé le P8 : chercher l'instruction à l'adresse `pc`, la décoder, l'exécuter. Le processeur de ton
ordinateur, un **x86-64**, répète les mêmes trois gestes. Il a plus de registres, plus larges, et des centaines
d'instructions. **L'assembleur** est leur écriture lisible, une ligne par instruction ; le programme qui la traduit en
octets s'appelle aussi un assembleur.

| P8 | x86-64 (syntaxe Intel) | Effet |
|---|---|---|
| `CHARGER r0, 5` | `mov rax, 5` | rax ← 5 |
| `COPIER r0, r1` | `mov rax, rcx` | rax ← rcx |
| `LIRE_PAR r0, [r1]` | `mov rax, [rcx]` | rax ← les 8 octets à l'adresse rcx |
| `ECRIRE_PAR r0, [r1]` | `mov [rcx], rax` | ces 8 octets ← rax |
| `AJOUTER r0, r1` | `add rax, rcx` | rax ← rax + rcx |
| `SAUTER n` | `jmp suite` | rip ← l'adresse de l'étiquette `suite` |
| `APPELER n`, `REVENIR` | `call f`, `ret` | aller dans `f`, en revenir |

La **destination est à gauche**, comme dans une affectation. Autres calculs : `sub` (soustraire), `imul` (multiplier),
`neg` (changer le signe) et `xor`, `and`, `or` bit à bit. Le compteur de programme s'appelle ici `rip`.

## Les registres et leurs largeurs

Seize registres de 64 bits : `rax`, `rbx`, `rcx`, `rdx`, `rsi`, `rdi`, `rbp`, `rsp`, et `r8` à `r15`. On peut n'en
utiliser que la moitié basse : `eax` désigne les 32 bits bas de `rax`, `edi` ceux de `rdi`, `r8d` ceux de `r8`. Un
`int64_t` ou une adresse occupe un registre entier, un `int32_t` la moitié basse.

**Écrire la moitié basse met les 32 bits hauts à zéro.** Si `rax` vaut −1 (64 bits à 1), après `mov eax, 7` il vaut 7. Un
`int32_t` négatif doit donc être élargi avec son signe : `movsxd rax, ecx` donne à `rax` la valeur, signe compris, de `ecx`.

## Les adresses entre crochets

Les crochets veulent dire « la case à cette adresse ». L'adresse peut être un petit calcul :
`[base + indice*taille + décalage]`, où la taille vaut 1, 2, 4 ou 8. Avec `rdi` = 1000 et `rsi` = 3 :

```asm
mov rax, [rdi + rsi*8]        # lit 8 octets à l'adresse 1000 + 3×8 = 1024 : t[3] pour un int64_t t[]
mov eax, [rdi + rsi*4 + 4]    # lit 4 octets à l'adresse 1000 + 3×4 + 4 = 1016 : t[4] pour un int32_t t[]
lea rax, [rdi + rsi*8]        # rax ← 1024 : l'adresse, sans rien lire
```

En C, `t + 1` avance d'un élément ; ici, tu comptes en **octets**, et c'est à toi de multiplier. `lea` sert aussi à
calculer : `lea rax, [rdi + rdi*2]` donne 3 × rdi. La largeur lue est celle du registre. Sans registre, on la dit :
`cmp DWORD PTR [rdi], 5` compare 4 octets, `QWORD PTR` en désigne 8. On lit un `int32_t` signé en l'élargissant par
`movsxd rax, DWORD PTR [rdi]`.

## Comparer, puis sauter

`cmp a, b` calcule a − b, jette le résultat, et garde des **indicateurs**, comme le `z` du P8. Le saut qui suit les lit :

| Saut | Saute si, après `cmp a, b`… | Pour |
|---|---|---|
| `je`, `jne` | a = b, a ≠ b | tout |
| `jl`, `jle`, `jg`, `jge` | a < b, a ≤ b, a > b, a ≥ b | nombres signés |
| `jb`, `jbe`, `ja`, `jae` | a < b, a ≤ b, a > b, a ≥ b | nombres non signés, adresses |

`cmp` ne connaît pas le type : les mêmes bits valent −1 ou 18 446 744 073 709 551 615. C'est **toi** qui choisis, avec le
saut. Un `if` se traduit en sautant par-dessus son corps quand la condition est **fausse**. Voici un
fichier entier, `remise.s` :

```asm
.intel_syntax noprefix
.globl remise                 # visible depuis les autres fichiers

# int64_t remise(int64_t total) : 10 de moins à partir de 100
remise:
    mov rax, rdi              # le premier argument arrive dans rdi
    cmp rax, 100
    jl .Lfin                  # total < 100 : rien à retirer
    sub rax, 10
.Lfin:
    ret                       # le résultat est dans rax

.section .note.GNU-stack,"",@progbits
```

Une **étiquette** (`remise:`) nomme une adresse. Celles qui commencent par `.L` restent privées au fichier. La dernière
ligne déclare que la pile ne contient pas de code à exécuter. Un commentaire commence par `#`.

## Une boucle

`int64_t somme(const int64_t *t, size_t n)`. On teste avant le premier tour, car `n` peut être nul :

```asm
somme:
    xor eax, eax              # total = 0 : x xor x vaut 0, et les 32 bits hauts passent à zéro
    xor ecx, ecx              # i = 0
.Lboucle:
    cmp rcx, rsi
    jae .Lfini                # i >= n, comparés sans signe : un size_t
    add rax, [rdi + rcx*8]    # total += t[i]
    add rcx, 1
    jmp .Lboucle
.Lfini:
    ret
```

## La convention d'appel

Deux fonctions écrites séparément doivent s'accorder. Sous Linux x86-64 :

- les arguments (entiers, adresses) arrivent dans `rdi`, `rsi`, `rdx`, `rcx`, `r8`, `r9`, le résultat repart dans `rax` ;
- `rbx`, `rbp`, `r12` à `r15` sont **préservés** : la fonction appelée les rend comme elle les a reçus, `rsp` aussi ;
- tous les autres peuvent changer pendant un `call`, y compris ceux des arguments ;
- d'un argument de 32 bits, seuls les 32 bits bas comptent : la moitié haute peut contenir n'importe quoi.

`rsp` contient l'adresse du sommet de la **pile**, qui grandit vers les adresses basses. `push rbx` enlève 8 à `rsp` et y
écrit `rbx` ; `pop rbx` relit et ajoute 8. Le P8 gardait l'adresse de retour dans `r3`, qu'un second appel écrasait. Ici, `call`
l'empile et `ret` la dépile : tout ce que tu empiles doit être dépilé avant `ret`, dans l'ordre inverse.

**Juste avant un `call`, `rsp` doit être un multiple de 16.** Au début d'une fonction, il lui manque 8 : l'adresse de retour
vient d'être empilée. Un nombre impair de `push` le remet d'aplomb ; pour un nombre pair, ajoute `sub rsp, 8`, puis
`add rsp, 8` avant les `pop`. Exemple, `mesurer(a) - mesurer(b)` :

```asm
difference:
    push rbx                  # un push : rsp est de nouveau multiple de 16
    mov rbx, rsi              # b survivra au premier appel
    call mesurer              # a est déjà dans rdi
    mov rdi, rbx
    mov rbx, rax              # mesurer(a) survivra au second
    call mesurer
    sub rbx, rax
    mov rax, rbx
    pop rbx
    ret
```

Laisser b dans `rsi` marcherait seulement si `mesurer` n'y touche pas. Et oublier `push rbx` donnerait le bon résultat, en
abîmant une valeur de l'appelant : c'est le bogue du ticket.

L'adresse d'une fonction est une valeur comme une autre. En C, `int32_t (*f)(int32_t)` déclare `f`, l'adresse d'une
fonction qui prend un `int32_t` et en rend un. Si `rbx` contient cette adresse, `call rbx` appelle la fonction.

## Lire ce que gcc écrit

`gcc -S -O1 -masm=intel cout.c` crée `cout.s`. Pour `return puces * prix + fixe;`, avec trois `int64_t`, il contient
surtout `imul rdi, rsi`, puis `lea rax, [rdi+rdx]`, puis `ret`. Ignore `endbr64`, une protection contre certaines attaques,
et les lignes qui commencent par un point. gcc écrit `4[rdx]` pour `[rdx + 4]`, et remplace souvent un saut par une copie
sous condition : après `cmp a, b`, `cmovg eax, edx` copie seulement si a > b. Avec `-O0`, sans optimisation, chaque variable
passe par la pile et le code est bien plus long. Pour un fichier déjà traduit, `objdump -d -M intel cout.o` montre les
instructions et leurs octets.
