
# bluertopo

<img src="man/figures/logo.png" align="right" height="139" alt="bluertopo logo" />

<!-- badges: start -->

[![R-CMD-check](https://github.com/el-cordero/bluer-topo/actions/workflows/R-CMD-check.yaml/badge.svg)](https://github.com/el-cordero/bluer-topo/actions/workflows/R-CMD-check.yaml)
[![CRAN
status](https://www.r-pkg.org/badges/version/bluertopo)](https://CRAN.R-project.org/package=bluertopo)
[![License:
MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/el-cordero/bluer-topo/blob/main/LICENSE.md)
<!-- badges: end -->

bluertopo downloads NOAA BlueTopo bathymetry for an area of interest,
checks every file against NOAA’s published checksum, and opens the
result as a terra raster. BlueTopo is NOAA’s compilation of the best
available bathymetry for US waters.

BlueTopo is not for navigation. bluertopo does not convert vertical
datums and is not affiliated with or endorsed by NOAA. See NOAA’s
[BlueTopo page](https://nauticalcharts.noaa.gov/data/bluetopo.html) and
[specifications](https://nauticalcharts.noaa.gov/data/bluetopo_specs.html).

## Installation

``` r
install.packages("bluertopo")

# Development version
# install.packages("pak")
pak::pak("el-cordero/bluer-topo")
```

## Example

``` r
library(bluertopo)

aoi <- terra::vect("my_area.gpkg")  # any polygon with a CRS
bathy <- bluertopo(aoi)
terra::plot(bathy)
```

`bluertopo()` finds the tiles that cover the area, downloads the source
GeoTIFFs to a cache, verifies them, and returns elevation cropped to the
area. Add `layers = "all"` for vertical uncertainty and the contributing
survey, or `details = TRUE` for the tile list, download records, and
catalog provenance.

## Areas of interest

The area must be a polygon with a known coordinate reference system
(CRS).

| Input                              | Example                                | CRS                            |
|:-----------------------------------|:---------------------------------------|:-------------------------------|
| `terra::SpatVector` or `sf` object | `terra::vect("my_area.gpkg")`          | The object’s CRS               |
| Vector file path                   | `"my_area.gpkg"`                       | The file’s CRS                 |
| `terra::SpatRaster`                | `terra::rast("template.tif")`          | The raster’s extent and CRS    |
| Numeric bounding box               | `c(xmin, ymin, xmax, ymax)`            | Longitude/latitude (EPSG:4326) |
| `terra::SpatExtent`                | `terra::ext(-74.1, -73.9, 40.6, 40.8)` | Longitude/latitude (EPSG:4326) |
| WKT or GeoJSON text                | Polygon text                           | Longitude/latitude (EPSG:4326) |

## Functions

| Function                        | Returns                                                                                           |
|:--------------------------------|:--------------------------------------------------------------------------------------------------|
| `bluertopo(aoi)`                | Elevation as a `terra::SpatRaster`, or a `SpatRasterCollection` when tiles sit on different grids |
| `bluertopo_tiles(aoi)`          | The tiles that cover the area, with their resolution, date, and source links                      |
| `bluertopo_download(aoi, path)` | The original files saved to `path`, with a record of each download                                |
| `bluertopo_tile_polygons()`     | Every current BlueTopo tile footprint                                                             |
| `bluertopo_resolution()`        | A rule for choosing between native resolutions                                                    |

## Choosing a resolution

Where tiles of different native resolution overlap, `resolution` chooses
which to use. It selects source tiles and never resamples.

``` r
bluertopo(aoi, resolution = "finest", coverage = "fill")  # finest, filling gaps with coarser tiles
bluertopo(aoi, resolution = 8)                            # only 8 m tiles
bluertopo(aoi, resolution = bluertopo_resolution("nearest", value = 10))
```

To get one grid in a chosen CRS and cell size, ask for it explicitly.
This resamples the data:

``` r
bluertopo(aoi, output_crs = "EPSG:26918", output_resolution = 10, combine = "single")
```

## Downloads and the cache

`bluertopo()` keeps downloaded files in a cache that lasts for the R
session. Set a folder to keep them between sessions:

``` r
options(bluertopo.cache_dir = "~/bluertopo-cache")
```

To keep the original files somewhere specific, use
`bluertopo_download()`, which also writes a CSV and JSON record of each
file and its checksum:

``` r
files <- bluertopo_download(aoi, path = "bluetopo-files")
```

## Learn more

The [website](https://el-cordero.github.io/bluer-topo/) has guides and
worked examples for New York Harbor and Key West.
[blueterra](https://el-cordero.github.io/blueterra/) computes terrain
metrics such as slope, rugosity, and bathymetric position from the
rasters bluertopo returns.
