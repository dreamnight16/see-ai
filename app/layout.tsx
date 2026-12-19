import type { Metadata, Viewport } from 'next';
import AppShell from './app-shell';
import './globals.css';

export const metadata: Metadata = {
  title: '见 AI',
  description:
    '面向非专业大学生的 AI 入门课：作业、论文、汇报、简历、四六级怎么用 AI，以及什么时候不该用。不配 API Key 也能学。',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: '见 AI',
    statusBarStyle: 'default',
  },
};

export const viewport: Viewport = {
  themeColor: '#f5f5f5',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    /* eslint-disable @next/next/no-css-tags --
       DNDL 4.0 固定层逐字节取自 dreamnight-design（44ae52b），
       tokens.css 与 dndl.css 按原样作为静态资源加载，字体由固定层自托管。 */
    <html lang="zh-CN">
      <head>
        <link rel="icon" href="/vendor/dndl4/assets/favicon.svg" type="image/svg+xml" />
        <link rel="stylesheet" href="/vendor/dndl4/tokens.css" />
        <link rel="stylesheet" href="/vendor/dndl4/dndl.css" />
      </head>
      <body>
        <AppShell>{children}</AppShell>
        <script src="/vendor/dndl4/js/dndl.js" defer />
      </body>
    </html>
  );
}
