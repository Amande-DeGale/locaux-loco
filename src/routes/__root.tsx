import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Analytics } from "@vercel/analytics/react";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { FavoritesProvider } from "../hooks/use-favorites";
import { ListingsProvider } from "../hooks/use-listings";
import { SiteHeader, MobileNav, SiteFooter } from "../components/app/site-chrome";
import { AppPageBackground } from "../components/app/app-background";
import { Button } from "../components/ui/button";
import { Toaster } from "../components/ui/sonner";

/** Pages internes de l'appli : favoris, annonces, compte. */
const INTERNAL_PATHS = ["/favoris", "/deposer", "/compte"];
const isInternalPage = (pathname: string) =>
  INTERNAL_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="sketch-card w-full max-w-md -rotate-1 bg-card p-8 text-center">
        <h1 className="font-display text-7xl font-black text-accent">404</h1>
        <h2 className="mt-4 font-display text-xl font-extrabold text-foreground">
          Page introuvable
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">Cette page n'existe pas ou a déménagé.</p>
        <div className="mt-6">
          <Button asChild>
            <Link to="/">Retour à l'accueil</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="sketch-card w-full max-w-md rotate-1 bg-card p-8 text-center">
        <h1 className="font-display text-xl font-extrabold tracking-tight text-foreground">
          La page n'a pas pu s'afficher
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Un problème est survenu. Réessayez ou revenez à l'accueil.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Réessayer
          </Button>
          <Button variant="outline" asChild>
            <a href="/">Retour à l'accueil</a>
          </Button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "google-adsense-account", content: "ca-pub-3139296040475903" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#8a5a34" },
      { title: "LOCAUX LOCO — Se loger, sans virer fou !" },
      {
        name: "description",
        content: "Trouvez un logement à louer au Québec : appartements, plex, maisons et chalets.",
      },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "LOCAUX LOCO — Se loger, sans virer fou !" },
      {
        property: "og:description",
        content: "Trouvez un logement à louer au Québec : appartements, plex, maisons et chalets.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,800;9..144,900&family=Nunito:wght@400;600;700;800;900&family=Caveat:wght@600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr-CA">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <QueryClientProvider client={queryClient}>
      <ListingsProvider>
        <FavoritesProvider>
          <div className="relative flex min-h-screen flex-col font-sans text-foreground">
            {isInternalPage(pathname) ? <AppPageBackground /> : null}
            <SiteHeader />
            <main className="relative z-10 flex-1 pb-24 md:pb-0">
              <Outlet />
            </main>
            <SiteFooter />
            <MobileNav />
          </div>
          <Toaster />
          <Analytics />
        </FavoritesProvider>
      </ListingsProvider>
    </QueryClientProvider>
  );
}
