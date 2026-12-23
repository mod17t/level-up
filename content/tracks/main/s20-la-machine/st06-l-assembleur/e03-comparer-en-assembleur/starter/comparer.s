.intel_syntax noprefix
.text

# int64_t maximum(int64_t a, int64_t b)
.globl maximum
maximum:
    mov rax, rdi                  # on suppose que a est le plus grand
    # à compléter : comparer a et b, puis sauter si a convient

.Lmaximum_fin:
    ret

# int64_t absolue(int64_t x)
.globl absolue
absolue:
    mov rax, rdi
    # à compléter

.Labsolue_fin:
    ret

# uint32_t maximum_naturels(uint32_t a, uint32_t b)
.globl maximum_naturels
maximum_naturels:
    # à compléter
    ret

.section .note.GNU-stack,"",@progbits
