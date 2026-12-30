# Satellite assurance pilot

This pilot is part of cengkuru/cost-transparency-atlas. The implementation adds a separate page via the landing page and the Layers dialogue. The base Atlas still loads without downloading the 11 images. No service, tracker or scheduled job is added. The static preview works offline with JavaScript enabled. External source links need connectivity.

Run npm ci, npm test and npm run build with the project's Node 22. Serve dist with python3 -m http.server 4174 --directory dist. The delivered build was checked on Node 24.24.0. The pilot is pinned to the September 2026 snapshot. The map pins remain publisher locations.

## Refresh and review

The optional offline audit requires Python 3.11+ and ijson. Use python3 scripts/audit-sites.py /path/to/packages YYYY-MM-DD from the repository root. Each JSON package must be named for the publisher ID. Follow the existing registry licensing checks. Check downloaded package hashes against assurance/audit.json. The script writes data/raw/audit.json and data/raw/geometry.ndjson for review. Keep the latter private. Compare before promoting any new audit. Review the case pair, dates, captions and tests before replacing the saved snapshot or audit. The derived review file normalises order separately from the source. Source URLs can change. Direct reads of NASA GIBS renders are recorded in images.json with the request and bytes' SHA-256.

A coarse country envelope tests axis order. Matching an envelope cannot verify a site. The audit does not validate all GeoJSON, infer missing geometry, assess work type or establish unique assets. Broad corridors can also misrepresent a short work package. Check the 27 shortlisted records manually against surveyed boundaries and works schedules. A candidate is not a verified project.

## Field test

For each selected project, obtain the authority's geometry, dated claim and field record. Have a reviewer record the inspection decision before revealing the imagery, then export their decision after comparison. Keep payment dates, certificates and physical observations distinct. Compare decisions with a field assessment, count false alarms and time used. No external reviewer or buyer has been contacted.

The two dam examples have independent operator milestones only. The Saka window is regional context, not a surveyed site. OPERA DSWx-HLS is a derived water classification using HLS observations. No area estimate, causal inference or progress percentage is derived from rendered colours. See the linked NASA, operator, contractor and publisher sources in the page and audit.

## Coordinate review

After running the Python audit, run node scripts/prepare-coordinates.mjs. Compare data/raw/reviewed.json and data/raw/coordinate-input.json.gz with assurance/audit.json and assurance/coordinate-input.json.gz before promotion. The compact input joins published point pairs by index to the pinned, immutable Atlas snapshot. No raw package goes to Pages. Coordinate-review.json is a separate derived product. The unmodified source pairs and source package hashes remain available for audit. Future ingest uses the same rule with metric version 1.1.0. Changes of publisher coverage require reviewing the region allowlist. A changed source format must never trigger a second reversal.

Boundaries come from Natural Earth, ne_10m_admin_1_states_provinces.geojson from nvkelso/natural-earth-vector, SHA-256 22d0e3ad85eb3e27f17cabf8ba2d50e554fbc27a87796ff891d958185da62fb5. Regions are the union of ECU provinces, ID-NB and MX-JAL respectively. Only wholly consistent point sets with a single plausible orientation are eligible. This is a plausibility screen. Coastlines, disputed areas and addresses require manual checks. Duplicate locality points cannot establish project footprints. Source publishers and licence links are included in the derived download. Do not add these points to the publisher map as verified worksites.

## Geographic precision, version 1

The explorer reports the percentage of matched records with geometry that passes screening, lacks an explicit region label and is not repeated within the publisher. Each matched record counts once. The numerator adds unshared point records and unshared lines or polygons. Display these separately. Unmatched records stay outside the rate. A publisher with no matches has no rate. No dimension certifies accuracy, ownership, satellite suitability or completion.

Geometry review takes priority over descriptions ending in “Region”, then shared geometry, then unshared lines or polygons and points. Locations without geometry are described separately. Duplicate checks compare exact XY values within a publisher after axis review, ignoring height and counting each geometry once per record. Any shared geometry excludes the whole record. Ordered vertices are compared for lines and polygons. Rounding, translations, reversed paths and near duplicates may escape detection. Shared sites can be legitimate. Country rectangles are approximate. The three publishers with known axis issues also require jurisdiction checks. An unshared point still needs site evidence. Request survey coordinates or a signed alignment before using imagery.

For the saved historical release run node scripts/precision-audit.mjs after the location audit. Compare data/raw/precision.json with assurance/precision.json before promotion. Keep the input sidecar private. The fingerprint, observation date, denominator and publisher hash must match the reviewed audit. Subsequent ingestion (metric 1.2.0) computes the same measure on the full licensed publication as it streams in. Historical publisher anchors and source packages stay unchanged.
