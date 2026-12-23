Parce qu'il double la capacité à chaque fois : après un redimensionnement de n clés, il faut encore n insertions
avant le suivant. Le coût du redimensionnement se répartit sur ces n insertions, ce qui fait O(1) de plus par
insertion en moyenne : O(1) amorti.
