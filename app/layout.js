import './globals.css';

export const metadata = {
  title: 'WINLEAP — What Is Next?',
  description: 'A community of professionals and learners who learn, explore, apply, and progress together.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
