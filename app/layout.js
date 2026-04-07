import "./globals.css";
import { AuthProvider } from "../lib/AuthContext";
import { ThemeProvider } from "../components/ThemeProvider";

export const metadata = {
  title: "Grievance Redressal — BIT Durg",
  description: "Smart Grievance Redressal System for BIT Durg",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
