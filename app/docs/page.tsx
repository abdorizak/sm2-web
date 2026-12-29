import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import CopyButton from "@/components/CopyButton";
import DocsSidebar from "./DocsSidebar";
import styles from "./docs.module.css";

export const metadata: Metadata = {
  title: "sm2 docs — command & config reference",
  description:
    "Reference for the sm2 CLI: every command and start flag, migrating from pm2, the full sm2.yaml reference, env files, health checks, server discovery, restart triggers, reboot survival, notifications, and output options.",
};

const NAV: [string, string][] = [
  ["install", "Install"],
  ["quickstart", "Quick start"],
  ["languages", "Languages & runtimes"],
  ["scripts", "Script files & jobs"],
  ["examples", "Examples"],
  ["pm2", "Migrating from pm2"],
  ["sys", "Server discovery"],
  ["commands", "Commands"],
  ["flags", "Start flags"],
  ["config", "Configuration"],
  ["config-reference", "Config reference"],
  ["env", "Environment & env files"],
  ["health", "Health checks"],
  ["triggers", "Restart triggers"],
  ["persistence", "Persistence & boot"],
  ["agent", "The agent"],
  ["files", "Files & variables"],
  ["notifications", "Notifications"],
  ["disk", "Disk-space alerts"],
  ["logrotate", "Log rotation"],
  ["output", "Output & color"],
];

const COMMANDS: [string, string][] = [
  ["start <name> -- <command>", "Start and supervise an app (see start flags below)."],
  ["start <script file>", "Run a script file; sm2 picks the program from its extension (see Script files & jobs)."],
  ["stop <name|all>", "Stop one app, all apps, or a --namespace."],
  ["restart <name|all>", "Restart targets. Alias: reload. --update-env re-reads the shell env."],
  ["delete <name|all>", "Stop and remove from the list. Aliases: del, rm."],
  ["reset <name|all>", "Zero the restart counter."],
  ["signal <sig> <name|all>", "Send a signal (HUP, USR1, TERM, …). Alias: sendSignal."],
  ["status", "Boxed status table. Aliases: ls, ps, list. Flags: --json, -a/--all (everything on the server, same as sys)."],
  ["sys [name]", "Everything running on the server, with CPU and memory per service: systemd services, databases, containers, sm2 apps and unmanaged processes. Pass a name to describe one. Flags: --all, --json."],
  ["describe <name>", "Every parameter of an app. Aliases: info, desc, show."],
  ["logs <name>", "Stream logs. Flags: -f/--follow, --stderr, -n/--lines."],
  ["flush [name]", "Empty log files for one app or all."],
  ["config <sub>", "init · show · validate · reload (see Configuration)."],
  ["import <file>", "Convert a pm2 ecosystem file (.js, .cjs, .mjs, .json, .yml) into sm2.yaml. Flags: --env <name>, -o <path|->, --force."],
  ["notify <sub>", "discord · test · status — set up notifications without a config file."],
  ["set <key> <value>", "Runtime settings: logs.* (log rotation) and disk.* (disk-space alerts). Run bare sm2 set to show current values."],
  ["save", "Snapshot the process list to ~/.sm2/dump.json. Alias: dump."],
  ["resurrect", "Restart the apps from the last save."],
  ["startup", "Generate a launchd/systemd boot service."],
  ["unstartup", "Remove the boot service."],
  ["ping", "Check the agent is up (starts it if not)."],
  ["kill", "Stop the agent and every managed app, and wait until they have exited. The next command brings the apps back."],
  ["update", "Update sm2 to the latest release. --check to only check."],
  ["version", "Print the sm2 version."],
];

const FLAGS: [string, string][] = [
  ["-- <command…>", "The command to run, passed after --. e.g. -- npm run start"],
  ["--name <name>", "App name. Default: the first argument, or a script's file name without its extension."],
  ["--interpreter <program>", "Program that runs a script file. Default: by extension. none runs the file directly."],
  ["--cmd <shell>", "Optional: a shell one-liner instead of -- (for pipes / &&)."],
  ["--dir, --cwd <path>", "Working directory (default: where you ran sm2)."],
  ["-e, --env KEY=VALUE", "Environment variable (repeatable). Wins over --env-file."],
  ["--env-file <path>", "Load variables from a .env file (repeatable, later wins). Re-read on every restart."],
  ["--restart <policy>", "always | on-failure | never. Default: on-failure."],
  ["--max-retries <n>", "Cap auto-restarts (0 = unlimited). Alias: --max-restarts."],
  ["--min-uptime <dur>", "With --max-retries: only runs shorter than this count as failures (pm2's min_uptime)."],
  ["-i, --instances <n>", "Launch N copies as <name>-0 … <name>-(N-1)."],
  ["--namespace <ns>", "Group the app for bulk targeting."],
  ["--no-autorestart", "Never restart automatically (= --restart never)."],
  ["--no-autostart", "Register the app without starting it. With --cron-restart, its first run is at the scheduled time."],
  ["--kill-timeout <dur>", "Grace before SIGKILL, e.g. 10s. Default: 5s."],
  ["--restart-delay <dur>", "Fixed delay between restarts, e.g. 500ms."],
  ["--exp-backoff-restart-delay <dur>", "Exponential backoff base (capped at 30s)."],
  ["--max-memory-restart <size>", "Restart over a memory limit, e.g. 150M, 1G."],
  ["--watch", "Restart when files change."],
  ["--ignore-watch <frag>", "Path fragment to ignore while watching (repeatable)."],
  ["--cron-restart <expr>", "Run on a 5-field cron schedule: restarts a running app, or runs a finished one again."],
  ["--health <check>", "Health check: http(s)://URL, tcp://host:port, or a shell command."],
  ["--health-interval <dur>", "Time between checks. Default: 30s."],
  ["--health-timeout <dur>", "Time one check may take. Default: 5s."],
  ["--health-retries <n>", "Consecutive failures before a restart. Default: 3."],
];

// [runtime, start line, note] — every entry is a plain terminal command; sm2
// adds supervision around it, never language-specific behavior.
const RUNTIMES: [string, string, string][] = [
  ["Node.js", "sm2 start web -- npm run start", "npm/yarn/pnpm scripts or node server.js — sm2 signals the whole process tree, so wrappers are fine."],
  ["Bun / Deno", "sm2 start api -- bun run index.ts", "Same story: deno run --allow-net main.ts works too."],
  ["Python", "sm2 start worker -- python3 worker.py", "For a venv, use its interpreter directly: -- /srv/app/venv/bin/python worker.py (no activate needed)."],
  ["Go", "sm2 start api -- ./api", "Supervise the compiled binary. go run works, but see the production tip below."],
  ["Rust", "sm2 start svc -- ./target/release/svc", "Build with --release, run the artifact."],
  ["Java / JVM", "sm2 start app -- java -jar app.jar", "Kotlin, Scala, Spring Boot — anything java launches."],
  ["PHP", "sm2 start site -- php -S 0.0.0.0:8000", "Or a long-running worker: php artisan queue:work."],
  ["Ruby", "sm2 start web -- bundle exec puma", "bundle exec keeps the right gem versions."],
  [".NET", "sm2 start app -- dotnet App.dll", "Publish first; dotnet run is the dev loop."],
  ["Shell / anything", "sm2 start backup -- ./backup.sh", "Any executable file. For pipes or &&, use --cmd \"…\"."],
  ["Docker", "sm2 start cache -- docker run --rm redis", "Run the container in the foreground (no -d) so sm2 owns its lifecycle."],
];

// [key, default, CLI flag, meaning]: every key an app accepts in sm2.yaml.
const APP_KEYS: string[][] = [
  ["command", "required", "-- <cmd> · --cmd", "The command line to run (through sh -c, so pipes and && work)."],
  ["directory", "the config file's folder", "--dir", "Working directory. Relative paths are relative to the config file."],
  ["namespace", "default", "--namespace", "A group you can stop/restart together: sm2 restart --namespace web."],
  ["instances", "1", "-i", "Run N copies as <name>-0 … <name>-(N-1). Each gets NODE_APP_INSTANCE and SM2_INSTANCE = 0, 1, …"],
  ["instance_var", "—", "—", "An extra variable that also receives the instance index (pm2's instance_var)."],
  ["restart.policy", "on-failure", "--restart", "always (any exit) · on-failure (non-zero exit) · never."],
  ["restart.max_retries", "0 = unlimited", "--max-retries", "Stop restarting after this many restarts."],
  ["restart.min_uptime", "—", "--min-uptime", "If set, only runs shorter than this count toward max_retries (crash-loop protection, like pm2)."],
  ["restart_delay", "1s", "--restart-delay", "Fixed wait before each restart."],
  ["exp_backoff_restart_delay", "—", "--exp-backoff-restart-delay", "Exponential backoff starting at this delay, doubling up to 30s."],
  ["kill_timeout", "5s", "--kill-timeout", "Grace period between SIGTERM and SIGKILL when stopping."],
  ["environment", "—", "-e KEY=VALUE", "Variables for the app. They win over everything else."],
  ["env_file", "—", "--env-file", "A .env file, or a list. Re-read on every start and restart."],
  ["filter_env", "—", "—", "Drop variables inherited from the server: true for all, or a list of name prefixes."],
  ["max_memory_restart", "—", "--max-memory-restart", "Restart when memory (RSS) passes this size: 150M, 1G."],
  ["watch", "false", "--watch", "Restart when a file changes."],
  ["watch_paths", "directory", "—", "What to watch (a list, relative to the config file)."],
  ["ignore_watch", "—", "--ignore-watch", "Path fragments to skip. .git, node_modules, __pycache__ are always skipped."],
  ["cron_restart", "—", "--cron-restart", "Run on a 5-field cron schedule, e.g. \"0 3 * * *\": restarts a running app, or runs a finished one again."],
  ["health_check.http · .tcp · .command", "—", "--health", "One probe: a URL (healthy below HTTP 400), host:port (accepts a connection), or a command (exit 0)."],
  ["health_check.interval · .timeout · .retries", "30s · 5s · 3", "--health-interval · --health-timeout · --health-retries", "Override the health: defaults for this app."],
  ["no_autostart", "false", "--no-autostart", "Register the app but don't start it."],
];

