# bluertopo

<!-- badges: start -->
[![R-CMD-check](https://github.com/el-cordero/bluer-topo/actions/workflows/R-CMD-check.yaml/badge.svg)](https://github.com/el-cordero/bluer-topo/actions/workflows/R-CMD-check.yaml)
[![CRAN status](https://www.r-pkg.org/badges/version/bluertopo)](https://CRAN.R-project.org/package=bluertopo)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/el-cordero/bluer-topo/blob/main/LICENSE.md)
<!-- badges: end -->

<p class="bt-lead">bluertopo downloads NOAA BlueTopo bathymetry for an area
of interest, checks every file against NOAA's published checksum, and opens
the result as a terra raster.</p>

<div class="bt-hero">

<div class="figure">

<img src="man/figures/home-bathy-map-1.png" alt="Hillshaded BlueTopo bathymetry of Upper New York Bay with depth contours and the example-area boundary."  />
<p class="caption">

BlueTopo elevation for Upper New York Bay around Governors Island: 2
tiles at 4 m native resolution, downloaded and checked against NOAA’s
checksums with bluertopo().
</p>

</div>

</div>

``` r
install.packages("bluertopo")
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
area. Ask for `layers = "all"` to add vertical uncertainty and the
contributing survey for each cell, or `details = TRUE` to also get the tile
list, download records, and catalog provenance.

| Function | Returns |
|:---|:---|
| `bluertopo(aoi)` | Elevation as a `terra::SpatRaster`, or a `SpatRasterCollection` when tiles sit on different grids |
| `bluertopo_tiles(aoi)` | The tiles that cover the area, with their resolution, date, and source links |
| `bluertopo_download(aoi, path)` | The original files saved to `path`, with a record of each download |
| `bluertopo_tile_polygons()` | Every current BlueTopo tile footprint |

<div class="bt-caution">

**Not for navigation.** BlueTopo compiles the best available bathymetry from
hydrographic surveys, lidar, and other sources; it is not a nautical chart. bluertopo does not convert vertical
datums and is not affiliated with or endorsed by NOAA. See NOAA's
[BlueTopo page](https://nauticalcharts.noaa.gov/data/bluetopo.html) and
[specifications](https://nauticalcharts.noaa.gov/data/bluetopo_specs.html).

</div>

## Learn more

Start with [Get started](articles/get-bluetopo.html). The guides cover
[choosing a resolution](articles/resolution-policies.html),
[downloads and the cache](articles/downloads-cache-reproducibility.html),
[tiles in more than one UTM zone](articles/mixed-utm-collections.html), and
[the three raster layers](articles/layers-rat-metadata.html). The
[worked examples](articles/examples.html) run each function on New York
Harbor and Key West.

[blueterra](https://el-cordero.github.io/blueterra/) computes terrain metrics
such as slope, rugosity, and bathymetric position from the rasters bluertopo
returns.
