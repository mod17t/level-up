.intel_syntax noprefix
.text

# int64_t somme_mesures(const int32_t *t, size_t n)
# t dans rdi, n dans rsi ; le total se construit dans rax
.globl somme_mesures
somme_mesures:
    xor eax, eax
    xor ecx, ecx                  # l'indice i
.Lsomme_boucle:
    cmp rcx, rsi
    jae .Lsomme_fin
    movsxd r8, DWORD PTR [rdi + rcx*4]
    add rax, r8
    add rcx, 1
    jmp .Lsomme_boucle
.Lsomme_fin:
    ret

# size_t compter_au_dessus(const int32_t *t, size_t n, int32_t seuil)
# t dans rdi, n dans rsi, seuil dans edx
.globl compter_au_dessus
compter_au_dessus:
    xor eax, eax
    xor ecx, ecx
.Lcompter_boucle:
    cmp rcx, rsi
    jae .Lcompter_fin
    cmp DWORD PTR [rdi + rcx*4], edx
    jle .Lcompter_suivant
    add rax, 1
.Lcompter_suivant:
    add rcx, 1
    jmp .Lcompter_boucle
.Lcompter_fin:
    ret

.section .note.GNU-stack,"",@progbits
