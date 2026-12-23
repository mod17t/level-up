"""Bords, période et complétion en palindrome des codes de tri."""


def bords(code):
    """Longueurs des bords non vides du code, de la plus grande à la plus petite."""
    raise NotImplementedError


def periode(code):
    """Plus petite période du code (ValueError s'il est vide)."""
    raise NotImplementedError


def completer_en_miroir(code):
    """Plus court palindrome qui commence par le code."""
    raise NotImplementedError
