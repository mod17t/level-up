# Lanceur Level Up : exécuté par CPython 3.12 compilé en WebAssembly (WASI), dans un système de fichiers en mémoire.
#
# Modèle de menace : le code de l'apprenant s'exécute dans le MÊME interpréteur que ce lanceur. La sécurité du
# serveur repose sur WebAssembly : pas de réseau, pas de processus, pas de fichier du serveur, mémoire plafonnée
# (voir worker.js). Le verdict, lui, est protégé par trois défenses empilées (audit du 15 décembre 2026, SITE-02) :
# 1. une vérification statique du code de l'apprenant, avant toute exécution : rien de ce qui sert à inspecter ou
#    modifier l'interpréteur (cadres d'exécution, ramasse-miettes, sys.modules, accès dynamiques aux attributs,
#    eval/exec, unittest…) n'est nécessaire à un exercice ;
# 2. un crochet d'audit, impossible à retirer une fois posé, qui refuse à l'exécution les mêmes opérations ;
# 3. une empreinte de unittest, des fonctions natives, de json et de os, et des classes de test, contrôlée à chaque
#    étape d'un test, avec un contrôle de l'ordre des événements (début, résultat, fin) : un code qui réécrit le
#    correcteur rend la correction non valable.
# Le rapport sort sur un canal marqué d'un secret lu puis fermé ; les fichiers de tests sont compilés puis effacés
# avant l'import du code de l'apprenant.
import ast
import io
import json
import os
import pprint
import sys
import traceback
import types
import unittest

MAX_MESSAGE = 4000
MAX_OUTPUT = 64 * 1024
# Ce qu'un test a affiché, gardé au plus (caractères).
PRINTED_CHARS = 4000


class CappedWriter(io.TextIOBase):
    """Sortie de l'apprenant : garde les premiers caractères, jette le reste."""

    def __init__(self, shared):
        self.shared = shared

    def writable(self):
        return True

    def write(self, s):
        s = str(s)
        room = MAX_OUTPUT - self.shared["size"]
        if room > 0:
            self.shared["parts"].append(s[:room])
        if len(s) > room:
            self.shared["truncated"] = True
        self.shared["size"] += len(s)
        return len(s)


def cut(text):
    text = str(text)
    return text if len(text) <= MAX_MESSAGE else text[:MAX_MESSAGE] + "\n… (message tronqué)"


def type_name(exc_type):
    module = getattr(exc_type, "__module__", "")
    return exc_type.__qualname__ if module == "builtins" else f"{module}.{exc_type.__qualname__}"


RECURSION_HINT = (
    "RecursionError : récursion trop profonde (plus de {limit} appels imbriqués). Vérifie que chaque appel se "
    "rapproche du cas de base ; si une telle profondeur est normale pour ces données, remplace la récursion par "
    "une boucle, une pile explicite ou une table."
)


def describe_error(exc, tb, learner_files):
    """« ZeroDivisionError: division by zero (flotte.py, ligne 12) » : la dernière ligne du code de l'apprenant."""
    if isinstance(exc, RecursionError):
        text = RECURSION_HINT.format(limit=sys.getrecursionlimit())
    else:
        text = f"{type(exc).__name__}: {exc}" if str(exc) else type(exc).__name__
    where = None
    for frame in traceback.extract_tb(tb):
        if frame.filename in learner_files:
            where = frame
    if where is not None:
        text += f" ({learner_files[where.filename]}, ligne {where.lineno})"
    return cut(text)


