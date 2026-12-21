# bluertopo

bluertopo downloads NOAA BlueTopo bathymetry for an area of interest,
checks every file against NOAA’s published checksum, and opens the
result as a terra raster.

![Hillshaded BlueTopo bathymetry of Upper New York Bay with depth
contours and the example-area
boundary.](reference/figures/home-bathy-map-1.png)

BlueTopo elevation for Upper New York Bay around Governors Island: 2
tiles at 4 m native resolution, downloaded and checked against NOAA’s
checksums with bluertopo().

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

[`bluertopo()`](https://el-cordero.github.io/bluer-topo/reference/bluertopo.md)
finds the tiles that cover the area, downloads the source GeoTIFFs to a
cache, verifies them, and returns elevation cropped to the area. Ask for
`layers = "all"` to add vertical uncertainty and the contributing survey
for each cell, or `details = TRUE` to also get the tile list, download
records, and catalog provenance.

| Function | Returns |
|:---|:---|
| `bluertopo(aoi)` | Elevation as a [`terra::SpatRaster`](https://rspatial.github.io/terra/reference/SpatRaster-class.html), or a `SpatRasterCollection` when tiles sit on different grids |
| `bluertopo_tiles(aoi)` | The tiles that cover the area, with their resolution, date, and source links |
| `bluertopo_download(aoi, path)` | The original files saved to `path`, with a record of each download |
| [`bluertopo_tile_polygons()`](https://el-cordero.github.io/bluer-topo/reference/bluertopo_tile_polygons.md) | Every current BlueTopo tile footprint |

**Not for navigation.** BlueTopo compiles the best available bathymetry
from hydrographic surveys, lidar, and other sources; it is not a
nautical chart. bluertopo does not convert vertical datums and is not
affiliated with or endorsed by NOAA. See NOAA’s [BlueTopo
page](https://nauticalcharts.noaa.gov/data/bluetopo.html) and
[specifications](https://nauticalcharts.noaa.gov/data/bluetopo_specs.html).

## Learn more

Start with [Get
started](https://el-cordero.github.io/bluer-topo/articles/get-bluetopo.md).
The guides cover [choosing a
resolution](https://el-cordero.github.io/bluer-topo/articles/resolution-policies.md),
[downloads and the
cache](https://el-cordero.github.io/bluer-topo/articles/downloads-cache-reproducibility.md),
[tiles in more than one UTM
zone](https://el-cordero.github.io/bluer-topo/articles/mixed-utm-collections.md),
and [the three raster
layers](https://el-cordero.github.io/bluer-topo/articles/layers-rat-metadata.md).
The [worked
examples](https://el-cordero.github.io/bluer-topo/articles/examples.md)
run each function on New York Harbor and Key West.

[blueterra](https://el-cordero.github.io/blueterra/) computes terrain
metrics such as slope, rugosity, and bathymetric position from the
rasters bluertopo returns.
