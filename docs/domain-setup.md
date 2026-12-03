# Put the app at biviu.com/maps

The app runs on Railway. biviu.com is a static site on a Cloudflare Worker; the worker forwards `/maps` and `/maps/*` to this Railway service. The app already serves everything under `/maps` (Next `basePath`), so the worker passes paths through unchanged.

## 1. Railway (the existing custom-relevance service)

1. **Settings → Networking:** remove the custom domain `jev.foglight.co`. Keep (or generate) the Railway domain, e.g. `custom-relevance-production.up.railway.app`. Write it down: it is `MAPS_ORIGIN` below.
2. **Volume:** add a volume mounted at `/data`. Scored maps are saved there, so shared links keep working after a redeploy.
3. **Variables:**

   | Name | Value |
   |---|---|
   | `TYPESAFE_API_KEY` | unchanged |
   | `NEXT_PUBLIC_POSTHOG_KEY` | Biviu's PostHog project token (`phc_…`). Read at build time, so redeploy after changing it. |
   | `JEV_DAILY_BUDGET_USD` | `5` |
   | `JEV_IP_DAILY_MAP_CALLS` | `30` |
   | `MAPS_DATA_DIR` | `/data` |
   | `RAILWAY_RUN_UID` | `0` (the image runs as a non-root user; this lets it write to the volume) |

4. **Deploy** the `main` branch. The healthcheck is `/maps/api/health` (in `railway.json`).
5. **Check:** `https://<railway-domain>/maps` shows the map.

## 2. Cloudflare (biviu.com)

The biviu repo PR adds the forward (`website/worker.ts`, `website/wrangler.jsonc`).

1. In `website/wrangler.jsonc`, set `vars.MAPS_ORIGIN` to `https://<railway-domain>` (no trailing slash).
2. Merge, then deploy: `cd website && npm run deploy`.
3. **Check:** `https://biviu.com/maps` shows the map, and `https://biviu.com/maps/api/health` returns `{"ok":true,…}`.

## 3. PostHog

In Biviu's project, turn on cookieless mode: Project Settings → Web analytics → cookieless server hash. The app sends `map_scored`, `map_shared` (with the channel only) and `cta_clicked`.

## 4. jev.foglight.co → biviu.com/maps

DNS alone can't redirect a web address; it needs a redirect rule at the DNS provider.

**If foglight.co is on Cloudflare:**

1. **DNS:** replace the `jev` record (today a CNAME to Railway) with `AAAA jev 100::`, **Proxied** (orange cloud). `100::` is a placeholder address; Cloudflare answers before it matters.
2. **Rules → Redirect Rules → Create rule:**
   - When: Hostname equals `jev.foglight.co`
   - Then: Static URL `https://biviu.com/maps`, status `301`, **Preserve query string** on.

**Elsewhere:** use the registrar's "URL forwarding" for `jev.foglight.co` → `https://biviu.com/maps`, permanent (301), keeping the query string if offered.

Old map links (`jev.foglight.co/map?factor=…`) land on `biviu.com/maps?factor=…`, which opens the same map.

## 5. Final checks

- `curl -s "https://biviu.com/maps?factor=coffee+culture" | grep og:image` shows `https://biviu.com/maps/api/map/image?factor=…`.
- Open that image URL: the card shows the map once someone has scored that factor.
- Paste a map link into LinkedIn's Post Inspector (linkedin.com/post-inspector) to see the card.
- `curl -sI https://jev.foglight.co/map?factor=x` returns `301` to `https://biviu.com/maps?factor=x`.
