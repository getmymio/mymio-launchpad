import type { Metadata } from 'next';
import '../../../web/src/app/globals.css';
export const metadata: Metadata = {
  title: 'Mymio Launchpad',
  description: 'Control alerts, OBS and live macros from a local button grid.',
  icons: { icon: '/live/launchpad/icon.svg' },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
