import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SITE } from "../../lib/site";

// Sets the page title and meta description for each route.
const META: Array<{ match: RegExp; title: string; description: string }> = [
  { match: /^\/login/, title: "Sign in", description: "Sign in to DSA Virtual Lab with Google or an email code." },
  { match: /^\/register/, title: "Create account", description: "Create a free DSA Virtual Lab account to track your practicals." },
  { match: /^\/privacy/, title: "Privacy Policy", description: "How DSA Virtual Lab collects, uses and protects your information." },
  { match: /^\/terms/, title: "Terms of Service", description: "The rules for using DSA Virtual Lab." },
  { match: /^\/contact/, title: "Contact and Help", description: "Get help or contact cinexxdeep on Instagram or by email." },
  { match: /^\/dashboard/, title: "Dashboard", description: "Your progress, recent practicals and recommendations." },
  { match: /^\/lab/, title: "3D Virtual Laboratory", description: "Explore a 3D computer lab and open a workstation to start a practical." },
  { match: /^\/experiments\/[^/]+\/workspace/, title: "Workspace", description: "Simulate the algorithm step by step and run the Java program." },
  { match: /^\/experiments/, title: "Experiments", description: "All 17 DSA practicals in arrays, stacks, queues, lists, trees, sorting, searching, graphs and hashing." },
  { match: /^\/playground/, title: "Java Playground", description: "Write and run Java code safely in your browser." },
  { match: /^\/progress/, title: "My Progress", description: "See your completed practicals and attempts." },
  { match: /^\/history/, title: "Experiment History", description: "Your recent simulation runs and Java runs." },
  { match: /^\/profile/, title: "Profile", description: "Your account details and activity." },
  { match: /^\/admin/, title: "Admin", description: "Manage experiments, categories and student activity." },
];

export default function RouteMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const entry = META.find((m) => m.match.test(pathname));
    const title = entry ? `${entry.title} · ${SITE.name}` : SITE.name;
    const description = entry?.description ?? "Learn data structures and algorithms in a 3D virtual computer lab.";
    document.title = title;
    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.name = "description";
      document.head.appendChild(tag);
    }
    tag.content = description;
  }, [pathname]);
  return null;
}
