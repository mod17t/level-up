.intel_syntax noprefix
.text

# int64_t maximum(int64_t a, int64_t b)
.globl maximum
maximum:
    mov rax, rdi                  # on suppose que a est le plus grand
    cmp rdi, rsi
    jge .Lmaximum_fin
    mov rax, rsi
.Lmaximum_fin:
    ret

# int64_t absolue(int64_t x)
.globl absolue
absolue:
    mov rax, rdi
    cmp rax, 0
    jge .Labsolue_fin
    neg rax
.Labsolue_fin:
    ret

# uint32_t maximum_naturels(uint32_t a, uint32_t b)
.globl maximum_naturels
maximum_naturels:
    mov eax, edi
    cmp edi, esi
    jae .Lnaturels_fin
    mov eax, esi
.Lnaturels_fin:
    ret

.section .note.GNU-stack,"",@progbits
