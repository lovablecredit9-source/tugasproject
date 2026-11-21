export function refuseOffline(hostname: string, prod: boolean, framed: boolean, off: boolean) {
  const host = hostname.toLowerCase();
  return (
    !prod ||
    framed ||
    off ||
    /(^|\.)(lovableproject\.com|lovableproject-dev\.com|beta\.lovable\.dev)$/.test(host) ||
    (/\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host) &&
      (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(host.split(".")[0] ?? "") ||
        /^project--.+-dev$/.test(host.split(".")[0] ?? "")))
  );
}
export async function setupOffline() {
  if (!("serviceWorker" in navigator)) return;
  if (
    refuseOffline(
      location.hostname,
      import.meta.env.PROD,
      window.self !== window.top,
      new URLSearchParams(location.search).get("sw") === "off",
    )
  ) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations
        .filter((r) =>
          [r.active, r.waiting, r.installing].some(
            (w) => w && new URL(w.scriptURL).pathname === "/sw.js",
          ),
        )
        .map((r) => r.unregister()),
    );
    return;
  }
  const { registerSW } = await import("virtual:pwa-register");
  registerSW({ immediate: true });
}
