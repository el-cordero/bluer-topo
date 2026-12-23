# Open elevation with terra

This page was built from BlueTopo tiles downloaded and verified when the
site was built.

[`bluertopo()`](https://el-cordero.github.io/bluer-topo/reference/bluertopo.md)
downloads, verifies, and opens the tiles in one call and returns a terra
raster at the tiles’ native resolution. With `details = TRUE` it also
returns the selected tiles, download records, query, provenance, and
coverage. It does not resample unless you ask for an output grid.

## Example area

## Extract elevation

``` r

result <- bluertopo(
  real_aoi,
  layers = "elevation",
  resolution = "native",
  coverage = "fill",
  details = TRUE,
  progress = FALSE,
  quiet = TRUE
)
```

## Object summary

| element            | Value      |
|:-------------------|:-----------|
| object type        | SpatRaster |
| result\$data class | SpatRaster |
| number of layers   | 1          |
| layer names        | elevation  |
| CRS summary        | EPSG:26918 |
| resolution         | 4 x 4      |
| source count       | 1          |

## File-backed sources

| Source file |
|:------------|
| NA          |

## Coverage

| Published coverage (%) | Selected coverage (%) | AOI intersected (%) | Target coverage (%) | Target met | Coverage type |
|---:|---:|---:|---:|:---|:---|
| 100 | 100 | 100 | 100 | Yes | geometric tile-index coverage |

## Provenance

| Field                 | Value                                     |
|:----------------------|:------------------------------------------|
| Catalog               | BlueTopo_Tile_Scheme_20261223_163815.gpkg |
| Catalog last modified | 2026-12-23T21:55:33.000Z                  |
| Package version       | 0.0.3                                     |
| Planned download (MB) | 9.636                                     |

## Elevation preview

![BlueTopo bathymetry for New York Harbor with hillshade, contours, and
the example-area
boundary.](example-extract-elevation_files/figure-html/elevation-figure-1.png)

BlueTopo bathymetry for New York Harbor, displayed with hillshade,
contours, and the example-area boundary.

When native source grids differ, the result can be a
`SpatRasterCollection`. Each member can still be file-backed by verified
original assets.
