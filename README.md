<p align="center">
  <img src="public/biviu.svg" alt="Biviu" width="96" />
</p>

# Biviu Maps

A free tool at [biviu.com/maps](https://biviu.com/maps). Type a factor, such as "quality of street food", and every country gets a score, colored from red to green. Share the map to X or LinkedIn, or copy its link or image.

A second tool, [biviu.com/maps/ranking](https://biviu.com/maps/ranking), ranks a list (cities, dishes, websites…) on factors and weights you choose.

## How it works

- One request scores all 176 countries, with one 5-level rubric question per country (about 12k input tokens).
- Colors are relative: red is the lowest-scoring country, green the highest.
- One page: a map's link is `biviu.com/maps?factor=…`. Scored maps are stored on the server (memory, plus one JSON file per map in `MAPS_DATA_DIR`), so a shared link opens instantly, costs nothing, and its share card (`/maps/api/map/image?factor=…`) shows the map.
- Spend is capped per day (`JEV_DAILY_BUDGET_USD`) and per visitor (`JEV_IP_DAILY_MAP_CALLS`, `JEV_IP_DAILY_CALLS`). Stored maps don't count.

## Run it

```sh
pnpm install
cp .env.example .env.local   # add TYPESAFE_API_KEY
pnpm dev                     # http://localhost:3000/maps
pnpm test
```

## Deploy

Railway builds the Dockerfile; biviu.com's worker forwards `/maps` and `/maps/*` to it. Set `MAPS_DATA_DIR` to a mounted volume so scored maps survive redeploys.

Scores come from Jev via [TypeSafe](https://typesafe.ai)'s System One API.
