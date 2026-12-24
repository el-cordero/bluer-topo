---
title: 'bluertopo: An R package for retrieving NOAA BlueTopo bathymetry'
tags:
  - R
  - bathymetry
  - geospatial data
  - oceanography
  - hydrography
authors:
  - name: Elvin Cordero
    orcid: 0009-0003-8025-283X
    corresponding: true
    affiliation: "1, 2"
  - name: Clark E. Sherman
    orcid: 0000-0003-0758-7900
    affiliation: 2
  - name: Richard Appeldoorn
    orcid: 0000-0003-2179-7496
    affiliation: 2
affiliations:
  - name: Exponent, Inc., Pasadena, CA, USA
    index: 1
  - name: Department of Marine Sciences, University of Puerto Rico–Mayagüez, Mayagüez, PR, USA
    index: 2
date: 24 December 2026
bibliography: paper.bib
---

# Summary

BlueTopo is a compilation of bathymetric data for United States waters maintained by the National Bathymetric Source program of the National Oceanic and Atmospheric Administration (NOAA) Office of Coast Survey [@rice2023; @noaa_bluetopo]. It is distributed as GeoTIFF tiles that contain elevation, vertical uncertainty, and an identifier for the source of each depth, accompanied by a raster attribute table that describes those sources [@noaa_specs]. `bluertopo` is an R package that identifies the tiles covering an area of interest, downloads them from NOAA's public cloud storage, verifies the files, and returns the requested layers as `terra` rasters [@terra]. A record of the files and settings can be returned with the data so that the bathymetry used in an analysis can be reported.

# Statement of need

Bathymetry is a basic input to navigation, habitat mapping, hydrodynamic modeling, and the management of marine resources, although most of the global seafloor has not been mapped by direct measurement [@mayer2018; @wolfl2019]. Coastal and regional studies often require grids with cell sizes of meters to tens of meters, together with information on the source and uncertainty of the depths [@eakins2014; @amante2023]. BlueTopo provides this information for much of the United States at cell sizes of 2 to 16\ m, with finer cells near the coast and coarser cells offshore (\autoref{fig:scheme}).

The product comprised 11,708 tiles on 23 December 2026. Preparing BlueTopo data for analysis involves locating the relevant tiles in NOAA's tile scheme, downloading the GeoTIFF and attribute files, confirming that they are complete, and combining tiles that may differ in cell size or Universal Transverse Mercator (UTM) zone. `bluertopo` carries out these steps in R and is intended for researchers, students, and practitioners in marine geology, ecology, and coastal engineering who use BlueTopo in scripted analyses.

