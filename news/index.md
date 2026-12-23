# Changelog

## bluertopo 0.0.3

CRAN release: 2026-12-21

- Declared `curl (>= 6.0.0)` in `Imports`. URL validation uses
  [`curl::curl_parse_url()`](https://rdrr.io/pkg/curl/man/curl_parse_url.html),
  which first appeared in curl 6.0.0; with older curl versions every
  download failed with “Could not parse source URL”.
- The session-specific `/tmp` fallback cache is now removed when the
  package is unloaded or the R session ends. R deletes only its own
  temporary directory at exit, so previous sessions could leave
  downloaded GeoTIFFs in `/tmp`.
- `verify = "size"` now works. The BlueTopo tile scheme does not record
  file sizes, so each asset’s expected size is the Content-Length that
  the BlueTopo bucket reports for the same object. Previously the option
  always failed. Size failures are now reported as size, not checksum,
  failures.
- Uncertainty now defaults to `"max"` resampling when an explicit output
  grid is requested, so each output cell reports the largest source
  uncertainty it covers instead of a bilinear average that understates
  it. `"min"` and `"max"` are now accepted resampling methods. Pass
  `resampling = c(uncertainty = "bilinear")` for the previous behaviour.
- [`terra::SpatExtent`](https://rspatial.github.io/terra/reference/SpatExtent-class.html)
  AOIs, which carry no CRS and are read as EPSG:4326, are now checked
  against longitude/latitude bounds, so a projected extent gives a clear
  error instead of a failed projection.
- Lock waits now default to 600 seconds instead of 30 and can be set
  with `options(bluertopo.lock_timeout_seconds = ...)`, so a session
  waiting for another session’s tile download no longer times out early.
- `citation("bluertopo")` now reports the installed package version.
- Rewrote the README and website, and gave the worked examples clearer
  titles.

## bluertopo 0.0.2

CRAN release: 2026-08-27

- Use an external, session-specific temporary cache when R’s configured
  temporary directory is nested inside the user’s home directory. This
  keeps default package caching out of the home directory on affected
  Linux systems.

## bluertopo 0.0.1

CRAN release: 2026-08-04

- Initial package scaffold with NOAA BlueTopo catalog discovery, native
  resolution selection, original-file download, terra-backed extraction,
  cache management, fixtures, tests, and documentation.
