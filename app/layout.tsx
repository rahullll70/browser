import type { Metadata } from 'next';
import { Poppins } from 'next/font/google'; 
import './globals.css';

import Navbar from './components/navbar/Navbar';
import { WallpaperProvider } from '@/context/WallpaperContext';


const poppins = Poppins({
  variable: '--font-poppins',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
});

export const metadata: Metadata = {
  title: 'Horizon',
  description: '',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang='en'>
      <body className={`${poppins.className} font-sans antialiased bg-black`}>
        <WallpaperProvider>
          <div className='flex h-screen overflow-hidden'>
            {/* Main Area */}
            <div className='flex flex-col flex-1'>
              <Navbar />
              <main className='flex-1 relative'>{children}</main>
            </div>
          </div>
        </WallpaperProvider>
      </body>
    </html>
  );
}
