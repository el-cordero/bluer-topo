# Read contributor metadata

This page was built from BlueTopo tiles downloaded and verified when the
site was built.

BlueTopo GeoTIFFs have three bands: elevation, vertical uncertainty, and
a contributor ID that names the source survey for each cell. This page
opens all three and reads the survey details from the raster attribute
table (RAT) files.

Contributor IDs are categories, not measurements, so they are never
averaged or interpolated. The RAT files are kept exactly as NOAA
publishes them.

## Example area

## All layers

``` r

all_layers <- bluertopo(
  real_aoi,
  layers = "all",
  coverage = "fill",
  details = TRUE,
  progress = FALSE,
  quiet = TRUE
)
```

| layer | source band | meaning | default resampling rule |
|:---|---:|:---|:---|
| elevation | 1 | source elevation values | bilinear only when an explicit output grid is requested |
| uncertainty | 2 | source vertical uncertainty values | maximum only when an explicit output grid is requested, so resampled uncertainty is not understated |
| contributor | 3 | categorical contributor/source IDs | nearest-neighbor only; never average contributor IDs |

## RAT sidecar manifest

| Tile ID | Source file | Local path | Verified | SHA-256 |
|:---|:---|:---|:---|:---|
| BH4XD5FK | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml | package-cache/tiles/BH4XD5FK/BlueTopo_BH4XD5FK_20261130.tiff.aux.xml | Yes | 2daf38ba1b10 |
| BH4XC5FK | BlueTopo_BH4XC5FK_20261116.tiff.aux.xml | package-cache/tiles/BH4XC5FK/BlueTopo_BH4XC5FK_20261116.tiff.aux.xml | Yes | e65fe8074c69 |

## Contributor lookup

| contributor_value | source_survey_id | source_institution | license_name | survey_date_start | survey_date_end | coverage | bathy_coverage | rat_source |
|:---|:---|:---|:---|:---|:---|:---|:---|:---|
| 0 | NBS Generalization | DOC/NOAA/NOS/OCS – Office of Coast Survey | cc0-1.0 | 1807-02-10 | 1807-02-10 | 0 | 0 | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |
| 104981 | H11395_Xof2.combined | DOC/NOAA/NOS/OCS – Office of Coast Survey | CC0-1.0 | 2005-03-17 | 2006-03-20 | 0 | 0 | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |
| 38388 | F00463 | DOC/NOAA/NOS/OCS – Office of Coast Survey | cc0-1.0 | 2000-01-01 | 2000-01-01 | 1 | 1 | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |
| 104995 | F00626_MB_2m_MLLW_2of3 | DOC/NOAA/NOS/OCS – Office of Coast Survey | CC0-1.0 | 2012-11-01 | 2012-11-03 | 1 | 1 | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |
| 104997 | H11395_VB_2m_MLLW_1of2 | DOC/NOAA/NOS/OCS – Office of Coast Survey | CC0-1.0 | 2005-03-17 | 2006-03-20 | 1 | 1 | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |
| 1540179 | HD_01_HUD_20211025_CS_5106_45 | DOD/USACE – US Army Corps of Engineers New York District | cc0-1.0 | 2021-10-25 | 2021-10-25 | 1 | 1 | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |
| 43869 | H05607 | DOC/NOAA/NOS/OCS – Office of Coast Survey | cc0-1.0 | 1934-01-01 | 1934-01-01 | 1 | 1 | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |
| 105014 | F00598_MB_50cm_MLLW_1of3 | DOC/NOAA/NOS/OCS – Office of Coast Survey | CC0-1.0 | 2011-03-09 | 2011-12-13 | 1 | 1 | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |
| 105018 | F00623_MB_1m_MLLW_1of3 | DOC/NOAA/NOS/OCS – Office of Coast Survey | CC0-1.0 | 2012-10-31 | 2012-11-06 | 1 | 1 | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |
| 9102 | BR_01_BRH_20200225_CS_4910_40 | DOD/USACE – US Army Corps of Engineers New York District | cc0-1.0 | 2020-02-25 | 2020-02-25 | 1 | 1 | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |
| 105032 | F00626_MB_4m_MLLW_3of3 | DOC/NOAA/NOS/OCS – Office of Coast Survey | CC0-1.0 | 2012-11-01 | 2012-11-03 | 1 | 1 | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |
| 41861 | H09815 | DOC/NOAA/NOS/OCS – Office of Coast Survey | cc0-1.0 | 1980-01-01 | 1980-01-01 | 1 | 1 | BlueTopo_BH4XD5FK_20261130.tiff.aux.xml |

## Elevation

![BlueTopo bathymetry for New York Harbor with hillshade, contours, and
the example-area
boundary.](example-layers-rat_files/figure-html/elevation-plot-1.png)

BlueTopo bathymetry for New York Harbor, displayed with hillshade,
contours, and the example-area boundary.

## Uncertainty

![BlueTopo uncertainty raster for the selected New York Harbor
tiles.](example-layers-rat_files/figure-html/uncertainty-plot-1.png)

BlueTopo uncertainty for the selected New York Harbor tiles.

## Contributor IDs

![BlueTopo contributor identifier raster shown with categorical
colors.](example-layers-rat_files/figure-html/contributor-plot-1.png)

Contributor identifiers for the selected New York Harbor tiles.

Contributor values are identifiers that point into RAT metadata. They
are not continuous terrain values.
