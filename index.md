# BlueTopo bathymetry, straight into R

![](chart/poster.jpg)

Give bluertopo an area of US water. It finds NOAA’s BlueTopo tiles,
downloads them, checks every file against its checksum and hands you a
terra raster.

`install.packages("bluertopo")`Copy

[Get
started](https://el-cordero.github.io/bluer-topo/articles/get-bluetopo.md)
[All
functions](https://el-cordero.github.io/bluer-topo/reference/index.md)

Drain the harbor

**0.0 m** All under water

Elevation

Uncertainty

Survey year

## Got bathymetry?

Every rectangle is a BlueTopo tile with data, coloured by resolution.
Tap “Draw a box”, then dragDrag on the map to outline the area you want,
and copy the call that downloads it.

New York Harbor

Key West

La Parguera

Hampton Roads

Louisiana shelf

Whole coast

```
```

Copy code

Draw a box

Move the map

\+

−

- 2 m
- 4 m
- 8 m
- 16 m

Tile scheme of

## Four functions do the work

[`bluertopo(aoi)`](https://el-cordero.github.io/bluer-topo/reference/bluertopo.md)
:   Elevation as a terra raster, cropped to your area. Add
    `layers = "all"` for uncertainty and survey source.

[`bluertopo_tiles(aoi)`](https://el-cordero.github.io/bluer-topo/reference/bluertopo_tiles.md)
:   The tiles that cover your area, with resolution, date and links,
    before you download anything.

[`bluertopo_download(aoi, path)`](https://el-cordero.github.io/bluer-topo/reference/bluertopo_download.md)
:   NOAA’s original files in a folder you choose, with a checksum record
    for each one.

[`bluertopo_tile_polygons()`](https://el-cordero.github.io/bluer-topo/reference/bluertopo_tile_polygons.md)
:   Every BlueTopo tile footprint in the country. It drew the map above.

## Read further

### Guides

- [Get started with
  bluertopo](https://el-cordero.github.io/bluer-topo/articles/get-bluetopo.md)
- [Choosing a
  resolution](https://el-cordero.github.io/bluer-topo/articles/resolution-policies.md)
- [Downloads, cache, and
  reproducibility](https://el-cordero.github.io/bluer-topo/articles/downloads-cache-reproducibility.md)
- [Tiles in more than one UTM
  zone](https://el-cordero.github.io/bluer-topo/articles/mixed-utm-collections.md)
- [Elevation, uncertainty, and contributor
  layers](https://el-cordero.github.io/bluer-topo/articles/layers-rat-metadata.md)

### Worked examples

- [Find tiles for an
  area](https://el-cordero.github.io/bluer-topo/articles/example-discover-tiles.md)
- [Download and verify source
  files](https://el-cordero.github.io/bluer-topo/articles/example-download-assets.md)
- [Open elevation with
  terra](https://el-cordero.github.io/bluer-topo/articles/example-extract-elevation.md)
- [Compare resolution
  policies](https://el-cordero.github.io/bluer-topo/articles/example-resolution-policies.md)
- [Combine tiles on different
  grids](https://el-cordero.github.io/bluer-topo/articles/example-mixed-grids.md)
- [Read contributor
  metadata](https://el-cordero.github.io/bluer-topo/articles/example-layers-rat.md)

### After the download

[blueterra](https://el-cordero.github.io/blueterra/) measures slope,
rugosity and bathymetric position from the raster bluertopo returns.

To cite the package, run `citation("bluertopo")`. The development
version is `pak::pak("el-cordero/bluer-topo")`, and problems go to
[GitHub](https://github.com/el-cordero/bluer-topo/issues).

**Not for navigation.** BlueTopo is not a nautical chart, and bluertopo
does not convert vertical datums. The package is independent of NOAA and
not endorsed by it. See NOAA’s [BlueTopo
page](https://nauticalcharts.noaa.gov/data/bluetopo.html) and
[specifications](https://nauticalcharts.noaa.gov/data/bluetopo_specs.html).
