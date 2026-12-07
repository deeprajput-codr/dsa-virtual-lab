import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import HelpButton from "./HelpButton";

// Layout for pages anyone can open: sign-in, legal pages and contact.
export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
      <HelpButton />
    </div>
  );
}
