import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";

function collectDistAssets(distDir, currentDir = distDir) {
	const results = [];
	for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
		const full = path.join(currentDir, entry.name);
		if (entry.isDirectory()) {
			results.push(...collectDistAssets(distDir, full));
		} else if (entry.name !== "sw.js" && !entry.name.endsWith(".map")) {
			const rel = path.relative(distDir, full).split(path.sep).join("/");
			results.push("./" + rel);
		}
	}
	return results.sort();
}

function offlineServiceWorkerPlugin() {
	return {
		name: "offline-service-worker",
		apply: "build",
		closeBundle() {
			const distDir = path.resolve("dist");
			if (!fs.existsSync(distDir)) return;
			const assets = ["./", ...collectDistAssets(distDir)];
			const hasher = crypto.createHash("sha256");
			for (const rel of assets) {
				if (rel === "./") continue;
				const full = path.join(distDir, rel.slice(2));
				hasher.update(rel);
				hasher.update(fs.readFileSync(full));
			}
			const cachePrefix = "amm-hub-";
			const cacheVersion = cachePrefix + hasher.digest("hex").slice(0, 12);

			const swSource = `/* Offline-first subpath-safe Service Worker (auto-generated at build time) */
const CACHE_PREFIX = ${JSON.stringify(cachePrefix)};
const CACHE_NAME = ${JSON.stringify(cacheVersion)};
const PRECACHE_ASSETS = ${JSON.stringify(assets, null, 2)};

function normalizeScopePath(scopeUrl) {
  return scopeUrl.pathname.endsWith("/")
    ? scopeUrl.pathname
    : scopeUrl.pathname + "/";
}

function isHubScopedNavigation(reqUrl, scopeUrl) {
  const scopePath = normalizeScopePath(scopeUrl);
  const scopeNoSlash = scopePath.slice(0, -1);
  return (
    reqUrl.pathname === scopePath ||
    reqUrl.pathname === scopePath + "index.html" ||
    (scopeNoSlash.length > 0 && reqUrl.pathname === scopeNoSlash)
  );
}

let cachedPrecacheScopeBase = null;
let cachedPrecachePathnames = null;

function getPrecachePathnames(scopeUrl) {
  const scopeBase = new URL(normalizeScopePath(scopeUrl), scopeUrl.origin).href;
  if (cachedPrecacheScopeBase !== scopeBase || !cachedPrecachePathnames) {
    cachedPrecacheScopeBase = scopeBase;
    cachedPrecachePathnames = new Set(
      PRECACHE_ASSETS.map((rel) => new URL(rel, scopeBase).pathname)
    );
  }
  return cachedPrecachePathnames;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const reqUrl = new URL(req.url);
  if (reqUrl.origin !== self.location.origin) return;

  const scopeUrl = new URL(self.registration.scope);

  if (req.mode === "navigate") {
    if (!isHubScopedNavigation(reqUrl, scopeUrl)) {
      return;
    }
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return caches
          .match(new URL("./index.html", scopeUrl).href)
          .then((indexRes) => indexRes || caches.match(scopeUrl.href))
          .then((fallback) => fallback || fetch(req));
      })
    );
    return;
  }

  if (!getPrecachePathnames(scopeUrl).has(reqUrl.pathname)) {
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((networkRes) => {
        if (!networkRes || networkRes.status !== 200 || networkRes.type !== "basic") {
          return networkRes;
        }
        const clone = networkRes.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        return networkRes;
      });
    })
  );
});
`;
			fs.writeFileSync(path.join(distDir, "sw.js"), swSource, "utf8");
		},
	};
}

export default defineConfig({
	base: "./",
	build: {
		outDir: "dist",
		emptyOutDir: true,
		assetsDir: "assets",
		sourcemap: false,
		target: "es2020",
	},
	plugins: [offlineServiceWorkerPlugin()],
});