// [key, meaning]: top-level sections of sm2.yaml.
const TOP_KEYS: [string, string][] = [
  ["apps.<name>", "One entry per app; the key is the app's name. See the app keys below."],
  ["agent.name · agent.environment", "Labels for this server (informational)."],
  ["notifications.discord.enabled · .webhook", "Discord alerts (see Notifications). sm2 notify sets the same thing without a file."],
  ["health.interval · .timeout · .retries", "Defaults for every app's health_check (30s · 5s · 3)."],
  ["health.enabled", "Set to false to switch every health check off without deleting them."],
  ["logs.rotate · .max_size · .retain · .compress · .interval", "Log rotation (see Log rotation). sm2 set logs.* sets the same at runtime."],
];

// [pm2 attribute, sm2.yaml equivalent]: what sm2 import converts.
const PM2_MAP: [string, string][] = [
  ["name", "the key under apps: (made path-safe: \"billing worker\" → billing-worker)"],
  ["script + args + interpreter + interpreter_args / node_args", "command: node --max-old-space-size=512 ./dist/server.js. The interpreter is picked by extension like pm2 (.js → node, .py → python3, .sh → bash, …)."],
  ["cwd", "directory (relative to the new sm2.yaml)"],
  ["env + env_<name>", "environment, with sm2 import --env <name> merging env_<name> on top"],
  ["instances (number, max, -1)", "instances (\"max\" is resolved to this machine's CPU count, with a note)"],
  ["autorestart", "restart.policy: always (pm2 restarts even after a clean exit), or never"],
  ["max_restarts + min_uptime", "restart.max_retries + restart.min_uptime (same rule: only quick consecutive crashes count; pm2's default min_uptime is 1s)"],
  ["kill_timeout · restart_delay · exp_backoff_restart_delay (ms)", "the same keys as durations: 5000 → 5s"],
  ["max_memory_restart", "max_memory_restart"],
  ["watch (true or paths) · ignore_watch", "watch · watch_paths · ignore_watch"],
  ["cron_restart", "cron_restart (a leading seconds field of 0 is dropped)"],
  ["namespace", "namespace"],
  ["autostart: false", "no_autostart: true"],
  ["instance_var · filter_env · append_env_to_name", "instance_var · filter_env · the name gets -<env> with --env"],
];

// [pm2 attribute, why it isn't converted]
const PM2_SKIPPED: [string, string][] = [
  ["exec_mode: cluster", "sm2 runs each instance as its own process, so instances can't share one port. Give each its own port (NODE_APP_INSTANCE is 0, 1, …), put a load balancer in front, or use instances: 1."],
  ["out_file · error_file · log_file · pid_file · merge_logs", "Logs always go to ~/.sm2/logs/<name>.stdout.log and .stderr.log (rotate them with sm2 set logs.*)."],
  ["time · log_date_format", "Log timestamps aren't supported yet."],
  ["wait_ready · listen_timeout · shutdown_with_message", "sm2 doesn't wait for a ready message; it stops apps with SIGTERM, then SIGKILL after kill_timeout. Use a health_check to catch an app that isn't serving."],
  ["user · uid · gid", "Apps run as the user running the sm2 agent."],
  ["deploy", "sm2 has no deploy command; keep your current deploy step."],
  ["source_map_support · vizion · post_update · force · …", "Not applicable to sm2."],
];

// [TYPE value, what it covers] — rows of sm2 sys are ordered by type, with
// failed services always last.
const SYS_TYPES: [string, string][] = [
  ["database", "PostgreSQL, MySQL, MariaDB, MongoDB, ClickHouse, InfluxDB, etcd, …"],
  ["cache · queue · search", "Redis, Valkey, Memcached · RabbitMQ, Kafka, NATS · Elasticsearch, Meilisearch, …"],
  ["web", "nginx, Apache, Caddy, Traefik, HAProxy, PHP-FPM"],
  ["monitoring · mail · dns", "Prometheus, Grafana · Postfix, Dovecot · resolved, BIND, Unbound"],
  ["remote · security", "OpenSSH, Tailscale, WireGuard · fail2ban, CrowdSec"],
  ["runtime · container", "Docker, containerd, k3s · every container, with published ports and health"],
  ["app", "Your sm2-managed apps, with the ports they actually listen on."],
  ["process", "Something listening on a port that nothing supervises (MANAGED BY: none), like a node server.js & left running in tmux. It won't come back if it dies."],
  ["port", "A port whose owner isn't visible without root, unless sm2 can match it by well-known port."],
  ["service", "Any other systemd unit. Routine ones only appear with --all."],
  ["FAILED (status)", "Failed units, crashed or unhealthy containers, failed sm2 apps, with how long ago they failed. Always shown, always last, below a separator."],
];

const INTERPRETERS: [string, string][] = [
  [".js · .cjs · .mjs", "node"],
  [".ts · .tsx", "npx ts-node"],
  [".py", "python3"],
  [".sh", "bash"],
  [".rb", "ruby"],
  [".php", "php"],
  [".pl", "perl"],
  [".coffee", "coffee"],
];

// [embed color, event name, when it fires] — colors mirror the Discord embeds.
const EVENTS: [string, string, string][] = [
  ["#57F287", "started", "An app launched — via start, resurrect, or config reload."],
  ["#FEE75C", "restarted", "sm2 brought an app back: auto-restart after an exit (with the attempt count), a manual restart, or a memory / watch / cron / failed health check trigger (the reason is in the message)."],
  ["#99AAB5", "stopped", "An app was stopped deliberately and exited cleanly."],
  ["#57F287", "completed", "A script finished successfully (exit 0) and won't be restarted. The message says how long it ran."],
  ["#ED4245", "crashed", "An app failed and sm2 will not restart it: the policy forbids it, the retry limit is exhausted, or the relaunch itself failed."],
  ["#5865F2", "log rotated", "A log file crossed its size limit and was rotated (see Log rotation)."],
  ["#E67E22", "disk space low", "Free disk space dropped below your threshold (see Disk-space alerts). Repeats every 6h while it stays low."],
  ["#57F287", "disk space recovered", "Free space climbed back above the threshold (plus a small margin, so it can't flap)."],
  ["#99AAB5", "agent stopping", "The sm2 agent itself received SIGTERM/SIGINT and is shutting down, taking its apps with it."],
];

function Code({ children, copy }: { children: React.ReactNode; copy?: string }) {
  return (
    <div className={styles.code}>
      {copy && (
        <span className={styles.copy}>
          <CopyButton text={copy} />
        </span>
      )}
      <pre>{children}</pre>
    </div>
  );
}

// Shell renders a block of example commands. Lines starting with "#" are
// comments; everything else gets a $ prompt. Values are auto-escaped by React.
function Shell({ lines }: { lines: string[] }) {
  return (
    <div className={styles.code}>
      <pre>
        {lines.map((l, i) =>
          l.startsWith("#") ? (
            <div key={i} className={styles.cmt}>
              {l}
            </div>
          ) : (
            <div key={i}>
              <span className={styles.prompt}>$ </span>
              {l}
            </div>
          )
        )}
      </pre>
    </div>
  );
}

// Recipe is one titled example block.
function Recipe({ title, lines }: { title: string; lines: string[] }) {
  return (
    <>
      <h3>{title}</h3>
      <Shell lines={lines} />
    </>
  );
}

