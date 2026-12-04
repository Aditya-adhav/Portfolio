import type { Metadata } from 'next';
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { SoundProvider } from '@/components/SoundToggle';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

const spaceGrotesk = Space_Grotesk({
  variable: '--font-space-grotesk',
  subsets: ['latin'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Aditya Adhav | Cloud / Software Engineer — Interactive 3D Command Hub',
  description:
    'Interactive 3D Portfolio of Aditya Adhav — Cloud / Software Engineer specializing in Python, Terraform, Microsoft Azure, FastAPI, and Docker.',
  keywords: [
    'Aditya Adhav',
    'Cloud / Software Engineer',
    'Cloud Engineer',
    'Software Engineer',
    'DevOps',
    'Python',
    'Terraform',
    'Microsoft Azure',
    'Three.js Portfolio',
  ],
  openGraph: {
    title: 'Aditya Adhav | Cloud / Software Engineer 3D Command Hub',
    description: 'Cloud / Software Engineer — Level 99',
    type: 'website',
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="h-full bg-[#050814] text-[#e2ecff] overflow-hidden select-none sm:select-auto">
        <SoundProvider>{children}</SoundProvider>
      </body>
    </html>
  );
}
