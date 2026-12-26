import { Header } from "@/components/Header";
import { MeProvider } from "@/components/Me";
import { MobileNav } from "@/components/MobileNav";

/** Public site: menu bar on top, floating bottom bar on phones. The admin console has its own layout. */
export default function SiteLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <MeProvider>
      <Header />
      {children}
      <MobileNav />
    </MeProvider>
  );
}
