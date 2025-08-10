import "@/styles/globals.css";
import { SidebarProvider } from "@/context/SidebarContext";

export default function App({ Component, pageProps }) {
  return (
    <SidebarProvider>
      <Component {...pageProps} />
    </SidebarProvider>
  );
}
