#!/usr/bin/env Rscript

# Writes the coastline behind the website's area picker
# (pkgdown/assets/chart/land.json) from Natural Earth 1:10m land, public domain,
# as packaged by the npm module `world-atlas`.
# Run from the package root: Rscript data-raw/site-coastline.R land-10m.json

library(sf)

land <- st_read(commandArgs(trailingOnly = TRUE)[[1]], layer = "land", quiet = TRUE)
sf_use_s2(FALSE)
st_crs(land) <- 4326
land <- st_make_valid(land)
window <- st_as_sfc(st_bbox(c(xmin = -142, ymin = 12, xmax = -58, ymax = 62), crs = 4326))
land <- suppressWarnings(st_cast(st_collection_extract(st_intersection(land, window), "POLYGON"), "POLYGON"))

# Store vertices as differences on a 0.002 degree grid.
step <- 0.002
rings <- list()
for (polygon in st_geometry(land)) {
  for (ring in polygon) {
    xy <- round(ring[, 1:2] / step)
    keep <- c(TRUE, rowSums(abs(diff(xy))) > 0)
    xy <- xy[keep, , drop = FALSE]
    if (nrow(xy) < 4) next
    rings[[length(rings) + 1L]] <- as.vector(t(rbind(xy[1, ], diff(xy))))
  }
}
out <- file.path("pkgdown", "assets", "chart", "land.json")
jsonlite::write_json(list(step = step, rings = rings), out)
cat(length(rings), "rings,", sum(lengths(rings)) / 2, "points,", file.size(out), "bytes\n")
