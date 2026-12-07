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
  themeColor: '#F2EBDC',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    /* eslint-disable @next/next/no-css-tags --
 dndl.css / dndl.js 逐字节取自 dreamnight-design（见 public/vendor/dndl/VERSION），
 必须作为独立静态资源原样加载；字体由 dndl.css 的 @font-face 自托管。 */
    <html lang="zh-CN" data-product="seeai" className="antialiased">
      <link rel="stylesheet" href="/vendor/dndl/dndl.layer.css" precedence="dndl" />
      <body>
        <AppShell>{children}</AppShell>
        <script src="/vendor/dndl/dndl.js" defer />
      </body>
    </html>
  );
}
