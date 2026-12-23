import heapq


class Classement:
    """Les k envois les plus lourds reçus jusqu'ici."""

    def __init__(self, k):
        self.k = k
        self.tas = []        # tas min des k plus lourds : le plus léger d'entre eux au sommet

    def ajouter(self, poids):
        if len(self.tas) < self.k:
            heapq.heappush(self.tas, poids)
        elif poids > self.tas[0]:
            heapq.heapreplace(self.tas, poids)

    def top(self):
        """Les k plus grands poids, du plus lourd au plus léger."""
        return sorted(self.tas, reverse=True)