FORBIDDEN_MODULES = {
    "gc", "inspect", "ctypes", "unittest", "traceback", "importlib", "builtins", "code", "codeop", "pdb", "bdb",
    "trace", "tracemalloc", "faulthandler", "pickle", "marshal", "copyreg", "shelve", "runpy", "pkgutil",
    "zipimport", "site", "sysconfig", "_testcapi", "_testinternalcapi", "dis",
}
FORBIDDEN_NAMES = {
    "_getframe", "_current_frames", "_current_exceptions", "settrace", "setprofile", "monitoring", "addaudithook",
    "modules", "f_back", "f_locals", "f_globals", "f_builtins", "f_code", "tb_frame", "tb_next", "gi_frame",
    "cr_frame", "ag_frame", "gi_code", "__subclasses__", "__code__", "__globals__", "__closure__", "__builtins__",
    "__getattribute__", "__dict__", "__import__", "__loader__", "__spec__", "eval", "exec", "compile", "globals",
    "locals", "vars", "breakpoint", "CodeType", "FunctionType", "FrameType", "TracebackType",
}
# Dans une chaîne (str.format peut lire des attributs) : seuls les noms techniques, pour ne pas gêner le texte.
FORBIDDEN_IN_STRINGS = sorted(n for n in FORBIDDEN_NAMES if "_" in n and n != "modules")
DYNAMIC_ACCESS = {"getattr", "setattr", "delattr", "attrgetter", "methodcaller"}


def forbidden_use(tree):
    """(ligne, ce qui est refusé) pour le premier usage interdit, ou None."""
    for node in ast.walk(tree):
        line = getattr(node, "lineno", 0)
        if isinstance(node, ast.Import):
            for alias in node.names:
                if alias.name.split(".")[0] in FORBIDDEN_MODULES:
                    return line, f"import {alias.name}"
        elif isinstance(node, ast.ImportFrom):
            if (node.module or "").split(".")[0] in FORBIDDEN_MODULES:
                return line, f"from {node.module} import …"
            for alias in node.names:
                if alias.name in FORBIDDEN_NAMES:
                    return line, alias.name
        elif isinstance(node, ast.Attribute) and node.attr in FORBIDDEN_NAMES:
            return line, f".{node.attr}"
        elif isinstance(node, ast.Name) and node.id in FORBIDDEN_NAMES and node.id != "modules":
            return line, node.id
        elif isinstance(node, ast.Constant) and isinstance(node.value, str):
            for name in FORBIDDEN_IN_STRINGS:
                if name in node.value:
                    return line, name
        elif isinstance(node, ast.Call):
            fn = node.func
            called = fn.id if isinstance(fn, ast.Name) else fn.attr if isinstance(fn, ast.Attribute) else None
            if called in DYNAMIC_ACCESS:
                names = node.args[1:2] if called in ("getattr", "setattr", "delattr") else node.args
                for arg in names:
                    if not (isinstance(arg, ast.Constant) and isinstance(arg.value, str)):
                        return line, f"{called} avec un nom calculé"
                    if arg.value.split(".")[0] in FORBIDDEN_NAMES:
                        return line, f"{called}({arg.value!r})"
    return None


FORBIDDEN_MESSAGE = (
    "Ton code utilise « {what} » ({file}, ligne {line}), qui sert à inspecter ou modifier l'interpréteur ou le "
    "correcteur. Aucun exercice n'en a besoin : écris la solution avec les outils du cours."
)

DENIED_EVENTS = {
    "sys._getframe", "sys._current_frames", "sys._current_exceptions", "sys.settrace", "sys.setprofile",
    "gc.get_objects", "gc.get_referrers", "gc.get_referents", "code.__new__", "function.__new__",
    "sys.monitoring.register_callback",
}
DENIED_READS = {"f_back", "gi_frame", "cr_frame", "ag_frame"}


def install_audit_hook():
    """Refuse, jusqu'à la fin de l'interpréteur, ce qui permet de remonter jusqu'au lanceur ou de le réécrire."""

    def hook(event, args):
        denied = (
            event in DENIED_EVENTS
            or event.startswith("ctypes.")
            or (event == "object.__getattr__" and len(args) > 1 and args[1] in DENIED_READS)
            or (event == "object.__setattr__" and len(args) > 1 and args[1] == "__code__")
        )
        if denied:
            raise RuntimeError(f"Opération refusée pendant la correction : {event}.")

    sys.addaudithook(hook)


TAMPERED_MESSAGE = (
    "Correction non valable : ton code a modifié le correcteur (unittest, fonctions natives ou classes de test). "
    "Écris la solution sans toucher aux outils de test."
)


