# Worked examples

This page was built from BlueTopo tiles downloaded and verified when the
site was built.

These pages run bluertopo on real BlueTopo tiles for Upper New York Bay,
and for Key West where tiles on different grids are needed. Each page
focuses on one task.

## What the examples show

| Example | Main function | Shows | Output type |
|:---|:---|:---|:---|
| Find tiles for an area | bluertopo_tiles() | AOI intersection, selected footprints, coverage diagnostics | Tables and footprint figure |
| Download and verify source files | bluertopo_download() | Verified NOAA GeoTIFF and RAT sidecar assets | Manifest tables and status figure |
| Open elevation with terra | bluertopo() | File-backed terra object and provenance | terra summary tables and raster figure |
| Compare resolution policies | bluertopo_tiles() | Native source-resolution selection effects | Policy comparison tables and maps |
| Combine tiles on different grids | bluertopo() | SpatRasterCollection versus explicit output grid | Grid summary tables and raster figure |
| Read contributor metadata | bluertopo() | Elevation, uncertainty, contributor IDs, and RAT metadata | Layer/RAT tables and raster figures |

## Example area

## Locator map

![BlueTopo tile footprints colored by native source resolution with the
New York Harbor example area
boundary.](examples_files/figure-html/tile-footprints-1.png)

BlueTopo tile coverage for the New York Harbor example area.

| Tile ID | Resolution (m) | UTM zone | Delivery date | Intersection area (m²) | Tile intersected (%) | Selection rank | Selection | Coverage fallback | GeoTIFF URL | RAT URL |
|:---|---:|:---|:---|---:|---:|---:|:---|:---|:---|:---|
| BH4XD5FK | 4 | 18 | 2026-12-02 16:36:11 | 11263177 | 21.331 | 1 | Native | No | noaa-ocs-nationalbathymetry-pds.s3.amazonaws.com/BlueTopo/BH4XD5FK/BlueTopo_BH4XD5FK_20261130.tiff | noaa-ocs-nationalbathymetry-pds.s3.amazonaws.com/BlueTopo/BH4XD5FK/BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |
| BH4XC5FK | 4 | 18 | 2026-11-27 16:48:38 | 7508785 | 14.221 | 2 | Native | No | noaa-ocs-nationalbathymetry-pds.s3.amazonaws.com/BlueTopo/BH4XC5FK/BlueTopo_BH4XC5FK_20261116.tiff | noaa-ocs-nationalbathymetry-pds.s3.amazonaws.com/BlueTopo/BH4XC5FK/BlueTopo_BH4XC5FK_20261116.tiff.aux.xml |

## Download plan

| Tile ID  | Asset   | Source file                             | Planned size (MB) |
|:---------|:--------|:----------------------------------------|------------------:|
| BH4XD5FK | GeoTIFF | BlueTopo_BH4XD5FK_20261130.tiff         |             4.081 |
| BH4XC5FK | GeoTIFF | BlueTopo_BH4XC5FK_20261116.tiff         |             5.394 |
| BH4XD5FK | RAT     | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |             0.068 |
| BH4XC5FK | RAT     | BlueTopo_BH4XC5FK_20261116.tiff.aux.xml |             0.104 |

## Terra preview

![BlueTopo bathymetry for New York Harbor with hillshade, contours, and
the example-area
boundary.](examples_files/figure-html/terra-preview-1.png)

BlueTopo bathymetry for New York Harbor, displayed with hillshade,
contours, and the example-area boundary.

`resolution` selects native source tiles. `output_resolution` is used
only when the user explicitly requests an output grid.
