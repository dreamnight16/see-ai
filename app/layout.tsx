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
  themeColor: '#ECECE6',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    /* eslint-disable @next/next/no-css-tags --
 dndl 3.0 的 tokens.css / dndl.css / js/dndl.js 逐字节取自 dreamnight-design，
 以独立静态资源原样加载（dndl.layer.css 只声明 @import 与层序），字体由固定层自托管。 */
    <html lang="zh-CN" className="antialiased">
      <link rel="stylesheet" href="/vendor/dndl3/dndl.layer.css" precedence="dndl" />
      <body>
        <AppShell>{children}</AppShell>
        <script src="/vendor/dndl3/js/dndl.js" defer />
      </body>
    </html>
  );
}
