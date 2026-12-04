import './globals.css';
import { SITE } from '@/lib/site';

export const metadata = {
  title: 'VSync — a minimalistic way to browse VTOP',
  description: SITE.description,
};

/* Flags JS on before first paint, so the text-reveal CSS can hide copy that
 * is about to animate in (and only then). */
const JS_FLAG = "document.documentElement.classList.add('js')";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: JS_FLAG }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
