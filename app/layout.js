import localFont from 'next/font/local';
import './globals.css';

const manrope = localFont({
  src: '../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  weight: '200 800',
  display: 'swap',
  variable: '--font-manrope',
});

export const metadata = {
  title: 'WINLEAP — What Is Next?',
  description: 'A community of professionals and learners who learn, explore, apply, and progress together.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={manrope.variable}>
      <body>{children}</body>
    </html>
  );
}
