import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// app/layout.js
export const metadata = {
  title: 'Reseñas · Sorteo',
  description: 'Verificación de reseñas 5★ y registro en sorteo',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      {/* OJO: className fija, sin estados/efectos/condicionales */}
      <body className="min-h-screen bg-white text-neutral-900 antialiased">
        {children}
      </body>
    </html>
  );
}