![BlueTopo tiles published in NOAA's tile scheme on 23 December 2026, colored by native cell size.\label{fig:scheme}](figures/tile-scheme.png){ width=92% }

# State of the field

NOAA maintains the Python package `noaabathymetry`, which downloads BlueTopo and other National Bathymetric Source products, tracks updates to a local collection, and builds mosaics for each UTM zone [@noaabathymetry]. In R, `marmap` provides access to global relief data and functions for plotting and analyzing bathymetry [@pante2013], and `elevatr` retrieves elevation data from several web services [@elevatr]. Global compilations such as the General Bathymetric Chart of the Oceans offer complete coverage at coarser resolution [@weatherall2015], and NOAA's Continuously Updated Digital Elevation Models combine topography and bathymetry to support coastal inundation modeling [@amante2023].

`bluertopo` adds direct access to BlueTopo within R and complements these resources. It was developed as a separate package because the BlueTopo tile scheme, its range of native cell sizes, and its uncertainty and source layers require specific handling that is outside the scope of general elevation packages. Returning `terra` objects allows the data to be used directly with other R packages for spatial analysis, including `blueterra`, which derives terrain attributes from bathymetry [@blueterra].

# Software design

The package separates tile selection, file download, and raster preparation so that each step can be used independently (\autoref{tab:functions}). `bluertopo_tiles()` compares an area of interest with the tile scheme and reports the cell size, delivery date, and coverage of each tile, which allows a request to be reviewed before files are transferred. `bluertopo()` completes the full sequence and returns rasters, whereas `bluertopo_download()` saves the source files for use in other software. The area can be supplied as a bounding box, a polygon, or a raster.

| Function | Purpose |
|:----------------------------|:-------------------------------------------------------------|
| `bluertopo()` | Select, download, verify, and return BlueTopo layers for an area |
| `bluertopo_tiles()` | List the tiles that cover an area, with cell size, date, and coverage |
| `bluertopo_tile_polygons()` | Return the footprints of all tiles in the tile scheme |
| `bluertopo_download()` | Save the GeoTIFF and attribute files for an area |
| `bluertopo_resolution()` | Define a rule for choosing among native cell sizes |
| `bluertopo_cache_dir()`, `bluertopo_cache_clear()` | Locate and clear the local cache |

Table: Functions in `bluertopo`. \label{tab:functions}

Tiles are returned on their native grids by default. When the selected tiles have different cell sizes or UTM zones, the result is a collection with one raster for each grid. A single raster can be requested by specifying an output coordinate reference system and cell size, in which case the data are resampled and the operation is recorded. Uncertainty is resampled with the maximum of the contributing cells so that high values are retained.

Each downloaded file is compared with the SHA-256 checksum listed in the tile scheme and stored in a cache directory, which is temporary unless the user specifies a permanent location. Files can also be read remotely through the Geospatial Data Abstraction Library (GDAL) without downloading complete tiles, although checksums cannot be verified in that mode. Automated tests use small synthetic tiles and a synthetic tile scheme, and they are run on Linux, macOS, and Windows whenever the source code changes.

# Example application

The following code retrieves the three BlueTopo layers for part of New York Harbor:

```r
library(bluertopo)
harbor <- c(xmin = -74.045, ymin = 40.675, xmax = -73.995, ymax = 40.715)
result <- bluertopo(harbor, layers = "all", details = TRUE)
terra::plot(result$data)
```

The request returns elevation, uncertainty, and contributor layers from two 4\ m tiles (\autoref{fig:layers}b–d). In this area the navigation channels are assigned to surveys conducted by the U.S. Army Corps of Engineers between March and May 2026. Cells along the shoreline are assigned to contributor 0, which the attribute table identifies as "NBS Generalization". Every cell with an uncertainty above 5\ m, representing 10.3% of the mapped area, belongs to this source, which has a median uncertainty of 6.1\ m compared with 1.3\ m for the remaining sources. Viewing the three layers together therefore helps users judge which depths are suitable for a given analysis.

![Tile selection and BlueTopo layers. (a) Tiles that intersect a request (red box) north of Key West, Florida. (b) Elevation, (c) vertical uncertainty, and (d) contributor for part of New York Harbor, labeled by source identifier and by the institution in the raster attribute table (USACE, U.S. Army Corps of Engineers; NBS, National Bathymetric Source). Gray background marks cells without data. Coordinates in (b) to (d) are NAD83 / UTM zone 18N.\label{fig:layers}](figures/tiles-and-layers.png){ width=96% }

A second request north of Key West, Florida, spans tiles with cell sizes of 4 and 8\ m (\autoref{fig:layers}a). \autoref{tab:rules} shows how the choice of cell size affects the tiles selected and the area covered. The finest tiles cover one third of the area, and the remainder can be supplied by the coarser tile with `coverage = "fill"`. The files behind both requests are listed in the returned record with their dates, checksums, and verification status (\autoref{tab:record}).

|`resolution`|Tiles|Cell sizes (m)|Area covered (%)|Result|
|:--|--:|:-:|--:|:--|
|`"native"` (default)|3|4, 8|100.0|Two rasters|
|`"finest"`|2|4|33.3|One raster|
|`"finest"`, filled|3|4, 8|100.0|Two rasters|
|`"coarsest"`|1|8|66.7|One raster|

Table: Results of four requests for the same 10 km² area north of Key West. The filled request uses `coverage = "fill"`. \label{tab:rules}

|Tile|File date|Cell size (m)|Size (MB)|SHA-256|Verified|
|:--|:--|--:|--:|:--|:--|
|BH4SH55P|2024-12-12|4|3.1|`a49d92de8419`|Yes|
|BH4SJ55P|2024-10-04|4|1.4|`ef8f39829788`|Yes|
|BF2H62K7|2024-12-12|8|1.0|`8dcbdc1325c5`|Yes|
|BH4XC5FK|2026-06-24|4|5.7|`878be33a85f5`|Yes|
|BH4XD5FK|2026-06-24|4|4.3|`35174b851869`|Yes|

Table: Selected fields from the download records for the Key West request (first three tiles) and the New York Harbor request (last two tiles). Checksums are shortened to 12 characters. \label{tab:record}

# Research impact statement

`bluertopo` was developed as part of a study of geomorphic controls on mesophotic reefs off southwest Puerto Rico that has been accepted for publication in *Continental Shelf Research* [@cordero_csr]. The study used BlueTopo as the source of its bathymetric model and used the contributor layer to identify the surveys behind the cells it analyzed. The package also supplies the bathymetry used in the example application of `blueterra` [@blueterra]. Three versions have been released on CRAN since August 2026, with 1,752 downloads from the RStudio mirror through 22 December 2026, a total that includes automated installations [@cranlogs]. The documentation website contains worked examples and an interactive map of published tiles that generates the corresponding R code for a selected area.

# Limitations

`bluertopo` provides access to a single product and depends on the structure and availability of NOAA's tile scheme and storage service. Complete tiles are downloaded by default, and the largest exceed 400\ MB, so requests for large areas can require substantial time and storage. Reported coverage is calculated from tile footprints and does not indicate how many cells within a tile contain data. The package does not transform vertical datums, and vertical references must be reconciled before BlueTopo is combined with other elevation data. Contributor identifiers are returned as numbers, and the attribute table is saved with the source files but is not joined to the raster. BlueTopo includes interpolated depths and is not intended for navigation [@noaa_specs], and these conditions apply equally to data retrieved with this package.

# AI usage disclosure

Claude Opus 5.6 (Anthropic) was used for code review, code and documentation updates, figure preparation, and drafting and editing of the manuscript. The authors reviewed, edited, and validated the AI-assisted material.

# Acknowledgements

E.C. developed the software and led the analysis and manuscript. C.E.S. and R.A. contributed to the conceptual development of the work and advised on its direction. We thank the Department of Marine Sciences at the University of Puerto Rico–Mayagüez for logistical and academic support and SeaMount Geospatial Labs for computing resources and technical assistance. BlueTopo data were provided by the NOAA Office of Coast Survey. The package is not affiliated with or endorsed by NOAA.

# References
