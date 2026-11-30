import type { Metadata } from 'next';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import './globals.css';
import { StoreProvider } from '@/components/store';
import { Shell } from '@/components/shell';
export const metadata: Metadata = {
  title: { default: 'HIPANAW — Explore Bukidnon', template: '%s · HIPANAW' },
  description:
    'Discover places to stay, scenic destinations, local experiences, and your next Bukidnon adventure. An interactive travel prototype.',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
