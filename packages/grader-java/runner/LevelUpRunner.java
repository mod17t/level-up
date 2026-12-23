import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.FileDescriptor;
import java.io.FileOutputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Stream;
import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaCompiler;
import javax.tools.JavaFileObject;
import javax.tools.StandardJavaFileManager;
import javax.tools.ToolProvider;
import org.junit.platform.engine.FilterResult;
import org.junit.platform.engine.TestExecutionResult;
import org.junit.platform.engine.discovery.ClassSelector;
import org.junit.platform.engine.support.descriptor.MethodSource;
import org.junit.platform.launcher.Launcher;
import org.junit.platform.launcher.LauncherDiscoveryRequest;
import org.junit.platform.launcher.PostDiscoveryFilter;
import org.junit.platform.launcher.TestExecutionListener;
import org.junit.platform.launcher.TestIdentifier;
import org.junit.platform.launcher.TestPlan;
import org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder;
import org.junit.platform.launcher.core.LauncherFactory;

import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

/**
 * Lanceur du correcteur Java : compile le code de l'apprenant et les tests, puis exécute les tests avec JUnit,
 * dans une seule JVM.
 *
 * Usage : java -cp junit.jar:runner LevelUpRunner <dossier des sources> <dossier de sortie>
 * Entrée standard : secret du rapport final, secret de l'avancement, tests à sauter (séparés par des tabulations).
 *
 * Modèle de menace : le code de l'apprenant tourne dans la même JVM que JUnit. Le rapport final est signé par un
 * secret qui ne vit que dans une variable locale de main, hors de portée de la réflexion ; un rapport sans ce
 * secret est ignoré. Le secret de l'avancement est atteignable (champ de l'écouteur) : un événement forgé ne peut
 * changer que l'affichage d'une exécution déjà interrompue, jamais en faire une réussite (voir src/index.js).
 * Le canal est le descripteur de la sortie standard, capturé avant toute exécution du code de l'apprenant ; ce
 * que l'apprenant affiche va dans un tampon plafonné.
 */
public final class LevelUpRunner {
    private static final int OUTPUT_BYTES = 64 * 1024;
    private static final int MESSAGE_CHARS = 4000;
    /** Ce que le code affiche pendant un test : plafond par test, puis pour l'ensemble des tests. */
    private static final int PRINTED_CHARS = 4000;
    private static final int PRINTED_BYTES = 8000;
    private static final int PRINTED_TOTAL_BYTES = 128 * 1024;
    private static final int MAX_TESTS = 500;
    private static final int MAX_EVENTS = 4000;

    private LevelUpRunner() {
    }

