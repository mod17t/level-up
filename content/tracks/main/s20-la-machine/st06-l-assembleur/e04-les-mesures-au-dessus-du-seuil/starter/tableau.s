.intel_syntax noprefix
.text

# int64_t somme_mesures(const int32_t *t, size_t n)
# t dans rdi, n dans rsi ; le total se construit dans rax
.globl somme_mesures
somme_mesures:
    xor eax, eax
    xor ecx, ecx                  # l'indice i
.Lsomme_boucle:
    # à compléter : sortir si i a atteint n

    # à compléter : ajouter la case i au total

    # à compléter : passer à la case suivante
.Lsomme_fin:
    ret

# size_t compter_au_dessus(const int32_t *t, size_t n, int32_t seuil)
# t dans rdi, n dans rsi, seuil dans edx
.globl compter_au_dessus
compter_au_dessus:
    xor eax, eax
    # à compléter
    ret

.section .note.GNU-stack,"",@progbits
