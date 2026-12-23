.intel_syntax noprefix
.text

# void appliquer(int32_t *t, size_t n, int32_t (*f)(int32_t))
.globl appliquer
appliquer:
    push rbx                      # trois registres préservés : 8 + 3×8 = 32 octets,
    push r12                      # rsp est un multiple de 16 au moment du call
    push r13
    mov rbx, rdi                  # rbx : la case courante
    lea r12, [rdi + rsi*4]        # r12 : l'adresse juste après la dernière case
    mov r13, rdx                  # r13 : f
.Lappliquer_boucle:
    cmp rbx, r12
    je .Lappliquer_fin
    mov edi, [rbx]
    call r13
    mov [rbx], eax
    add rbx, 4
    jmp .Lappliquer_boucle
.Lappliquer_fin:
    pop r13
    pop r12
    pop rbx
    ret

# int64_t accumuler(const int32_t *t, size_t n, int64_t depart, int64_t (*f)(int64_t, int32_t))
.globl accumuler
accumuler:
    push rbx
    push r12
    push r13
    push r14
    sub rsp, 8                    # quatre push : il manque 8 octets pour l'alignement
    mov rbx, rdi
    lea r12, [rdi + rsi*4]
    mov r13, rcx                  # r13 : f
    mov r14, rdx                  # r14 : l'accumulateur
.Laccumuler_boucle:
    cmp rbx, r12
    je .Laccumuler_fin
    mov rdi, r14
    mov esi, [rbx]
    call r13
    mov r14, rax
    add rbx, 4
    jmp .Laccumuler_boucle
.Laccumuler_fin:
    mov rax, r14
    add rsp, 8
    pop r14
    pop r13
    pop r12
    pop rbx
    ret

.section .note.GNU-stack,"",@progbits