    public static void main(String[] args) throws Exception {
        Locale.setDefault(Locale.ROOT);
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
        String finalSecret = in.readLine();
        String progressSecret = in.readLine();
        String skipLine = in.readLine();
        Set<String> skip = new HashSet<>();
        if (skipLine != null && !skipLine.isEmpty()) {
            for (String id : skipLine.split("\t")) {
                skip.add(id);
            }
        }
        Path sources = Path.of(args[0]);
        Path out = Path.of(args[1]);

        PrintStream channel = new PrintStream(new FileOutputStream(FileDescriptor.out), true, StandardCharsets.UTF_8);
        CappedOutput captured = new CappedOutput(OUTPUT_BYTES);
        PrintStream learnerOut = new PrintStream(captured, true, StandardCharsets.UTF_8);
        System.setOut(learnerOut);
        System.setErr(learnerOut);

        // 1. Compilation, en mémoire du processus (une JVM de moins à démarrer).
        List<Path> files;
        try (Stream<Path> walk = Files.walk(sources)) {
            files = walk.filter(p -> p.toString().endsWith(".java")).sorted().toList();
        }
        JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
        DiagnosticCollector<JavaFileObject> diagnostics = new DiagnosticCollector<>();
        Files.createDirectories(out);
        boolean compiled;
        try (StandardJavaFileManager fm = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            List<String> options = List.of("-d", out.toString(), "-cp", System.getProperty("java.class.path"),
                    "-encoding", "UTF-8", "-Xlint:none", "-nowarn", "-proc:none");
            compiled = compiler.getTask(null, fm, diagnostics, options, null, fm.getJavaFileObjectsFromPaths(files)).call();
        }
        if (!compiled) {
            StringBuilder errors = new StringBuilder("[");
            int n = 0;
            for (Diagnostic<? extends JavaFileObject> d : diagnostics.getDiagnostics()) {
                if (d.getKind() != Diagnostic.Kind.ERROR || n >= 20) {
                    continue;
                }
                String file = d.getSource() == null ? "" : sources.toAbsolutePath().relativize(Path.of(d.getSource().toUri())).toString();
                if (n++ > 0) {
                    errors.append(',');
                }
                errors.append("{\"file\":").append(json(file)).append(",\"line\":").append(d.getLineNumber())
                        .append(",\"message\":").append(json(truncate(d.getMessage(Locale.ROOT)))).append('}');
            }
            errors.append(']');
            emit(channel, finalSecret, "{\"event\":\"report\",\"compileErrors\":" + errors + "}");
            Runtime.getRuntime().halt(0);
        }

        // 2. Les classes compilées passent en mémoire, puis les sources (tests cachés compris) et les classes sont
        //    effacées du disque : le code de l'apprenant, qui s'exécute ensuite, ne peut plus les lire.
        Map<String, byte[]> classes = new HashMap<>();
        try (Stream<Path> walk = Files.walk(out)) {
            for (Path p : walk.filter(p -> p.toString().endsWith(".class")).toList()) {
                String name = out.relativize(p).toString().replace('/', '.').replaceAll("\\.class$", "");
                classes.put(name, Files.readAllBytes(p));
            }
        }
        deleteTree(sources);
        deleteTree(out);
        ClassLoader loader = new MemoryClassLoader(classes, LevelUpRunner.class.getClassLoader());
        Thread.currentThread().setContextClassLoader(loader);
        PostDiscoveryFilter skipFilter = descriptor -> {
            String id = methodId(descriptor.getSource().orElse(null));
            return id != null && skip.contains(id) ? FilterResult.excluded("déjà joué") : FilterResult.included("à jouer");
        };
        List<ClassSelector> selectors = new ArrayList<>();
        for (String name : new TreeSet<>(classes.keySet())) {
            if (!name.contains("$")) {
                selectors.add(selectClass(loader, name));
            }
        }
        LauncherDiscoveryRequest request = LauncherDiscoveryRequestBuilder.request()
                .selectors(selectors)
                .filters(skipFilter)
                .build();
        Launcher launcher = LauncherFactory.create();
        TestPlan plan = launcher.discover(request);
        Reporter reporter = new Reporter(channel, progressSecret, captured);
        try {
            launcher.execute(plan, reporter);
        } catch (OutOfMemoryError e) {
            // JUnit relance cette erreur au lieu d'en faire un échec : le test en cours est marqué, et les
            // suivants sont rejoués dans une nouvelle JVM.
            reporter.abort("memory");
            Runtime.getRuntime().halt(3);
        }

        StringBuilder report = new StringBuilder("{\"event\":\"report\",\"expected\":");
        report.append(jsonList(reporter.expected)).append(",\"tests\":[");
        for (int i = 0; i < reporter.results.size(); i++) {
            if (i > 0) {
                report.append(',');
            }
            report.append(reporter.results.get(i));
        }
        report.append("],\"output\":").append(json(captured.text())).append('}');
        emit(channel, finalSecret, report.toString());
        Runtime.getRuntime().halt(0);
    }

    static void deleteTree(Path root) throws java.io.IOException {
        if (!Files.exists(root)) {
            return;
        }
        try (Stream<Path> walk = Files.walk(root)) {
            for (Path p : walk.sorted(Comparator.reverseOrder()).toList()) {
                Files.delete(p);
            }
        }
    }

