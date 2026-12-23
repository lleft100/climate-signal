import "./style.css";
export const metadata = {
  title: "Climate Signal | Global indicators",
  description:
    "Explore temperature anomalies and atmospheric carbon dioxide by year.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
