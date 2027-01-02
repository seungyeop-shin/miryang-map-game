// The first thing that runs: the map of the country, or the 고장 the address names (?town=)
import { TOWNS } from "./towns.js?v=30"; const q = new URLSearchParams(location.search).get("town"); await import(`./${TOWNS[q] ? "route" : "nation"}.js${new URL(import.meta.url).search}`);