    /** Les classes compilées, servies depuis la mémoire ; aucune ressource n'est exposée. */
    static final class MemoryClassLoader extends ClassLoader {
        private final Map<String, byte[]> classes;

        MemoryClassLoader(Map<String, byte[]> classes, ClassLoader parent) {
            super(parent);
            this.classes = classes;
        }

        @Override
        protected Class<?> findClass(String name) throws ClassNotFoundException {
            byte[] bytes = classes.remove(name);
            if (bytes == null) {
                throw new ClassNotFoundException(name);
            }
            return defineClass(name, bytes, 0, bytes.length);
        }
    }

    /** « Classe::méthode » pour une méthode de test, ou null. */
    static String methodId(Object source) {
        if (source instanceof MethodSource m) {
            String cls = m.getClassName();
            return cls.substring(cls.lastIndexOf('.') + 1) + "::" + m.getMethodName();
        }
        return null;
    }

    static void emit(PrintStream channel, String secret, String body) {
        synchronized (channel) {
            channel.print("@@LU " + secret + " " + body + "\n");
            channel.flush();
        }
    }

    static String truncate(String s) {
        if (s == null) {
            return null;
        }
        return s.length() > MESSAGE_CHARS ? s.substring(0, MESSAGE_CHARS) + "…" : s;
    }

