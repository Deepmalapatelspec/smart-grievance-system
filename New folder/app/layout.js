import "./globals.css";
import { AuthProvider } from "../lib/AuthContext";

export const metadata = {
  title: "GrievanceIQ — BIT Durg",
  description: "Smart Grievance Redressal System for BIT Durg",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
