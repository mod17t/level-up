"""Moteur de règles de Volta : déductions et preuves."""


def consequences(regles, faits):
    """Tous les faits qui se déduisent des règles à partir des faits de départ."""
    raise NotImplementedError


def preuve(regles, faits, but):
    """Indices de règles qui établissent but, [] s'il est déjà connu, None s'il ne peut pas l'être."""
    raise NotImplementedError