    static String json(String s) {
        if (s == null) {
            return "null";
        }
        StringBuilder b = new StringBuilder(s.length() + 2).append('"');
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '"' -> b.append("\\\"");
                case '\\' -> b.append("\\\\");
                case '\n' -> b.append("\\n");
                case '\r' -> b.append("\\r");
                case '\t' -> b.append("\\t");
                default -> {
                    if (c < 0x20 || Character.isSurrogate(c) && !validSurrogate(s, i)) {
                        b.append(String.format("\\u%04x", (int) (c < 0x20 ? c : 0xfffd)));
                    } else {
                        b.append(c);
                    }
                }
            }
        }
        return b.append('"').toString();
    }

    private static boolean validSurrogate(String s, int i) {
        char c = s.charAt(i);
        if (Character.isHighSurrogate(c)) {
            return i + 1 < s.length() && Character.isLowSurrogate(s.charAt(i + 1));
        }
        return i > 0 && Character.isHighSurrogate(s.charAt(i - 1));
    }

    static String jsonList(Iterable<String> items) {
        StringBuilder b = new StringBuilder("[");
        for (String item : items) {
            if (b.length() > 1) {
                b.append(',');
            }
            b.append(json(item));
        }
        return b.append(']').toString();
    }

    /** Ce que l'apprenant affiche : gardé jusqu'au plafond, jeté au-delà. */
    static final class CappedOutput extends OutputStream {
        private final ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        private final ByteArrayOutputStream current = new ByteArrayOutputStream();
        private final int max;
        private int printedTotal;
        boolean truncated;

        CappedOutput(int max) {
            this.max = max;
        }

        @Override
        public synchronized void write(int b) {
            if (current.size() < PRINTED_BYTES) {
                current.write(b);
            }
            if (buffer.size() < max) {
                buffer.write(b);
            } else {
                truncated = true;
            }
        }

        @Override
        public synchronized void write(byte[] b, int off, int len) {
            current.write(b, off, Math.min(Math.max(0, PRINTED_BYTES - current.size()), len));
            int room = Math.max(0, max - buffer.size());
            buffer.write(b, off, Math.min(room, len));
            if (len > room) {
                truncated = true;
            }
        }

        /** Un test commence : ce qui a été affiché avant lui ne lui appartient pas. */
        synchronized void startTest() {
            current.reset();
        }

        /** Ce qui a été affiché depuis le début du test, ou null si rien (ou si le plafond commun est atteint). */
        synchronized String takeTest() {
            int size = current.size();
            if (size == 0 || printedTotal + size > PRINTED_TOTAL_BYTES) {
                current.reset();
                return null;
            }
            printedTotal += size;
            String s = current.toString(StandardCharsets.UTF_8);
            current.reset();
            return s.length() > PRINTED_CHARS ? s.substring(0, PRINTED_CHARS) : s;
        }

        synchronized String text() {
            return buffer.toString(StandardCharsets.UTF_8) + (truncated ? "\n[sortie tronquée]" : "");
        }
    }

    /** Relaie le plan, le début et la fin de chaque test, et garde les résultats pour le rapport final. */
    static final class Reporter implements TestExecutionListener {
        private final PrintStream channel;
        private final String secret;
        private final CappedOutput captured;
        final Set<String> expected = new LinkedHashSet<>();
        final List<String> results = new ArrayList<>();
        private int events;

        Reporter(PrintStream channel, String secret, CappedOutput captured) {
            this.channel = channel;
            this.secret = secret;
            this.captured = captured;
        }

        private void progress(String body) {
            if (events++ < MAX_EVENTS) {
                emit(channel, secret, body);
            }
        }

        void abort(String reason) {
            emit(channel, secret, "{\"event\":\"abort\",\"reason\":" + json(reason) + "}");
        }

        @Override
        public void testPlanExecutionStarted(TestPlan plan) {
            for (TestIdentifier root : plan.getRoots()) {
                for (TestIdentifier t : plan.getDescendants(root)) {
                    String id = methodId(t.getSource().orElse(null));
                    if (id != null && expected.size() < MAX_TESTS) {
                        expected.add(id);
                    }
                }
            }
            progress("{\"event\":\"plan\",\"expected\":" + jsonList(expected) + "}");
        }

        @Override
        public void executionStarted(TestIdentifier t) {
            String id = methodId(t.getSource().orElse(null));
            if (id != null && t.isTest()) {
                captured.startTest();
                progress("{\"event\":\"start\",\"id\":" + json(id) + "}");
            }
        }

        @Override
        public void executionSkipped(TestIdentifier t, String reason) {
            String id = methodId(t.getSource().orElse(null));
            if (id != null) {
                finish(id, t, "skipped", null);
            }
        }

        @Override
        public void executionFinished(TestIdentifier t, TestExecutionResult result) {
            String id = methodId(t.getSource().orElse(null));
            if (id == null || !t.isTest() && result.getStatus() == TestExecutionResult.Status.SUCCESSFUL) {
                return;
            }
            Throwable error = result.getThrowable().orElse(null);
            String status = switch (result.getStatus()) {
                case SUCCESSFUL -> "passed";
                case ABORTED -> "skipped";
                case FAILED -> error instanceof AssertionError ? "failed" : "error";
            };
            finish(id, t, status, error == null ? null : describe(error));
        }

        private void finish(String id, TestIdentifier t, String status, String message) {
            String printed = captured.takeTest();
            String entry = "{\"id\":" + json(id) + ",\"name\":" + json(t.getDisplayName()) + ",\"status\":" + json(status)
                    + (message == null ? "" : ",\"message\":" + json(truncate(message)))
                    + (printed == null ? "" : ",\"printed\":" + json(printed)) + "}";
            if (results.size() < MAX_TESTS) {
                results.add(entry);
            }
            progress("{\"event\":\"done\",\"id\":" + json(id) + ",\"entry\":" + entry + "}");
        }

        /** Le message d'une assertion ; pour une autre erreur, son type, son message et l'endroit où elle a eu lieu. */
        private static String describe(Throwable e) {
            if (e instanceof AssertionError) {
                return String.valueOf(e.getMessage());
            }
            StringBuilder b = new StringBuilder(e.getClass().getName());
            if (e.getMessage() != null) {
                b.append(": ").append(e.getMessage());
            }
            for (StackTraceElement frame : e.getStackTrace()) {
                String file = frame.getFileName();
                if (file != null && frame.getLineNumber() > 0 && !frame.getClassName().startsWith("org.junit.")
                        && !frame.getClassName().startsWith("java.") && !frame.getClassName().startsWith("jdk.")) {
                    b.append(" (").append(file).append(", ligne ").append(frame.getLineNumber()).append(')');
                    break;
                }
            }
            return b.toString();
        }
    }
}
