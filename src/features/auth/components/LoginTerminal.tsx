import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { GlitchText, ScanlineOverlay } from "@/shared/components/decorative";
import { useAuthStore } from "@/features/auth/stores/auth-store";
import { setBaseUrl, ApiError } from "@/lib/api";

interface TerminalLine {
  text: string;
  type: "system" | "input" | "error" | "success" | "info";
}

const BOOT_LINES: string[] = [
  "TWIN PEAKS SYSTEM // v5.0.0",
  "INITIALIZING SUBSYSTEMS...",
  "├─ MEMORY CORE .......... OK",
  "├─ CMYK ENGINE .......... OK",
  "├─ NEURAL INTERFACE ..... OK",
  "├─ ENCRYPTION AES-256 ... ACTIVE",
  "└─ CONNECTION ........... STANDBY",
  "",
  'TYPE "/help" FOR AVAILABLE COMMANDS',
  "",
];

const REGISTRATION_MSG =
  import.meta.env.VITE_REGISTRATION_MSG ??
  "系统测试中，请联系管理员获取账号";

export function LoginTerminal() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuthStore();

  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [input, setInput] = useState("");
  const [bootDone, setBootDone] = useState(false);
  const [awaitingPassword, setAwaitingPassword] = useState(false);
  const [pendingUsername, setPendingUsername] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: "/" });
    }
  }, [isAuthenticated, navigate]);

  // Boot sequence
  useEffect(() => {
    let idx = 0;
    const timer = setInterval(() => {
      if (idx < BOOT_LINES.length) {
        const line = BOOT_LINES[idx]!;
        setLines((prev) => [
          ...prev,
          { text: line, type: "system" },
        ]);
        idx++;
      } else {
        setBootDone(true);
        clearInterval(timer);
      }
    }, 120);
    return () => clearInterval(timer);
  }, []);

  // Auto-scroll output
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [lines]);

  // Focus input
  useEffect(() => {
    if (bootDone) {
      inputRef.current?.focus();
    }
  }, [bootDone]);

  const addLine = useCallback(
    (text: string, type: TerminalLine["type"] = "system") => {
      setLines((prev) => [...prev, { text, type }]);
    },
    [],
  );

  const handleCommand = useCallback(
    async (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      // If awaiting password
      if (awaitingPassword) {
        addLine("PASSWORD: ********", "input");
        setIsProcessing(true);
        try {
          await login(pendingUsername, trimmed);
          addLine("ACCESS GRANTED", "success");
          addLine(`WELCOME, ${pendingUsername.toUpperCase()}`, "success");
          addLine("REDIRECTING TO MAIN MENU...", "system");
          setTimeout(() => navigate({ to: "/" }), 1000);
        } catch (err) {
          if (err instanceof ApiError) {
            if (err.status === 401 || err.status === 400) {
              addLine("ACCESS DENIED: INVALID CREDENTIALS", "error");
            } else {
              addLine(`CONNECTION ERROR: ${err.status} ${err.statusText}`, "error");
            }
          } else {
            addLine("CONNECTION ERROR: UNABLE TO REACH SERVER", "error");
          }
        } finally {
          setIsProcessing(false);
          setAwaitingPassword(false);
          setPendingUsername("");
        }
        return;
      }

      addLine(`> ${trimmed}`, "input");

      // Parse command
      const parts = trimmed.split(/\s+/);
      const cmd = parts[0]?.toLowerCase();

      switch (cmd) {
        case "/login": {
          const username = parts[1];
          if (!username) {
            addLine("USAGE: /login <username>", "error");
            break;
          }
          addLine(`LOGIN AS: ${username.toUpperCase()}`, "system");
          addLine("ENTER PASSWORD:", "system");
          setPendingUsername(username);
          setAwaitingPassword(true);
          break;
        }

        case "/register":
          addLine(REGISTRATION_MSG, "info");
          break;

        case "/config": {
          const url = parts[1];
          if (!url) {
            addLine("USAGE: /config <api_url>", "error");
            addLine("EXAMPLE: /config http://192.168.1.100:8000", "info");
            break;
          }
          setBaseUrl(url);
          addLine(`API ENDPOINT SET TO: ${url}`, "success");
          break;
        }

        case "/help":
          addLine("AVAILABLE COMMANDS:", "system");
          addLine("  /login <username>  - 登录系统", "info");
          addLine("  /register          - 注册信息", "info");
          addLine("  /config <url>      - 设置服务器地址", "info");
          addLine("  /help              - 显示帮助", "info");
          addLine("  /clear             - 清空终端", "info");
          break;

        case "/clear":
          setLines([]);
          break;

        default:
          addLine(`UNKNOWN COMMAND: ${cmd}`, "error");
          addLine('TYPE "/help" FOR AVAILABLE COMMANDS', "info");
      }
    },
    [awaitingPassword, pendingUsername, login, navigate, addLine],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !isProcessing) {
      handleCommand(input);
      setInput("");
    }
  };

  const lineColor: Record<TerminalLine["type"], string> = {
    system: "text-muted-foreground",
    input: "text-foreground",
    error: "text-soul-m",
    success: "text-online",
    info: "text-soul-c",
  };

  return (
    <div
      className="relative min-h-screen bg-black text-foreground flex flex-col"
      onClick={() => inputRef.current?.focus()}
    >
      <ScanlineOverlay />

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        className="flex-shrink-0 pt-[15vh] pb-8 text-center"
      >
        <GlitchText
          text="DIGITAL GHOST"
          as="h1"
          className="text-5xl font-tech font-bold italic tracking-widest"
        />
        <p className="mt-2 font-tech text-sm text-muted-foreground tracking-[0.3em]">
          电 子 幽 灵
        </p>
      </motion.div>

      {/* Terminal output */}
      <div className="flex-1 overflow-hidden px-4">
        <div
          ref={outputRef}
          className="mx-auto max-w-2xl h-full overflow-y-auto pb-4 font-tech text-sm leading-relaxed"
        >
          <AnimatePresence>
            {lines.map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.15 }}
                className={`${lineColor[line.type]} ${
                  line.text === "" ? "h-4" : ""
                }`}
              >
                {line.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Input area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: bootDone ? 1 : 0.3, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="flex-shrink-0 border-t border-border bg-black/90 px-4 py-3"
      >
        <div className="mx-auto flex max-w-2xl items-center gap-2 font-tech text-sm">
          <span className="text-soul-c shrink-0">
            {awaitingPassword ? "PASSWORD >" : "DG >"}
          </span>
          <input
            ref={inputRef}
            type={awaitingPassword ? "password" : "text"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!bootDone || isProcessing}
            className="flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground/50 caret-soul-c"
            placeholder={
              bootDone
                ? awaitingPassword
                  ? "••••••••"
                  : '/login <username> or "/help"'
                : "INITIALIZING..."
            }
            autoComplete="off"
            spellCheck={false}
          />
          {isProcessing && (
            <span className="text-warning animate-pulse">PROCESSING...</span>
          )}
        </div>
      </motion.div>
    </div>
  );
}
