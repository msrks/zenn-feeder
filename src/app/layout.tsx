export const metadata = {
  title: "Zenn Feeder",
  description: "Zenn tech trend digest for Microsoft Teams",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
