import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { StoreProvider } from "@/components/store";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <Header />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer />
    </StoreProvider>
  );
}
