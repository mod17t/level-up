Propriété P(n) : toute zone 2ⁿ × 2ⁿ privée d'une case se pave en dalles en L. Base : pour n = 0, la zone est
réduite à la case retirée, il n'y a rien à paver. Hypothèse : P(n − 1) est vraie, pour un n ≥ 1. Hérédité : on
coupe la zone en quatre quarts 2ⁿ⁻¹ × 2ⁿ⁻¹. La case retirée est dans l'un d'eux. Les trois cases des autres quarts
qui touchent le centre forment un L : on y pose une dalle. Chaque quart a maintenant exactement une case
indisponible, et l'hypothèse le pave. Les quatre pavages et la dalle centrale ne se chevauchent pas, et couvrent
tout sauf la case retirée. La fonction suit chaque phrase : le cas d'une case est la base, la dalle du centre est
l'hérédité, et les quatre appels récursifs utilisent l'hypothèse.
