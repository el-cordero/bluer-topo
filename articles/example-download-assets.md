# Download and verify source files

This page was built from BlueTopo tiles downloaded and verified when the
site was built.

[`bluertopo_download()`](https://el-cordero.github.io/bluer-topo/reference/bluertopo_download.md)
saves the original GeoTIFFs and their raster attribute table (RAT)
files, checks each against NOAA’s SHA-256 checksum, and writes a record
of every file.

## Example area

## First download

``` r

manifest <- bluertopo_download(
  real_aoi,
  path = real$download_dir,
  resolution = "native",
  coverage = "fill",
  rat = TRUE,
  verify = "sha256",
  on_exists = "verify",
  progress = FALSE,
  quiet = TRUE
)
```

| Tile ID | Asset | Source file | Status | Verification | Verified | Size (MB) | SHA-256 | Attempts |
|:---|:---|:---|:---|:---|:---|---:|:---|---:|
| BH4XC5FK | GeoTIFF | BlueTopo_BH4XC5FK_20261218.tiff | Reused and verified | sha256 | Yes | 5.407 | 0497077c0c4c | 0 |
| BH4XC5FK | RAT | BlueTopo_BH4XC5FK_20261218.tiff.aux.xml | Reused and verified | sha256 | Yes | 0.105 | b08bfe73edbf | 0 |
| BH4XD5FK | GeoTIFF | BlueTopo_BH4XD5FK_20261218.tiff | Reused and verified | sha256 | Yes | 4.055 | 692db6e01c9f | 0 |
| BH4XD5FK | RAT | BlueTopo_BH4XD5FK_20261218.tiff.aux.xml | Reused and verified | sha256 | Yes | 0.069 | 43f07736cdb5 | 0 |

## Reuse existing verified files

| Status              | count | verified_count |
|:--------------------|------:|---------------:|
| Reused and verified |     4 |              4 |

## Manifest files

| Manifest file | Exists | Bytes |
|:---|:---|---:|
| bluertopo-pkgdown-real-examples/downloads/new-york-harbor-upper-bay-2026-07-10/bluertopo-download-manifest.csv | Yes | 2441 |
| bluertopo-pkgdown-real-examples/downloads/new-york-harbor-upper-bay-2026-07-10/bluertopo-download-manifest.json | Yes | 6712 |
| downloads/new-york-harbor-upper-bay-2026-07-10/manifests/bluertopo-download-manifest-448c2027e370eac4.csv | Yes | 2441 |
| downloads/new-york-harbor-upper-bay-2026-07-10/manifests/bluertopo-download-manifest-448c2027e370eac4.json | Yes | 6712 |
| downloads/new-york-harbor-upper-bay-2026-07-10/manifests/bluertopo-download-manifest-70e8134f1abc930a.csv | Yes | 2441 |
| downloads/new-york-harbor-upper-bay-2026-07-10/manifests/bluertopo-download-manifest-70e8134f1abc930a.json | Yes | 6712 |

## Source domain summary

| domain | Asset | Freq |
|--------|-------|------|

## Download status counts

![Bar plot of downloaded and reused BlueTopo asset
statuses.](example-download-assets_files/figure-html/status-bars-1.png)

SHA-256 verified download status counts for the selected BlueTopo
assets.

The second call reports `reused_verified` for files that already exist
and still match NOAA SHA-256 checksums. RAT sidecars are downloaded and
verified with the GeoTIFF assets.
