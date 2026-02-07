import './globals.css';
import { Sidebar } from '../components/layout/sidebar';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#050505]">
        <Sidebar />
        <div className="pl-20 min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}