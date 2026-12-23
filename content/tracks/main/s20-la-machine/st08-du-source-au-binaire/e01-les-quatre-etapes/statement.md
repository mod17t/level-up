## Ticket SIL-1881 · Exemple commenté : les quatre étapes

Avant d'écrire l'éditeur de liens du P8, l'équipe regarde travailler celui de l'ordinateur. Le programme est minuscule ; `puts`
affiche une chaîne, puis passe à la ligne :

```c
#include <stdio.h>
#define BANC "Banc P8 pret"

int main(void) {
    puts(BANC);
    return 0;
}
```

Les sorties ci-dessous sont celles de gcc 13 sous Linux ; `…` remplace des lignes sans intérêt ici.

**1. Le préprocesseur.** `gcc -E bonjour.c -o bonjour.i` crée un fichier de 820 lignes. L'une annonce `puts`, et les dernières sont
le programme, où `BANC` a été remplacé :

```c
extern int puts (const char *__s);
…
int main(void) {
    puts("Banc P8 pret");
    return 0;
}
```

**2. Le compilateur.** `gcc -S -O1 -masm=intel bonjour.c` crée `bonjour.s`. L'étiquette `.LC0` nomme la chaîne, rangée à part, dans
les données :

```asm
.LC0:
    .string "Banc P8 pret"
main:
    endbr64
    sub rsp, 8
    lea rdi, .LC0[rip]
    call puts@PLT
    mov eax, 0
    add rsp, 8
    ret
```

`.LC0[rip]` désigne la chaîne par son écart avec l'instruction en cours. `@PLT` signale une fonction qui sera sans doute dans une
bibliothèque.

**3. L'assembleur.** `gcc -c -O1 bonjour.c` crée `bonjour.o`. Les instructions sont devenues des octets. `nm bonjour.o`, puis
`objdump -d -M intel bonjour.o`, puis `objdump -r bonjour.o` montrent :

```text
0000000000000000 r .LC0
0000000000000000 T main
                 U puts

   8:  48 8d 3d 00 00 00 00   lea  rdi,[rip+0x0]
   f:  e8 00 00 00 00         call 14 <main+0x14>
…
OFFSET           TYPE              VALUE
000000000000000b R_X86_64_PC32     .LC0-0x0000000000000004
0000000000000010 R_X86_64_PLT32    puts-0x0000000000000004
```

Deux trous de quatre octets, aux positions 0xb et 0x10 ; deux relocations qui disent quoi y mettre.

**4. L'éditeur de liens.** `gcc bonjour.o -o bonjour` place `main` à 0x1149, trouve `puts` dans la bibliothèque standard, et remplit
les trous. `objdump -d -M intel bonjour` montre maintenant :

```text
    1151:  48 8d 3d ac 0e 00 00   lea  rdi,[rip+0xeac]        # 2004
    1158:  e8 f3 fe ff ff         call 1050 <puts@plt>
```

L'instruction après `lea` est à 0x1158, et 0x1158 + 0xeac = 0x2004 : c'est là que la chaîne a été rangée. Le programme affiche
`Banc P8 pret`.