function Table({ head, rows }: { head: [string, string]; rows: [string, string][] }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>{head[0]}</th>
          <th>{head[1]}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([a, b]) => (
          <tr key={a}>
            <td>
              <code>{a}</code>
            </td>
            <td>{b}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RefTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]}>
            {r.map((c, i) => (
              <td key={i}>{i === 0 || i === 2 ? <code>{c}</code> : c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const INSTALL = "curl -fsSL https://raw.githubusercontent.com/abdorizak/sm2/main/install.sh | bash";
const INSTALL_GO = "go install github.com/abdorizak/sm2/cmd/sm2@v0.1.0-dev.10";

export default function DocsPage() {
  return (
    <>
      <Nav />
      <div className={styles.wrap}>
        <DocsSidebar items={NAV} />

        <main className={styles.content}>
          <h1 className={styles.lead}>Documentation</h1>
          <p className={styles.leadSub}>
            Everything sm2 can do, explained like a person would. One mental model
            carries you through all of it: every command targets an app by name,{" "}
            <code className="tok">all</code>, or a <code className="tok">--namespace</code> —
            and when in doubt, <code className="tok">sm2 &lt;cmd&gt; --help</code> knows.
          </p>

          <section id="install" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Install</h2>
            <p>
              Quickest — downloads the prebuilt binary for your OS/architecture, verifies
              its checksum, and installs it (Linux &amp; macOS, no Go required):
            </p>
            <Code copy={INSTALL}>
              <span className={styles.prompt}>$ </span>{INSTALL}
            </Code>
            <p>
              The command is <code className="tok">sm2</code>. No daemon to configure — the
              CLI starts a background agent over a Unix socket on first use.
            </p>
            <h3>With Go</h3>
            <Code copy={INSTALL_GO}>
              <span className={styles.prompt}>$ </span>{INSTALL_GO}
            </Code>
            <p>
              Or download an archive from the{" "}
              <a
                href="https://github.com/abdorizak/sm2/releases"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--amber)" }}
              >
                releases page
              </a>
              . Windows isn&apos;t supported (sm2 uses Unix process groups, signals and sockets).
            </p>
          </section>

          <section id="quickstart" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Quick start</h2>
            <p>
              This is the whole job in five lines — start an app, look at it, tail it,
              bounce it, and make it survive a reboot. Everything else in these docs is
              refinement of these five.
            </p>
            <Code copy={"sm2 start web --restart always -- npm run start"}>
              <span className={styles.prompt}>$ </span>sm2 start web --restart always -- npm run start{"\n"}
              <span className={styles.prompt}>$ </span>sm2 status{"\n"}
              <span className={styles.prompt}>$ </span>sm2 logs web --follow{"\n"}
              <span className={styles.prompt}>$ </span>sm2 restart web{"\n"}
              <span className={styles.prompt}>$ </span>sm2 save{"  "}<span className={styles.cmt}># survive reboots</span>
            </Code>
          </section>

          <section id="languages" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Languages &amp; runtimes</h2>
            <p>
              <strong>sm2 supports every language</strong>, because it never touches your
              code. There is no Node plugin, no Python mode, no language detection: sm2
              takes the command you&apos;d type in a terminal and supervises the process it
              creates. If the line works in your shell, the same line works under sm2.
            </p>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Runtime</th>
                  <th>Start line</th>
                  <th>Worth knowing</th>
                </tr>
              </thead>
              <tbody>
                {RUNTIMES.map(([rt, line, note]) => (
                  <tr key={rt}>
                    <td>{rt}</td>
                    <td><code>{line}</code></td>
                    <td>{note}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3>How sm2 actually runs your command</h3>
            <p>Understanding this pipeline resolves almost every &quot;why won&apos;t it start?&quot; question:</p>
            <ol className={styles.list}>
              <li>
                <strong>The CLI captures one shell line.</strong> Everything after{" "}
                <code className="tok">--</code> is joined into a single command string, along
                with your working directory (defaulting to where you ran{" "}
                <code className="tok">sm2 start</code>) and any <code className="tok">-e</code>{" "}
                variables, and hands it to the background agent.
              </li>
              <li>
                <strong>The agent spawns it via the shell.</strong> Your line runs as{" "}
                <code className="tok">sh -c &quot;…&quot;</code> in that working directory, with an
                environment built from the shell you started it from plus your overrides.
              </li>
              <li>
                <strong>It gets its own process group.</strong> Whatever your command spawns —{" "}
                <code className="tok">npm</code> → <code className="tok">node</code> → worker
                threads — is one tree that sm2 owns. Stop, restart, and{" "}
                <code className="tok">signal</code> hit the whole group, so nothing is orphaned.
              </li>
              <li>
                <strong>Output is captured.</strong> stdout and stderr append to{" "}
                <code className="tok">~/.sm2/logs/&lt;name&gt;.stdout.log</code> /{" "}
                <code className="tok">.stderr.log</code> — that&apos;s what{" "}
                <code className="tok">sm2 logs</code> reads.
              </li>
              <li>
                <strong>Shutdown is graceful, then firm.</strong> Stopping sends SIGTERM to the
                group, waits the grace period (default 5s,{" "}
                <code className="tok">--kill-timeout</code>), then SIGKILLs anything still alive.
              </li>
            </ol>

            <h3>The three rules that clear up most confusion</h3>
            <ul className={styles.list}>
              <li>
                <strong>1. Run in the foreground.</strong> sm2 supervises the process it
                started, so the command must <em>keep running</em> — don&apos;t daemonize. No{" "}
                <code className="tok">nohup</code>, no trailing <code className="tok">&amp;</code>,
                no <code className="tok">docker run -d</code>, no{" "}
                <code className="tok">gunicorn --daemon</code>. If your app forks itself into the
                background, sm2 sees an instant exit and reports a crash loop that isn&apos;t
                real. Every server has a foreground mode; use it and let sm2 do the daemonizing.
              </li>
              <li>
                <strong>2. The interpreter must be on your PATH when you start the app.</strong>{" "}
                sm2 doesn&apos;t bundle Node or Python — your server provides them. An app
                inherits the environment of the shell that ran{" "}
                <code className="tok">sm2 start</code>, and keeps it across restarts and reboots.
                Version managers (nvm, pyenv, rbenv) usually load only in{" "}
                <em>interactive</em> shells, so a deploy script or CI job may not have them. If sm2
                says &quot;command not found&quot;, give it the absolute path
                (<code className="tok">which node</code> tells you), e.g.{" "}
                <code className="tok">sm2 start web -- /home/deploy/.nvm/versions/node/v22.2.0/bin/node server.js</code>{" "}
                — or refresh a running app&apos;s env with{" "}
                <code className="tok">sm2 restart web --update-env</code>.
              </li>
              <li>
                <strong>3. It&apos;s one shell line.</strong> Arguments after{" "}
                <code className="tok">--</code> are joined with spaces and run by{" "}
                <code className="tok">sh</code>. Plain commands and flags pass through exactly as
                typed; for pipes, <code className="tok">&amp;&amp;</code>, or arguments that
                themselves contain spaces, put the whole line in{" "}
                <code className="tok">--cmd &quot;…&quot;</code> so you control the quoting:{" "}
                <code className="tok">sm2 start job --cmd &quot;./gen | gzip &gt; out.gz&quot;</code>.
              </li>
            </ul>

            <h3>Production tip: run binaries, not build tools</h3>
            <p>
              <code className="tok">go run</code>, <code className="tok">cargo run</code> and
              friends work under sm2, but they recompile on every restart and put a build
              tool between sm2 and your real process. On a server, build once and supervise
              the artifact — restarts get faster and memory stats describe your app, not the
              compiler:
            </p>
            <Shell
              lines={[
                "go build -o api . && sm2 start api -- ./api",
                "cargo build --release && sm2 start svc -- ./target/release/svc",
                "npm run build && sm2 start web -- node dist/server.js",
              ]}
            />
          </section>

          <section id="scripts" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Script files &amp; jobs</h2>
            <p>
              Point <code className="tok">sm2 start</code> at a file and it works out the rest: the
              name comes from the file, and the program that runs it from the extension.
            </p>
            <Shell
              lines={[
                "sm2 start app.js                     # named \"app\", runs: node app.js",
                "sm2 start worker.py --name jobs      # choose the name",
                "sm2 start backup.sh -- --full        # arguments go after --",
                "sm2 start app.js --interpreter /opt/node24/bin/node",
                "sm2 start ./my-binary                # executables run directly",
              ]}
            />
            <Table head={["Extension", "Runs with"]} rows={INTERPRETERS} />
            <p>
              Any other file must be executable (<code className="tok">chmod +x</code>), or be given an{" "}
              <code className="tok">--interpreter</code>. For a pm2 ecosystem file, use{" "}
              <a href="#pm2"><code className="tok">sm2 import</code></a>.
            </p>
            <h3>Scripts that finish</h3>
            <p>
              A script that exits with code 0 shows as <code className="tok">COMPLETED</code>. sm2
              doesn&apos;t restart it (unless you use{" "}
              <code className="tok">--restart always</code>), and doesn&apos;t run it again when the
              agent restarts or you reload an unchanged config, so a migration runs once. Run it again
              yourself with <code className="tok">sm2 restart &lt;name&gt;</code>. A script that exits
              with an error is retried under its restart policy; add{" "}
              <code className="tok">--max-retries</code> to limit that.
            </p>
            <h3>Scheduled jobs</h3>
            <p>
              Add <code className="tok">--cron-restart</code> to run a script on a schedule, in the
              server&apos;s time zone. It runs once right away; add{" "}
              <code className="tok">--no-autostart</code> to wait for the first scheduled time:
            </p>
            <Shell
              lines={[
                'sm2 start ./report.sh --no-autostart --max-retries 3 --cron-restart "0 3 * * *"',
              ]}
            />
            <p>
              If a run is still going when the next one is due, it is stopped and started again, so
              leave enough time between runs.
            </p>
          </section>

          <section id="examples" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Examples</h2>
            <p>
              A cookbook of real commands to lift straight into your terminal. One rule holds
              everywhere, and it&apos;s the only syntax worth memorizing: sm2&apos;s own flags go{" "}
              <strong>before</strong> <code className="tok">--</code>, and the program to run (or a
              script file&apos;s arguments) goes <strong>after</strong> it.
            </p>

            <Recipe
              title="Start any language"
              lines={[
                "sm2 start web -- npm run start",
                "sm2 start dash -- yarn start",
                "sm2 start api -- ./api --port 8080",
                "sm2 start worker -- python worker.py",
                "sm2 start cache -- redis-server --port 6380",
                "sm2 start site -- php -S 0.0.0.0:8000",
                "# any executable works — sm2 doesn't care about the language",
              ]}
            />

            <Recipe
              title="Working directory (no --dir needed)"
              lines={[
                "# sm2 runs in the directory you're standing in",
                "cd /opt/web && sm2 start web -- npm run start",
                "",
                "# or point at it; a relative path resolves against your cwd",
                "sm2 start api --dir /opt/api -- ./api",
                "cd /opt && sm2 start api --dir project/api -- ./api",
              ]}
            />

            <h3>A project with several apps</h3>
            <p>
              Say <code className="tok">/opt/xproject</code> holds an <code className="tok">api</code>{" "}
              and a <code className="tok">web</code>. Start each on its own:
            </p>
            <Shell
              lines={[
                "cd /opt/xproject",
                "sm2 start xapi --dir api -- ./api",
                "sm2 start xweb --dir web -- npm run start",
              ]}
            />
            <p>
              …or declare both in <code className="tok">/opt/xproject/sm2.toml</code> (use absolute
              <code className="tok"> directory</code> paths) and bring the whole project up at once:
            </p>
            <Code>
{`[apps.api]
command = "./api"
directory = "/opt/xproject/api"
namespace = "xproject"
restart = { policy = "always" }

[apps.web]
command = "npm run start"
directory = "/opt/xproject/web"
namespace = "xproject"
restart = { policy = "always" }
environment = { PORT = "3001" }`}
            </Code>
            <Shell
              lines={[
                "cd /opt/xproject",
                "sm2 config reload            # start BOTH api and web",
                "sm2 restart --namespace xproject   # control them as a group",
                "sm2 stop --namespace xproject",
                "sm2 logs xapi --follow",
              ]}
            />

            <Recipe
              title="Run several copies (scale)"
              lines={[
                "sm2 start web -i 4 -- npm run start   # web-0 … web-3",
                "sm2 status                            # all four listed",
                "sm2 delete web-2                      # drop one instance",
              ]}
            />

            <Recipe
              title="Control how it restarts"
              lines={[
                "sm2 start api --restart always -- ./api          # always bring it back",
                "sm2 start job --restart on-failure -- ./job      # only if it errors",
                "sm2 start once --restart never -- ./migrate      # run, don't restart",
                "sm2 start api --max-retries 5 -- ./api           # give up after 5",
                "sm2 start api --restart-delay 2s -- ./api        # wait 2s between tries",
                "sm2 start api --exp-backoff-restart-delay 200ms -- ./api",
                "sm2 start api --kill-timeout 15s -- ./api        # grace before SIGKILL",
              ]}
            />

            <Recipe
              title="Restart on triggers"
              lines={[
                "sm2 start dev --watch -- npm run dev                       # on file change",
                "sm2 start dev --watch --ignore-watch node_modules -- npm run dev",
                'sm2 start ./report.sh --cron-restart "0 3 * * *"           # now, then 3am daily',
                "sm2 start svc --max-memory-restart 300M -- ./svc           # over 300MB",
              ]}
            />

            <Recipe
              title="Environment variables"
              lines={[
                "sm2 start api -e PORT=8080 -e NODE_ENV=production -- ./api",
                "sm2 start bot -e TOKEN=xoxb-… -- node bot.js",
                "",
                "# refresh a running app with your current shell env:",
                "export API_KEY=new-secret",
                "sm2 restart api --update-env",
              ]}
            />

            <Recipe
              title="Target one, all, or a namespace"
              lines={[
                "sm2 restart api                 # one app",
                "sm2 stop all                    # everything",
                "sm2 restart --namespace web     # a whole group",
                "sm2 delete all                  # stop & forget everything",
                "sm2 signal HUP api              # send a signal",
              ]}
            />

            <Recipe
              title="Inspect & logs"
              lines={[
                "sm2 status            # colored box (alias: ls, ps)",
                "sm2 status --json     # machine-readable",
                "sm2 describe api      # every parameter of one app",
                "sm2 logs api          # last lines",
                "sm2 logs api --follow # live tail",
                "sm2 logs api --stderr -n 200",
                "sm2 flush api         # empty its logs",
              ]}
            />

            <Recipe
              title="Notifications (Discord)"
              lines={[
                'sm2 notify discord --webhook "https://discord.com/api/webhooks/…"',
                "sm2 notify test       # send a test message",
                "sm2 notify status",
                "sm2 notify discord --disable",
              ]}
            />

            <Recipe
              title="Disk-space alerts (on by default)"
              lines={[
                "sm2 set disk.threshold 15     # alert below 15% free (default 10)",
                "sm2 set disk.path /var        # watch a different filesystem",
                "sm2 set                       # show current settings",
                "sm2 set disk.monitor off      # opt out",
              ]}
            />

            <Recipe
              title="Survive crashes & reboots"
              lines={[
                "sm2 save              # snapshot the process list",
                "sm2 resurrect         # bring the snapshot back",
                "sm2 startup           # generate a boot service (launchd/systemd)",
                "sm2 ping              # is the agent up?",
                "sm2 kill              # stop the agent and all apps",
                "# the agent also auto-saves & self-heals if it restarts",
              ]}
            />

            <Recipe
              title="Update sm2 itself"
              lines={[
                "sm2 update            # download & install the latest release",
                "sm2 update --check    # just check, don't install",
                "sm2 kill              # restart the agent on the new version",
                "# (use sudo if sm2 lives in a root-owned dir like /usr/local/bin)",
              ]}
            />
          </section>

          <section id="pm2" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Migrating from pm2</h2>
            <p>
              Already running apps with pm2 and an <code className="tok">ecosystem.config.js</code>?
              You don&apos;t have to rewrite it. <code className="tok">sm2 import</code> reads it the
              way pm2 does (it&apos;s JavaScript, so Node evaluates it once) and writes an{" "}
              <code className="tok">sm2.yaml</code> next to it. Everything that has an sm2
              equivalent is converted. Anything that doesn&apos;t is listed as a note and written as
              a comment above the app it concerns, so nothing is silently dropped.
            </p>
            <Shell
              lines={[
                "sm2 import ecosystem.config.js --env production",
                "# also: .cjs, .mjs, .json, .yml · -o - prints instead of writing",
                "sm2 config validate -c sm2.yaml",
              ]}
            />
            <p>For example, this pm2 file:</p>
            <Code>
{`module.exports = {
  apps: [{
    name: "arbitration-api",
    script: "./dist/server.js",
    cwd: "./api",
    instances: 2,
    max_restarts: 10,
    max_memory_restart: "300M",
    kill_timeout: 5000,
    out_file: "/var/log/api.out.log",
    env: { NODE_ENV: "development", PORT: 3000 },
    env_production: { NODE_ENV: "production" },
  }],
};`}
            </Code>
            <p>becomes this sm2.yaml:</p>
            <Code>
{`# Converted from ecosystem.config.js by \`sm2 import\`.
# Environment: env + env_production (like \`pm2 start --env production\`).
apps:
  # pm2: cluster mode: sm2 runs each instance as its own process, so they can't share one port. …
  # pm2: out_file ignored: logs go to ~/.sm2/logs/<name>.stdout.log / .stderr.log
  arbitration-api:
    command: node ./dist/server.js
    directory: api
    instances: 2
    restart:
      policy: always
      max_retries: 10
      min_uptime: 1s
    kill_timeout: 5s
    max_memory_restart: 300M
    environment:
      NODE_ENV: production
      PORT: "3000"`}
            </Code>
            <h3>Switching a server over</h3>
            <p>
              Stop the pm2 copies before starting the sm2 ones, otherwise both try to bind the
              same ports:
            </p>
            <Shell
              lines={[
                "sm2 import ecosystem.config.js --env production",
                "sm2 config validate -c sm2.yaml",
                "pm2 delete ecosystem.config.js",
                "sm2 config reload -c sm2.yaml",
                "sm2 status",
                "# survive reboots, and stop pm2 from coming back at boot",
                "sm2 save && sm2 startup",
                "pm2 unstartup",
              ]}
            />
            <h3>What converts</h3>
            <Table head={["pm2", "sm2.yaml"]} rows={PM2_MAP} />
            <h3>What doesn&apos;t, and what to do instead</h3>
            <Table head={["pm2", "Why / what to do"]} rows={PM2_SKIPPED} />
            <h3>Behavior differences worth knowing</h3>
            <ul className={styles.list}>
              <li>
                <strong>Default restart policy.</strong> pm2 restarts an app after <em>any</em> exit,
                even a clean <code className="tok">exit 0</code>. sm2&apos;s default is{" "}
                <code className="tok">on-failure</code>, treating exit 0 as &quot;done&quot;.{" "}
                <code className="tok">sm2 import</code> writes <code className="tok">policy: always</code>{" "}
                so imported apps behave as they did under pm2.
              </li>
              <li>
                <strong>Instances are separate processes.</strong> There&apos;s no cluster mode, so
                code that relies on <code className="tok">NODE_APP_INSTANCE</code> keeps working
                (sm2 sets it), but instances can&apos;t share a port.
              </li>
              <li>
                <strong>Logs live in one place:</strong>{" "}
                <code className="tok">~/.sm2/logs/&lt;name&gt;.stdout.log</code> and{" "}
                <code className="tok">.stderr.log</code>. Use <code className="tok">sm2 logs &lt;name&gt; -f</code>.
              </li>
              <li>
                <strong>Script files work the same way:</strong>{" "}
                <code className="tok">pm2 start app.js --name web</code> →{" "}
                <code className="tok">sm2 start app.js --name web</code>, and{" "}
                <code className="tok">pm2 start npm --name web -- start</code> →{" "}
                <code className="tok">sm2 start npm --name web -- start</code>.
              </li>
              <li>
                <strong>Commands map one to one:</strong> <code className="tok">pm2 ls</code> →{" "}
                <code className="tok">sm2 ls</code>, <code className="tok">pm2 logs</code> →{" "}
                <code className="tok">sm2 logs</code>, <code className="tok">pm2 restart</code> →{" "}
                <code className="tok">sm2 restart</code>, <code className="tok">pm2 save</code> →{" "}
                <code className="tok">sm2 save</code>, <code className="tok">pm2 startup</code> →{" "}
                <code className="tok">sm2 startup</code>, <code className="tok">pm2 describe</code> →{" "}
                <code className="tok">sm2 describe</code>.
              </li>
            </ul>
          </section>

          <section id="sys" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Server discovery</h2>
            <p>
              <code className="tok">sm2 status</code> shows the apps sm2 runs.{" "}
              <code className="tok">sm2 sys</code> shows <em>everything</em> on the server, and
              you don&apos;t have to name anything. It finds systemd services, Docker containers,
              your sm2 apps and any other process listening on a port, then tells you what each
              one is: product, version, ports, memory and uptime. Log in to a box you&apos;ve never
              seen and you&apos;ll know what&apos;s on it, and what&apos;s using the CPU and
              memory, in one command. A line about the whole host (load, memory, disk) sits on top.
            </p>
            <Code copy="sm2 sys">
{`$ sm2 sys
web-01 · Ubuntu 24.04.1 LTS · up 12D
load 0.42 (4 cpus) · mem 2.9GB / 7.6GB (38%) · disk 41% used
┌────────────────────┬───────────┬────────────────────────────────┬──────┬────────┬────────┬─────────┬────────┬─────────┬─────────────────┬────────────┐
│ NAME               │ TYPE      │ SERVICE                        │  PID │ PORTS  │ UPTIME │ STATUS  │    CPU │     MEM │ USER            │ MANAGED BY │
├────────────────────┼───────────┼────────────────────────────────┼──────┼────────┼────────┼─────────┼────────┼─────────┼─────────────────┼────────────┤
│ postgresql@16-main │ database  │ PostgreSQL 16.4                │  812 │ 5432   │    12D │ RUNNING │  30.0% │ 209.8MB │ postgres        │ systemd    │
│ redis-server       │ cache     │ Redis 7.0.15                   │  790 │ 6379   │    12D │ RUNNING │   0.0% │   8.1MB │ redis           │ systemd    │
│ nginx              │ web       │ nginx 1.24.0                   │  901 │ 80,443 │     3D │ RUNNING │  10.0% │  11.7MB │ root            │ systemd    │
│ systemd-resolved   │ dns       │ systemd-resolved 255.4         │  600 │ 53     │    12D │ RUNNING │   0.0% │   8.6MB │ systemd-resolve │ systemd    │
│ ssh                │ remote    │ OpenSSH                        │  700 │ 22     │    12D │ RUNNING │   0.0% │   5.7MB │ root            │ systemd    │
│ docker             │ runtime   │ Docker Engine 24.0.7           │  655 │ -      │    12D │ RUNNING │   0.0% │  94.4MB │ root            │ systemd    │
│ metabase           │ container │ metabase/metabase:v0.50.1      │    - │ 3000   │     2D │ RUNNING │  50.0% │ 625.0MB │ -               │ docker     │
│ api                │ app       │ ./api                          │ 3000 │ 8080   │     5h │ RUNNING │   4.0% │  21.5MB │ xman            │ sm2        │
│ node               │ process   │ node server.js                 │ 4412 │ 4000   │     9D │ RUNNING │ 100.0% │  87.9MB │ xman            │ none       │
│ :9000              │ port      │ owner not visible (run with s… │    - │ 9000   │      - │ LISTEN  │      - │       - │ -               │ ?          │
│ myworker           │ service   │ user service                   │ 5000 │ 9999   │     1h │ RUNNING │   0.0% │  14.6MB │ xman            │ systemd    │
├────────────────────┼───────────┼────────────────────────────────┼──────┼────────┼────────┼─────────┼────────┼─────────┼─────────────────┼────────────┤
│ mysql              │ database  │ MySQL 8.0.39                   │    - │ -      │ 2h ago │ FAILED  │      - │       - │ -               │ systemd    │
│ old-job            │ container │ jobs:latest                    │    - │ -      │ 3h ago │ FAILED  │      - │       - │ -               │ docker     │
└────────────────────┴───────────┴────────────────────────────────┴──────┴────────┴────────┴─────────┴────────┴─────────┴─────────────────┴────────────┘
13 shown · 2 failed · 4 routine services hidden (sm2 sys --all)`}
            </Code>
            <Shell
              lines={[
                "sm2 sys",
                "# the same view, from the status command you already know",
                "sm2 ls -a",
                "# include routine system units (journald, cron, …)",
                "sm2 sys --all",
                "# describe one: package, unit file, listen addresses, recent logs",
                "sm2 sys postgres",
                "# machine-readable, for scripts",
                "sm2 sys --json",
                "# full detail, including other users' ports and logs",
                "sudo sm2 sys",
              ]}
            />
            <Table head={["Type", "What it covers"]} rows={SYS_TYPES} />
            <h3>How sm2 knows what each thing is</h3>
            <ul className={styles.list}>
              <li>
                <strong>It looks everywhere.</strong> systemd units, Docker containers, listening
                sockets (<code className="tok">ss</code> on Linux, <code className="tok">lsof</code> on
                macOS) and the process table, so a database started by hand shows up as clearly as
                one started by systemd.
              </li>
              <li>
                <strong>It attributes every port.</strong> Each listening socket is traced back to
                its owner through cgroups, process groups and parents. nginx&apos;s master and
                workers collapse into one row, and a container&apos;s published port shows on the
                container, not on <code className="tok">docker-proxy</code>.
              </li>
              <li>
                <strong>Real versions.</strong> sm2 reads them from the package manager (dpkg, rpm, or
                the Homebrew Cellar on macOS), from the actual server binary. That&apos;s why it
                reports PostgreSQL 16.4, not the version of the{" "}
                <code className="tok">pg_ctlcluster</code> wrapper systemd launches.
              </li>
              <li>
                <strong>Real CPU, right now.</strong> On Linux, <code className="tok">ps</code>&apos;s
                %cpu is an average over the process&apos;s whole lifetime, so a busy Postgres that
                has been up for weeks would read near zero. Instead, sm2 samples{" "}
                <code className="tok">/proc</code> twice, half a second apart, and adds up every
                process in the service&apos;s cgroup: all Postgres backends, all nginx workers,
                everything inside a container. It&apos;s shown as % of one core, like{" "}
                <code className="tok">top</code>, so a busy multi-threaded service can read over 100%.
              </li>
              <li>
                <strong>Real memory.</strong> On systemd it uses the unit&apos;s cgroup accounting, so
                Postgres counts every backend. Containers count their cgroup. Otherwise sm2 sums the
                whole process group.
              </li>
              <li>
                <strong>Quiet by default.</strong> A typical server runs dozens of routine units.
                sm2 shows what matters: recognized software, anything listening on a port, and
                anything failed. Debian&apos;s empty <code className="tok">postgresql.service</code>{" "}
                wrapper is hidden, and the real <code className="tok">postgresql@16-main</code>{" "}
                cluster is shown. <code className="tok">--all</code> shows the rest.
              </li>
            </ul>
            <h3>Root, or not</h3>
            <p>
              <code className="tok">sm2 sys</code> works as a normal user. You see every systemd
              service, and ports owned by other users (postgres, redis, root) are still matched
              to their service by well-known port number. <code className="tok">sudo sm2 sys</code>{" "}
              adds exact port ownership and lets <code className="tok">sm2 sys &lt;name&gt;</code>{" "}
              show recent journal logs. Under sudo, sm2 still finds <em>your</em> agent, so your
              apps stay labeled as sm2 apps. It&apos;s read-only either way: it never starts the
              agent or changes anything.
            </p>
            <p>
              The full view relies on systemd, so it is most complete on Linux servers. On macOS,
              sm2 lists listening processes, containers and sm2 apps (with Homebrew versions), and
              labels the section <em>listening processes</em> rather than unmanaged, since launchd
              may be supervising them.
            </p>
          </section>

          <section id="commands" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Commands</h2>
            <p>
              The full set. Each one does a single, guessable thing — and if you&apos;re
              arriving from pm2, your muscle memory mostly still works
              (<code className="tok">ls</code>, <code className="tok">ps</code>,{" "}
              <code className="tok">del</code> and friends are all aliased).
            </p>
            <Table head={["Command", "Description"]} rows={COMMANDS} />
          </section>

          <section id="flags" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Start flags</h2>
            <p>
              Flags tune <em>how an app is supervised</em>, never what it runs — the command
              itself always goes after <code className="tok">--</code>. Durations read
              naturally (<code className="tok">500ms</code>, <code className="tok">10s</code>);
              sizes take <code className="tok">K</code>/<code className="tok">M</code>/
              <code className="tok">G</code>.
            </p>
            <Table head={["Flag", "Description"]} rows={FLAGS} />
            <h3>Global flags</h3>
            <Table
              head={["Flag", "Description"]}
              rows={[
                ["--no-color", "Disable colored output."],
                ["--plain", "Plain table output (no box borders)."],
              ]}
            />
          </section>

          <section id="config" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Configuration</h2>
            <p>
              The CLI is great for one-off apps; a config file is for when your stack is
              something you want in git. Declare everything in{" "}
              <code className="tok">sm2.yaml</code> or <code className="tok">sm2.toml</code>{" "}
              (sm2 picks the parser by extension), then run{" "}
              <code className="tok">sm2 config reload</code> — sm2 compares the file to
              reality and closes the gap: starts what&apos;s new, stops what&apos;s gone,
              restarts what changed, leaves the rest alone. Lookup order:{" "}
              <code className="tok">--config</code> → <code className="tok">./sm2.toml</code> →{" "}
              <code className="tok">./sm2.yaml</code> → <code className="tok">~/.sm2/</code>. Relative
              paths in the file (<code className="tok">directory</code>,{" "}
              <code className="tok">env_file</code>, <code className="tok">watch_paths</code>) are
              resolved from the file&apos;s own folder, and an app without a{" "}
              <code className="tok">directory</code> runs there too. Unknown keys are errors, so a
              typo can&apos;t be silently ignored. Every key is listed in the{" "}
              <a href="#config-reference">config reference</a>.
            </p>
            <p>
              <strong>Two rules worth knowing.</strong> The file is the whole truth: reload also
              removes apps you started by hand that aren&apos;t in it. And a project&apos;s config is
              applied only when you run <code className="tok">config reload</code> — standing in its
              folder and running another command never starts anything. The one file the agent
              loads by itself at startup is <code className="tok">~/.sm2/sm2.yaml</code> (or{" "}
              <code className="tok">.toml</code>).
            </p>
            <Code>
{`agent:
  name: production

apps:
  api:
    command: "./api"
    directory: /srv/api
    namespace: web
    instances: 2
    restart:
      policy: always
      max_retries: 5
      min_uptime: 10s
    kill_timeout: 10s
    restart_delay: 500ms
    max_memory_restart: 300M
    env_file: /etc/api/.env
    environment:
      PORT: "8080"
    health_check:
      http: http://127.0.0.1:8080/health
    cron_restart: "0 3 * * *"

  worker:
    command: python3 worker.py      # no directory: runs where this file is

notifications:
  discord:
    enabled: true
    webhook: "https://discord.com/api/webhooks/…"

health:            # defaults for every health_check
  interval: 30s
  timeout: 5s
  retries: 3`}
            </Code>
            <Code copy="sm2 config validate">
              <span className={styles.prompt}>$ </span>sm2 config init{"      "}<span className={styles.cmt}># write a starter file</span>{"\n"}
              <span className={styles.prompt}>$ </span>sm2 config validate{"  "}<span className={styles.cmt}># check without starting</span>{"\n"}
              <span className={styles.prompt}>$ </span>sm2 config reload{"    "}<span className={styles.cmt}># apply to the agent</span>
            </Code>
          </section>

          <section id="config-reference" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Config reference</h2>
            <p>
              Every key sm2 accepts. Durations read naturally (<code className="tok">500ms</code>,{" "}
              <code className="tok">10s</code>, <code className="tok">5m</code>), sizes take{" "}
              <code className="tok">K</code>/<code className="tok">M</code>/<code className="tok">G</code>,
              and most app keys have a matching <code className="tok">sm2 start</code> flag.
            </p>
            <h3>Top level</h3>
            <Table head={["Key", "Meaning"]} rows={TOP_KEYS} />
            <h3>Per app (under apps.&lt;name&gt;)</h3>
            <RefTable head={["Key", "Default", "Flag", "Meaning"]} rows={APP_KEYS} />
            <h3>The same in TOML</h3>
            <p>
              Name the file <code className="tok">sm2.toml</code> and sm2 uses the TOML parser.
              The keys are identical:
            </p>
            <Code>
{`[apps.api]
command = "./api"
directory = "/srv/api"
instances = 2
env_file = "/etc/api/.env"
restart = { policy = "always", max_retries = 5, min_uptime = "10s" }
health_check = { http = "http://127.0.0.1:8080/health" }

[apps.api.environment]
PORT = "8080"

[health]
interval = "30s"`}
            </Code>
          </section>

          <section id="env" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Environment &amp; env files</h2>
            <p>
              Every app&apos;s environment is built in layers. Each layer overrides the one
              before it, so the values you set explicitly always win:
            </p>
            <Code>
{`1. base         the shell you ran start / config reload from,
                minus anything filter_env drops
2. env files    env_file / --env-file, in order (later files win)
3. instance     NODE_APP_INSTANCE and SM2_INSTANCE = 0, 1, … (+ instance_var)
4. explicit     environment: in config, or -e KEY=VALUE        ← always wins`}
            </Code>
            <h3>Env files</h3>
            <p>
              Keep secrets in a <code className="tok">.env</code> file wherever suits you, for
              example <code className="tok">/etc/api/.env</code> outside the repo, and point the app
              at it. The file doesn&apos;t have to sit next to the app:
            </p>
            <Shell
              lines={[
                "sm2 start api --env-file /etc/api/.env -- ./api",
                "# several files: later ones win",
                "sm2 start api --env-file /etc/common.env --env-file ./api.env -- ./api",
              ]}
            />
            <Code>
{`apps:
  api:
    command: ./api
    env_file: /etc/api/.env      # or a list
    environment:
      PORT: "8080"               # still wins over the file`}
            </Code>
            <ul className={styles.list}>
              <li>
                <strong>Re-read on every restart.</strong> Edit the file, run{" "}
                <code className="tok">sm2 restart api</code>, and the change is live. There&apos;s no
                need to delete and start again.
              </li>
              <li>
                <strong>Standard format:</strong> <code className="tok">KEY=value</code>,{" "}
                <code className="tok">export KEY=value</code>, <code className="tok"># comments</code>,{" "}
                <code className="tok">&quot;double&quot;</code> (with <code className="tok">\n</code> escapes) and{" "}
                <code className="tok">&apos;single&apos;</code> quotes. Values are literal: no{" "}
                <code className="tok">$VAR</code> expansion.
              </li>
              <li>
                <strong>Fails loudly.</strong> A missing or malformed file is an error at start,
                not an app that quietly starts without its config.
              </li>
              <li>
                <strong>Secrets stay hidden.</strong> <code className="tok">sm2 describe</code> shows
                the file path and variable names, never the values.
              </li>
            </ul>
            <h3>Reload</h3>
            <p>
              The base is captured from your shell when the app starts, and saved so the app
              comes back with the same environment after a crash or reboot. If you later{" "}
              <code className="tok">export FOO=bar</code> and run a plain{" "}
              <code className="tok">sm2 restart</code>, the app <em>won&apos;t</em> see{" "}
              <code className="tok">FOO</code> — it keeps the environment it was started with.
              Ways to refresh:
            </p>
            <Table
              head={["You want to…", "Do this"]}
              rows={[
                ["Change env declared in config", "edit sm2.yaml/toml → sm2 config reload"],
                ["Pull your current shell env into an app", "sm2 restart <app> --update-env"],
                ["Reload an app", "sm2 reload <app>  (alias of restart)"],
              ]}
            />
            <p>
              <strong>How it works:</strong> <code className="tok">sm2 config reload</code>{" "}
              compares each app&apos;s spec — environment included — and restarts only the apps
              that changed. <code className="tok">--update-env</code> sends your shell&apos;s live
              environment to the agent, which uses it as the new base on relaunch (your explicit
              config/<code className="tok">-e</code> values still take precedence).
            </p>
            <p>
              <strong>Where it is stored:</strong> the saved environment lives in{" "}
              <code className="tok">~/.sm2/state.json</code> and{" "}
              <code className="tok">dump.json</code>. They can contain secrets from your shell, so
              sm2 makes them readable only by you — keep them out of backups you share.
            </p>
            <p>
              <strong>One honest caveat:</strong> <code className="tok">reload</code> is an alias
              of <code className="tok">restart</code> — sm2 restarts the process, so there is a
              brief moment of downtime. It is <em>not</em> a zero-downtime rolling reload —
              true hand-off is language- and socket-specific, so sm2 keeps the behavior simple
              and predictable across every runtime.
            </p>
            <Code copy="sm2 restart api --update-env">
              <span className={styles.prompt}>$ </span>export API_KEY=secret{"\n"}
              <span className={styles.prompt}>$ </span>sm2 restart api --update-env{"  "}<span className={styles.cmt}># api now sees API_KEY</span>
            </Code>
          </section>

          <section id="health" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Health checks</h2>
            <p>
              A process can be running and still broken: deadlocked, out of database
              connections, serving 500s. A health check catches that. sm2 probes the app on an
              interval, and after a few failures in a row it restarts it. The restart sends the
              usual notification with the reason, e.g. <em>&quot;health check failed 3 times: HTTP
              503&quot;</em>.
            </p>
            <Shell
              lines={[
                "sm2 start api --health http://127.0.0.1:8080/health -- ./api",
                "sm2 start db-proxy --health tcp://127.0.0.1:6432 -- ./pgbouncer",
                "sm2 start worker --health './check-queue.sh' --health-interval 1m -- ./worker",
              ]}
            />
            <Code>
{`apps:
  api:
    command: ./api
    health_check:
      http: http://127.0.0.1:8080/health   # or  tcp: 127.0.0.1:8080   or  command: ./check.sh
      interval: 15s                        # optional; defaults from health:
      timeout: 3s
      retries: 3

health:          # defaults for every app
  interval: 30s
  timeout: 5s
  retries: 3`}
            </Code>
            <Table
              head={["Probe", "Healthy when"]}
              rows={[
                ["http: <url>", "The URL answers with a status below 400 within the timeout."],
                ["tcp: <host:port>", "The port accepts a connection within the timeout."],
                ["command: <shell>", "The command exits 0. It runs in the app's directory, with the app's environment."],
              ]}
            />
            <ul className={styles.list}>
              <li>
                <strong>Grace after start.</strong> The first check comes one interval after each
                (re)start, so a slow-booting app isn&apos;t killed while it warms up.
              </li>
              <li>
                <strong>Failures must be consecutive.</strong> One slow response doesn&apos;t restart
                anything; <code className="tok">retries</code> failures in a row do.
              </li>
              <li>
                <code className="tok">sm2 describe &lt;app&gt;</code> shows the check and the latest
                result (healthy, or unhealthy with the error). Set{" "}
                <code className="tok">health.enabled: false</code> to pause every check at once.
              </li>
            </ul>
          </section>

          <section id="triggers" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Restart triggers</h2>
            <p>Beyond crash recovery, sm2 can restart an app on three signals of its own:</p>
            <h3>Memory</h3>
            <p>
              <code className="tok">--max-memory-restart 300M</code> samples resident memory and
              recycles the process when it crosses the limit — a safety net for slow leaks.
            </p>
            <h3>File changes</h3>
            <p>
              <code className="tok">--watch</code> reloads on any change under the working
              directory; <code className="tok">--ignore-watch</code> skips paths.{" "}
              <code className="tok">.git</code>, <code className="tok">node_modules</code> and friends
              are ignored by default.
            </p>
            <h3>Cron</h3>
            <p>
              <code className="tok">--cron-restart &quot;0 3 * * *&quot;</code> recycles on a 5-field
              schedule (minute, hour, day-of-month, month, day-of-week) with{" "}
              <code className="tok">*</code>, ranges, lists and <code className="tok">*/step</code>.
              If the app has finished or failed by then, it is run again, which makes this the way to{" "}
              <a href="#scripts">schedule a script</a>. An app you stopped stays stopped.
            </p>
          </section>

          <section id="persistence" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Persistence &amp; boot</h2>
            <p>
              A supervisor that forgets everything on reboot is just a fancy{" "}
              <code className="tok">&amp;</code>. sm2 remembers.{" "}
              <code className="tok">save</code> writes the current process list to{" "}
              <code className="tok">~/.sm2/dump.json</code>; <code className="tok">resurrect</code>{" "}
              brings it back. <code className="tok">startup</code> generates a launchd agent (macOS)
              or systemd user unit (Linux) that runs <code className="tok">resurrect</code> at boot,
              so the machine returns to your apps after a restart.
            </p>
            <p>
              <strong>Self-healing:</strong> the agent also auto-saves its live process list to{" "}
              <code className="tok">~/.sm2/state.json</code> on every change and resurrects it
              automatically if the agent itself restarts — apps you deliberately{" "}
              <code className="tok">stop</code> stay stopped.
            </p>
            <Code copy="sm2 save">
              <span className={styles.prompt}>$ </span>sm2 save{"\n"}
              <span className={styles.prompt}>$ </span>sm2 startup{"    "}<span className={styles.cmt}># prints the enable command</span>{"\n"}
              <span className={styles.prompt}>$ </span>sm2 resurrect{"  "}<span className={styles.cmt}># restore on demand</span>
            </Code>
            <p>
              <strong>On Linux</strong>, a systemd <em>user</em> service starts when you log in, not
              at boot. To start it at boot, enable lingering for your user once:
            </p>
            <Code copy="sudo loginctl enable-linger $USER">
              <span className={styles.prompt}>$ </span>sudo loginctl enable-linger $USER
            </Code>
          </section>

          <section id="agent" className={styles.section}>
            <h2><span className={styles.hash}>#</span>The agent</h2>
            <p>
              The agent is the background process that owns your apps. You never start it
              yourself: any command that needs it does. What it guarantees:
            </p>
            <ul className={styles.list}>
              <li>
                <strong>One per user.</strong> It holds a lock on{" "}
                <code className="tok">~/.sm2/agent.lock</code> for as long as it lives, so commands
                run at the same moment still share a single agent.
              </li>
              <li>
                <strong>No duplicates after a crash.</strong> If the agent is killed outright, its
                apps keep running without a supervisor. The next agent stops those leftovers,
                then relaunches the apps. It checks each process&apos;s identity first, so a reused
                pid is never touched.
              </li>
              <li>
                <strong><code className="tok">sm2 kill</code> means stopped.</strong> It returns once
                the agent and its apps have exited, which can take as long as your longest{" "}
                <code className="tok">--kill-timeout</code>. The process list is kept, so the next
                command brings the apps back; use <code className="tok">sm2 delete</code> to remove
                them for good.
              </li>
            </ul>
            <p>
              Its own log is <code className="tok">~/.sm2/logs/agent.log</code> — look there first if
              a command says the agent did not become ready.
            </p>
          </section>

          <section id="files" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Files &amp; variables</h2>
            <p>
              Everything sm2 keeps lives in one folder, <code className="tok">~/.sm2</code>. Set{" "}
              <code className="tok">SM2_HOME</code> to put it somewhere else, for example a
              separate home per project, or a scratch folder in CI.
            </p>
            <Table
              head={["Path", "What it is"]}
              rows={[
                ["sm2.sock", "The socket the CLI uses to talk to the agent."],
                ["agent.pid", "The running agent's PID."],
                ["agent.lock", "Held by the agent while it runs, so there is only ever one."],
                ["running.json", "Live process ids, used to clean up after an agent crash."],
                ["state.json", "The live app list and each app's environment, auto-saved on every change, so the agent brings apps back if it restarts (mode 0600)."],
                ["dump.json", "Written by sm2 save, read by sm2 resurrect and the boot service."],
                ["notify.json", "Notification settings from sm2 notify (mode 0600: it holds the webhook)."],
                ["logrotate.json · disk.json", "Settings from sm2 set logs.* and disk.*."],
                ["logs/<name>.stdout.log · .stderr.log", "Each app's output."],
                ["logs/agent.log", "The agent's own log. Look here if something about sm2 itself misbehaves."],
                ["sm2.yaml · sm2.toml", "Optional. Loaded when the agent starts, and used by config commands when the current folder has no config."],
              ]}
            />
            <Table
              head={["Variable", "Effect"]}
              rows={[
                ["SM2_HOME", "Where sm2 keeps its files. Default: ~/.sm2."],
                ["NO_COLOR=1", "No colors in output."],
                ["SM2_FORCE_COLOR=1", "Colors and boxes even when piped (e.g. into less -R)."],
                ["NODE_APP_INSTANCE · SM2_INSTANCE", "Set for every app: its instance index (0 for single apps)."],
              ]}
            />
          </section>

          <section id="notifications" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Notifications</h2>
            <p>
              sm2 posts a Discord message the moment something happens to an app, to the
              server&apos;s disk, or to the agent itself — so you find out from a ping, not
              from an angry user. Slack, Telegram and email are on the roadmap.
            </p>

            <h3>Setup</h3>
            <p>
              Two ways. <strong>Without a config file</strong>, use the{" "}
              <code className="tok">notify</code> command — it talks to the agent and persists
              to <code className="tok">~/.sm2/notify.json</code>, so it survives restarts:
            </p>
            <Code copy='sm2 notify discord --webhook "https://discord.com/api/webhooks/…"'>
              <span className={styles.prompt}>$ </span>sm2 notify discord --webhook &quot;https://discord.com/api/webhooks/…&quot;{"\n"}
              <span className={styles.prompt}>$ </span>sm2 notify test{"     "}<span className={styles.cmt}># send a test message</span>{"\n"}
              <span className={styles.prompt}>$ </span>sm2 notify status{"\n"}
              <span className={styles.prompt}>$ </span>sm2 notify discord --disable
            </Code>
            <p>
              Or declare it in <strong>config</strong> and apply with{" "}
              <code className="tok">sm2 config reload</code>:
            </p>
            <Code>
{`notifications:
  discord:
    enabled: true
    webhook: "https://discord.com/api/webhooks/…"`}
            </Code>
            <p>
              Whichever you set last wins. A config with no{" "}
              <code className="tok">notifications</code> section leaves your current settings alone.
            </p>

            <h3>Every event, and exactly when it fires</h3>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>When it fires</th>
                </tr>
              </thead>
              <tbody>
                {EVENTS.map(([color, name, when]) => (
                  <tr key={name}>
                    <td>
                      <span className={styles.chip} style={{ background: color }} />
                      <code>{name}</code>
                    </td>
                    <td>{when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              The distinction that matters on a bad day:{" "}
              <code className="tok">restarted</code> means sm2 caught the exit and{" "}
              <strong>recovery is already done</strong> — the message includes the attempt
              number so a crash-loop is visible at a glance.{" "}
              <code className="tok">crashed</code> means the app is <strong>down and staying
              down</strong>: it failed and the restart policy is <code className="tok">never</code>, the
              retry limit ran out, or the relaunch itself failed. A red message is the one that
              needs a human. A script that simply finishes is{" "}
              <code className="tok">completed</code>, not crashed.
            </p>

            <h3>Delivery you can trust</h3>
            <p>
              Messages are rich, color-coded embeds (app · event · host · details), and
              delivery is <strong>reliable</strong>: sm2 honors Discord&apos;s rate limit
              (<code className="tok">Retry-After</code> on 429) and retries transient failures
              with capped backoff, so important events aren&apos;t silently dropped. Sending
              happens on a background queue that never blocks supervision — a slow webhook
              can&apos;t delay a restart.
            </p>
            <p>
              On shutdown the agent plays fair too: it sends{" "}
              <code className="tok">agent stopping</code> (with the number of apps it&apos;s
              taking down), stops everything, then <strong>flushes the notification queue</strong>{" "}
              before exiting — so the final &quot;stopped&quot; messages actually arrive instead
              of dying with the process.
            </p>
          </section>

          <section id="disk" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Disk-space alerts</h2>
            <p>
              A full disk is the classic silent failure: logs stop writing, databases stop
              accepting, apps crash with confusing errors — and nothing tells you <em>why</em>{" "}
              until you ssh in and run <code className="tok">df</code>. So sm2 watches free
              disk space <strong>by default</strong> — configure a Discord webhook and
              you&apos;ll be warned before the server runs out, with nothing else to enable:
            </p>
            <Code copy="sm2 set disk.threshold 15">
              <span className={styles.prompt}>$ </span>sm2 set disk.threshold 15{"    "}<span className={styles.cmt}># alert when free space drops below 15% (default 10)</span>{"\n"}
              <span className={styles.prompt}>$ </span>sm2 set disk.path /var{"       "}<span className={styles.cmt}># watch a different filesystem (optional)</span>{"\n"}
              <span className={styles.prompt}>$ </span>sm2 set{"                      "}<span className={styles.cmt}># show current settings</span>{"\n"}
              <span className={styles.prompt}>$ </span>sm2 set disk.monitor off{"     "}<span className={styles.cmt}># opt out entirely</span>
            </Code>
            <Table
              head={["Key", "Meaning"]}
              rows={[
                ["disk.monitor on|off", "Master switch — on by default. Turn it off to opt out."],
                ["disk.threshold <percent>", "Free-space percentage that triggers the alert. Default: 10."],
                ["disk.path <path>", "Any path on the filesystem to watch. Default: the one holding ~/.sm2 — usually the disk your logs grow on."],
              ]}
            />
            <h3>How it behaves (designed not to spam you)</h3>
            <p>
              The agent samples the filesystem once a minute — a single{" "}
              <code className="tok">statfs</code> syscall, so the monitor costs effectively
              nothing. The alerting is stateful, not a naive threshold check:
            </p>
            <ul className={styles.list}>
              <li>
                <strong>One alert on crossing.</strong> When free space first drops below the
                threshold you get <code className="tok">⚠ disk space low</code> with the real
                numbers — e.g. <em>&quot;8.3% free (74GB of 926GB) on / — below 10%
                threshold&quot;</em> — not an alert every minute for the same problem.
              </li>
              <li>
                <strong>A reminder every 6 hours</strong> while the disk stays low, so one
                missed message can&apos;t hide an ongoing problem.
              </li>
              <li>
                <strong>Recovery with hysteresis.</strong>{" "}
                <code className="tok">💾 disk space recovered</code> fires only once free space
                climbs 2 points <em>above</em> the threshold. The margin stops the
                low → recovered → low flapping you&apos;d get when a disk hovers exactly at the
                line.
              </li>
            </ul>
            <p>
              Settings persist to <code className="tok">~/.sm2/disk.json</code> and are
              re-applied when the agent starts — and the first check runs at startup, so a
              disk that filled up while the agent was down alerts immediately.
            </p>
          </section>

          <section id="logrotate" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Log rotation</h2>
            <p>
              By default sm2 appends each app&apos;s output to{" "}
              <code className="tok">~/.sm2/logs/&lt;name&gt;.stdout.log</code> and{" "}
              <code className="tok">.stderr.log</code> — forever. A chatty app will
              eventually eat the disk (and then you&apos;ll meet the disk-space alert below).
              Turn on rotation and the files manage themselves:
            </p>
            <Code copy="sm2 set logs.max_size 50M">
              <span className={styles.prompt}>$ </span>sm2 set logs.max_size 50M{"        "}<span className={styles.cmt}># rotate once a log passes 50 MB</span>{"\n"}
              <span className={styles.prompt}>$ </span>sm2 set logs.retain 7{"            "}<span className={styles.cmt}># keep 7 rotated files, prune the rest</span>{"\n"}
              <span className={styles.prompt}>$ </span>sm2 set logs.compress true{"       "}<span className={styles.cmt}># gzip rotated files (web.stdout.log.1.gz)</span>{"\n"}
              <span className={styles.prompt}>$ </span>sm2 set logs.interval &quot;0 0 * * *&quot;{"  "}<span className={styles.cmt}># also rotate daily at midnight (optional)</span>{"\n"}
              {"\n"}
              <span className={styles.prompt}>$ </span>sm2 set{"                        "}<span className={styles.cmt}># show current settings</span>{"\n"}
              <span className={styles.prompt}>$ </span>sm2 set logs.rotate off{"          "}<span className={styles.cmt}># turn rotation back off</span>{"\n"}
              <span className={styles.prompt}>$ </span>sm2 set logs.rotate now{"          "}<span className={styles.cmt}># rotate every log immediately</span>
            </Code>
            <p>
              Setting any <code className="tok">logs.*</code> option turns rotation on.
              Settings persist to <code className="tok">~/.sm2/logrotate.json</code> and
              survive restarts. The agent checks sizes every 30s (and on the cron schedule,
              if set). Rotation is <strong>copy-truncate</strong>, so your apps keep logging
              without a restart — no reopening, no lost process. If Discord notifications are
              enabled, sm2 also pings you when a log is rotated for exceeding its limit.
            </p>
            <p>You can declare the same thing in <strong>config</strong>:</p>
            <Code>
{`logs:
  rotate: true
  max_size: 50M
  retain: 7
  compress: true
  interval: "0 0 * * *"   # optional`}
            </Code>
          </section>

          <section id="output" className={styles.section}>
            <h2><span className={styles.hash}>#</span>Output &amp; color</h2>
            <p>
              sm2 is pretty exactly as long as a human is reading, and plain the moment a
              script is. On a terminal, <code className="tok">status</code> prints a colored box —
              columns: <code className="tok">id · name · namespace · version · mode · pid · uptime ·
              ↺ · status · cpu · mem · user · watching</code> (RUNNING green, FAILED red,
              RESTARTING yellow, COMPLETED cyan, STOPPED dim). When piped it falls back to plain tab-separated
              text, so <code className="tok">grep</code> and <code className="tok">awk</code> keep
              working.
            </p>
            <Table
              head={["Control", "Effect"]}
              rows={[
                ["--json", "Machine-readable status output."],
                ["--plain", "Plain table, no box borders."],
                ["--no-color", "Box without color."],
                ["NO_COLOR=1", "Disable color (cross-tool standard)."],
                ["SM2_FORCE_COLOR=1", "Force rich output when piping (e.g. to less -R)."],
              ]}
            />
          </section>
        </main>
      </div>
      <Footer />
    </>
  );
}
