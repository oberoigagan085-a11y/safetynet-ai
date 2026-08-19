import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SafeNet AI",
  description: "Community safety intelligence platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen">
        <main className="max-w-md mx-auto h-screen bg-white dark:bg-gray-950 shadow-xl overflow-hidden relative flex flex-col">
          <header className="bg-blue-600 text-white p-4 flex items-center justify-between shadow-md z-10 relative">
            <h1 className="text-xl font-bold tracking-tight">SafeNet AI</h1>
            <span className="text-xs bg-blue-700 px-2 py-1 rounded-full font-medium">Hackathon Demo</span>
          </header>
          {children}
        </main>
      </body>
    </html>
  );
}
