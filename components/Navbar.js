"use client";
import { useAuth } from "../lib/AuthContext";
import { useRouter } from "next/navigation";
import styles from "./Navbar.module.css";
import { ThemeToggle } from "./ThemeToggle";

export default function Navbar({ title }) {
  const { userData, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <nav className={styles.nav}>
      <div className={styles.left}>
        <span className={styles.logo}>BIT Durg</span>
        {title && <span className={styles.divider}>/</span>}
        {title && <span className={styles.title}>{title}</span>}
      </div>
      <div className={styles.right}>
        <ThemeToggle />
        <div className={styles.userInfo}>
          <div className={styles.avatar}>
            {userData?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className={styles.userDetails}>
            <span className={styles.userName}>{userData?.name || "User"}</span>
            <span className={styles.userRole}>{userData?.role || "student"}</span>
          </div>
        </div>
        <button className="btn-ghost" onClick={handleLogout} style={{ padding: "8px 16px", fontSize: 13 }}>
          Sign Out
        </button>
      </div>
    </nav>
  );
}