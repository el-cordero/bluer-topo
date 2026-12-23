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
# File sizes in MB, from the bucket listing. The picker adds them up to say how
# big a download is; without them it only says that larger areas take longer.
bucket_sizes <- function() {
  base <- "https://noaa-ocs-nationalbathymetry-pds.s3.amazonaws.com/?list-type=2&prefix=BlueTopo/B"
  sizes <- numeric()
  token <- NULL
  repeat {
    url <- if (is.null(token)) base else {
      paste0(base, "&continuation-token=", utils::URLencode(token, reserved = TRUE))
    }
    page <- paste(readLines(url, warn = FALSE), collapse = "")
    files <- regmatches(page, gregexpr("<Contents>.*?</Contents>", page, perl = TRUE))[[1]]
    size <- as.numeric(sub(".*<Size>([0-9]+)</Size>.*", "\\1", files))
    names(size) <- basename(sub(".*<Key>([^<]+)</Key>.*", "\\1", files))
    sizes <- c(sizes, size)
    if (!grepl("<NextContinuationToken>", page, fixed = TRUE)) break
    token <- sub(".*<NextContinuationToken>([^<]+)</NextContinuationToken>.*", "\\1", page)
  }
  sizes
}
files <- basename(as.character(pick("geotiff_link", "geotiff_url")[published]))
mb <- tryCatch(unname(bucket_sizes()[files]) / 1e6, error = function(e) {
  message("Tile sizes left out: ", conditionMessage(e))
  NULL
})

index <- list(
  step = step,
  updated = substr(max(delivered[published], na.rm = TRUE), 1, 10),
  id = ids, res = resolution, shape = shape
)
if (!is.null(mb)) index$mb <- round(mb, 1)
jsonlite::write_json(index, file.path("pkgdown", "assets", "chart", "tiles.json"), auto_unbox = TRUE, na = "null")
cat(length(ids), "published tiles, newest", index$updated, "\n")
cat(sum(!is.na(mb)), "tile sizes,", round(sum(mb, na.rm = TRUE) / 1000), "GB in all\n")
