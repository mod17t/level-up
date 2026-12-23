La liste appartient à l'appelant : la trier sur place changerait l'ordre de ses données sans prévenir, et un appel
suivant ne verrait plus le même lot. Si l'appelant a passé une liste non modifiable, le tri sur place lèverait
même une exception. Une copie laisse l'original intact dans tous les cas.
