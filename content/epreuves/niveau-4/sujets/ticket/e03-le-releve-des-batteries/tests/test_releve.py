import unittest

from releve import analyser


class TestReleve(unittest.TestCase):
    def test_exemple(self):
        """Un robot, des lignes dans le désordre et une ligne abîmée."""
        resultat = analyser([
            "2026-05-03T02:20:00+00:00 robot=R-12 batterie=70",
            "2026-05-03T02:00:00+00:00 batterie=90 robot=R-12 position=1,1",
            "",
            "2026-05-03T02:10:00+00:00 robot=R-12 batterie=sept",
            "2026-05-03T02:10:00+00:00 robot=R-12 batterie=64",
        ])
        self.assertEqual(resultat, {
            "robots": {"R-12": {"releves": 3, "minimum": 64, "derniere": 70, "a_surveiller": False}},
            "rejetees": [4],
        })


if __name__ == "__main__":
    unittest.main()
