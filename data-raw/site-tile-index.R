#!/usr/bin/env Rscript

# Writes the tile index behind the website's area picker
# (pkgdown/assets/chart/tiles.json). The pkgdown workflow runs this before each
# site build so the picker follows NOAA's current tile scheme.
# Run from the package root: Rscript data-raw/site-tile-index.R [tile scheme.gpkg]

library(terra)

args <- commandArgs(trailingOnly = TRUE)
tiles <- if (length(args)) vect(args[[1]]) else bluertopo::bluertopo_tile_polygons()
data <- as.data.frame(tiles)
names(data) <- tolower(names(data))
pick <- function(...) data[[intersect(c(...), names(data))[1]]]
resolution <- suppressWarnings(as.numeric(gsub("[^0-9.]", "", pick("resolution_m", "resolution"))))
delivered <- as.character(pick("delivered_date"))
published <- !is.na(resolution)
tiles <- tiles[published]
resolution <- resolution[published]
ids <- pick("tile_id", "tile")[published]

# BlueTopo tile corners sit on a 0.0375 degree grid; store them as integers.
step <- 0.0375
g <- as.data.frame(geom(tiles))
g$x <- round((g$x + 180) / step)
g$y <- round((g$y) / step)
shape <- unname(lapply(split(g, g$geom), function(p) {
  box <- c(min(p$x), min(p$y), max(p$x) - min(p$x), max(p$y) - min(p$y))
  if (length(unique(p$part)) == 1 && nrow(p) == 5) return(box)
  first <- p[p$part == p$part[1], ]
  as.vector(t(as.matrix(first[-nrow(first), c("x", "y")])))
}))
index <- list(
  step = step,
  updated = substr(max(delivered[published], na.rm = TRUE), 1, 10),
  id = ids, res = resolution, shape = shape
)
jsonlite::write_json(index, file.path("pkgdown", "assets", "chart", "tiles.json"), auto_unbox = TRUE)
cat(length(ids), "published tiles, newest", index$updated, "\n")
