"use client";

import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./Navbar.module.css";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div className={styles.themeToggle}>
      <button
        className={`${styles.themeBtn} ${theme === "light" ? styles.active : ""}`}
        onClick={() => setTheme("light")}
        aria-label="Light mode"
      >
        <Sun size={16} />
      </button>
      <button
        className={`${styles.themeBtn} ${theme === "dark" ? styles.active : ""}`}
        onClick={() => setTheme("dark")}
        aria-label="Dark mode"
      >
        <Moon size={16} />
      </button>
      <button
        className={`${styles.themeBtn} ${theme === "system" ? styles.active : ""}`}
        onClick={() => setTheme("system")}
        aria-label="System theme"
      >
        <Monitor size={16} />
      </button>
    </div>
  );
}
