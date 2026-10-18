import { readFile } from "node:fs/promises";
import { join } from "node:path";
import SiteHeader from "../components/SiteHeader";
import "./site-1.css";
import "./site-2.css";
import "./project.css";

export default async function RootLayout({ children }) {
  const footer = await readFile(join(process.cwd(), "content", "footer.html"), "utf8");

  return (
    <html lang="en">
      <body className="montserrat_9f318bbb-module__KigNCa__variable orbitron_39bc8f2c-module__Zjos3W__variable antialiased">
        <SiteHeader />
        {children}
        <div className="page-template" dangerouslySetInnerHTML={{ __html: footer }} />
      </body>
    </html>
  );
}