TAMPERED_ENTRY = {"status": "error", "type": "Falsification", "message": TAMPERED_MESSAGE}


class Fingerprint:
    """Empreinte des fonctions et descripteurs de modules et de classes protégés (identité des objets)."""

    def __init__(self):
        self.owners = {}

    @staticmethod
    def entries(owner):
        return {k: v for k, v in vars(owner).items() if callable(v) or hasattr(v, "__get__")}

    def protect(self, owner):
        if id(owner) not in self.owners:
            self.owners[id(owner)] = (owner, self.entries(owner))

    def protect_module(self, module):
        self.protect(module)
        for value in list(vars(module).values()):
            if isinstance(value, type) and getattr(value, "__module__", None) == module.__name__:
                for klass in value.__mro__:
                    if klass is not object:
                        self.protect(klass)

    def intact(self):
        for owner, entries in self.owners.values():
            now = self.entries(owner)
            if now.keys() != entries.keys() or any(now[k] is not v for k, v in entries.items()):
                return False
        return True


def main():
    nonce = sys.stdin.readline().strip()
    os.close(0)
    sys.stdin = io.StringIO("")
    config = json.loads(sys.argv[1])
    emit = lambda payload: os.write(1, ("\n@@level-up:" + nonce + " " + json.dumps(payload) + "\n").encode())

    learner_files = {f"/app/{p}": p for p in config["learner"]}

    # 1. Syntaxe du code de l'apprenant, pour un message précis (fichier, ligne).
    for full, rel in learner_files.items():
        try:
            with open(full, encoding="utf-8") as fh:
                compile(fh.read(), full, "exec")
        except SyntaxError as e:
            emit({"syntaxError": {"file": rel, "line": e.lineno or 0, "message": e.msg}})
            return
    for full, rel in learner_files.items():
        with open(full, encoding="utf-8") as fh:
            found = forbidden_use(ast.parse(fh.read(), full))
        if found is not None:
            line, what = found
            emit({"forbidden": {"file": rel, "line": line, "message": FORBIDDEN_MESSAGE.format(what=what, file=rel, line=line)}})
            return

    shared = {"parts": [], "size": 0, "truncated": False}
    output = lambda: {"output": "".join(shared["parts"]), "outputTruncated": shared["truncated"]}

    if config["mode"] == "script":
        with open(f"/app/{config['main']}", encoding="utf-8") as fh:
            code = compile(fh.read(), f"/app/{config['main']}", "exec")
        sys.path.insert(0, "/app")
        sys.stdout = sys.stderr = CappedWriter(shared)
        install_audit_hook()
        error = None
        try:
            exec(code, {"__name__": "__main__", "__file__": f"/app/{config['main']}"})
        except SystemExit:
            pass
        except BaseException as e:
            error = describe_error(e, e.__traceback__, learner_files)
        emit({"completed": True, "error": error, **output()})
        return

    # 2. Les tests sont compilés AVANT tout code de l'apprenant, puis leurs fichiers sont effacés.
    compiled = []
    for rel in config["tests"]:
        full = f"/app/{rel}"
        with open(full, encoding="utf-8") as fh:
            source = fh.read()
        compiled.append((rel, os.path.splitext(os.path.basename(rel))[0], compile(source, full, "exec")))
        os.remove(full)

    # 3. Comparaison « attendu / obtenu » des assertEqual : test(obtenu, attendu, message).
    last = {}
    original = unittest.TestCase.assertEqual

    learner_eq_cache = {}

    def learner_eq(klass):
        """Vrai si l'égalité de cette classe est écrite par l'apprenant."""
        if klass not in learner_eq_cache:
            verdict = False
            for k in klass.__mro__:
                if "__eq__" in vars(k):
                    code = getattr(vars(k)["__eq__"], "__code__", None)
                    verdict = code is not None and code.co_filename in learner_files
                    break
            learner_eq_cache[klass] = verdict
        return learner_eq_cache[klass]

    def joker(a, b, depth=0):
        """Une valeur de l'apprenant comparée à une valeur d'un autre type : son __eq__ ne doit pas décider."""
        ta, tb = type(a), type(b)
        if ta is not tb and (learner_eq(ta) or learner_eq(tb)):
            return True
        if depth >= 6:
            return False
        if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)) and len(a) == len(b):
            kinds = set(map(type, a)) | set(map(type, b))
            if any(learner_eq(k) or issubclass(k, (list, tuple, dict)) for k in kinds):
                return any(joker(x, y, depth + 1) for x, y in zip(a, b))
        elif isinstance(a, dict) and isinstance(b, dict):
            kinds = set(map(type, a.values())) | set(map(type, b.values()))
            if any(learner_eq(k) or issubclass(k, (list, tuple, dict)) for k in kinds):
                return any(joker(a[k], b[k], depth + 1) for k in a if k in b)
        return False

    def assert_equal(self, first, second, msg=None):
        if joker(first, second):
            raise self.failureException(
                msg if msg is not None else "La valeur renvoyée n'est pas du type attendu : son égalité est redéfinie par ton code."
            )
        try:
            original(self, first, second, msg)
        except AssertionError:
            if config.get("compare"):
                last["comparison"] = {"actual": pprint.pformat(first, width=72), "expected": pprint.pformat(second, width=72)}
                last["msg"] = None if msg is None else str(msg)
            raise

    unittest.TestCase.assertEqual = assert_equal
    unittest.TestCase.longMessage = bool(config.get("longMessage", True))

    sys.path.insert(0, "/app")
    sys.stdout = sys.stderr = CappedWriter(shared)

    loader = unittest.TestLoader()
    skip = set(config.get("skip", []))
    expected, suites, import_errors = [], [], []
    tampered = []

    # 4. Empreinte des outils de test, posée avant le premier import du code de l'apprenant.
    fingerprint = Fingerprint()
    for mod_name in [m for m in list(sys.modules) if m == "unittest" or m.startswith("unittest.")]:
        fingerprint.protect_module(sys.modules[mod_name])
    for mod_name in ("builtins", "json", "json.encoder", "json.decoder", "os", "posix", "io"):
        if mod_name in sys.modules:
            fingerprint.protect_module(sys.modules[mod_name])
    install_audit_hook()

    def check():
        if not tampered and not fingerprint.intact():
            tampered.append(True)

    for rel, name, code in compiled:
        module = types.ModuleType(name)
        module.__file__ = f"/app/{rel}"
        sys.modules[name] = module
        try:
            exec(code, module.__dict__)
        except BaseException as e:
            import_errors.append({"file": rel, "type": type_name(type(e)), "message": describe_error(e, e.__traceback__, learner_files)})
            continue
        check()
        fingerprint.protect_module(module)
        for obj in list(module.__dict__.values()):
            if isinstance(obj, type) and issubclass(obj, unittest.TestCase) and obj.__module__ == name:
                # Ordre d'écriture dans le fichier (unittest trie par nom).
                line = lambda m: getattr(getattr(getattr(obj, m), "__code__", None), "co_firstlineno", 0)
                methods = sorted(loader.getTestCaseNames(obj), key=line)
                expected.extend(f"{obj.__name__}::{m}" for m in methods)
                # Reprise après un arrêt de l'interpréteur : les tests déjà joués ne sont pas relancés.
                suites.append(unittest.TestSuite(obj(m) for m in methods if f"{obj.__name__}::{m}" not in skip))

    # Avancement, test par test : si l'interpréteur est arrêté (délai, pile épuisée…), le correcteur sait
    # quels tests ont fini, avec quel résultat, et lequel était en cours.
    emit({"event": "plan", "expected": expected, "importErrors": import_errors})

    records = {}
    subtest_failures = {}

    def test_id(test):
        return f"{type(test).__name__}::{getattr(test, '_testMethodName', '?')}"

    def build(status, err=None, message=None):
        entry = {"status": status}
        if err is not None:
            exc_type, exc, tb = err
            entry["type"] = type_name(exc_type)
            if status == "failed" and isinstance(exc, AssertionError):
                comparison = last.pop("comparison", None)
                msg = last.pop("msg", None)
                if comparison is not None:
                    entry["comparison"] = comparison
                    entry["message"] = cut(msg if msg else "Les deux valeurs diffèrent.")
                else:
                    entry["message"] = cut(str(exc) or "Assertion échouée.")
            else:
                entry["message"] = describe_error(exc, tb, learner_files)
        elif message is not None:
            entry["message"] = cut(message)
        last.clear()
        return entry

    def record(test, status, err=None, message=None):
        records.setdefault(test_id(test), build(status, err, message))

    # Ordre attendu des événements d'un test : début, résultat(s), fin. Un succès est toujours seul. Un événement
    # hors de cet ordre (appel forgé par le code de l'apprenant) rend la correction non valable.
    state = {"current": None, "outcome": None}

    def begin(test):
        check()
        if state["current"] is not None:
            tampered.append(True)
        state["current"], state["outcome"] = test_id(test), None

    def outcome(test, success):
        check()
        if state["current"] != test_id(test) or state["outcome"] == "success" or (success and state["outcome"] is not None):
            tampered.append(True)
        state["outcome"] = "success" if success else "problem"

    def finish(test):
        check()
        if state["current"] != test_id(test):
            tampered.append(True)
        state["current"] = None

    class Result(unittest.TestResult):
        def startTest(self, test):
            begin(test)
            # Début de ce que ce test affiche (print…), montré sous le test s'il est visible.
            state["mark"] = len(shared["parts"])
            super().startTest(test)
            emit({"event": "start", "id": test_id(test)})

        def stopTest(self, test):
            super().stopTest(test)
            finish(test)
            tid = test_id(test)
            entry = records.get(tid) or subtest_failures.get(tid)
            printed = "".join(shared["parts"][state.get("mark", len(shared["parts"])):])[:PRINTED_CHARS]
            if entry is not None and printed and not tampered:
                entry["printed"] = printed
            if entry is not None:
                emit({"event": "done", "id": tid, "entry": TAMPERED_ENTRY if tampered else entry})

        def addSuccess(self, test):
            outcome(test, True)
            record(test, "passed")

        def addFailure(self, test, err):
            outcome(test, False)
            record(test, "failed", err)

        def addError(self, test, err):
            if isinstance(test, unittest.TestCase):
                outcome(test, False)
                record(test, "error", err)
            else:
                # Erreur de setUpClass / tearDownClass : les tests de la classe ne sont pas exécutés.
                import_errors.append({"file": str(test), "type": type_name(err[0]), "message": describe_error(err[1], err[2], learner_files)})

        def addSkip(self, test, reason):
            outcome(test, False)
            record(test, "skipped", message=reason)

        def addExpectedFailure(self, test, err):
            outcome(test, True)
            record(test, "passed")

        def addUnexpectedSuccess(self, test):
            outcome(test, False)
            record(test, "failed", message="Ce test devait échouer.")

        def addSubTest(self, test, subtest, err):
            check()
            if state["current"] != test_id(test):
                tampered.append(True)
            if err is None or test_id(test) in subtest_failures:
                return
            entry = build("failed" if issubclass(err[0], AssertionError) else "error", err)
            params = subtest._subDescription()
            # Les paramètres d'un sous-test caché sont des données du test : jamais affichés.
            if config.get("longMessage", True) and params and params != "(<subtest>)":
                entry["message"] = cut(f"{params} {entry.get('message', '')}".strip())
            subtest_failures[test_id(test)] = entry

    result = Result()
    for suite in suites:
        suite.run(result)
    for tid, entry in subtest_failures.items():
        records.setdefault(tid, entry)
    check()
    if state["current"] is not None:
        tampered.append(True)

    sys.stdout, sys.stderr = sys.__stdout__, sys.__stderr__
    if tampered:
        records = {tid: TAMPERED_ENTRY for tid in expected}
    emit({"completed": True, "expected": expected, "records": records, "importErrors": import_errors, "tampered": bool(tampered), **output()})


main()
