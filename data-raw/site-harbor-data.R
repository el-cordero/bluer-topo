#!/usr/bin/env Rscript

# Builds the New York Harbor model on the website home page
# (pkgdown/assets/chart/harbor.*) from two BlueTopo tiles.
# Run from the package root: Rscript data-raw/site-harbor-data.R [tile folder]
# Without a folder, the tiles are downloaded with bluertopo_download().

library(terra)

tile_ids <- c("BH4XC5FK", "BH4XD5FK")
args <- commandArgs(trailingOnly = TRUE)
tile_dir <- if (length(args)) {
  args[[1]]
} else {
  dir <- file.path(tempdir(), "harbor")
  bluertopo::bluertopo_download(c(-74.06, 40.67, -73.99, 40.70), path = dir)
  dir
}
files <- list.files(tile_dir, "[.]tiff$", recursive = TRUE, full.names = TRUE)
files <- files[grepl(paste(tile_ids, collapse = "|"), files)]
stopifnot(length(files) == 2)

read_rat <- function(file) {
  doc <- xml2::read_xml(paste0(file, ".aux.xml"))
  fields <- xml2::xml_text(xml2::xml_find_all(doc, "//FieldDefn/Name"))
  rows <- lapply(xml2::xml_find_all(doc, "//Row"), function(row) {
    xml2::xml_text(xml2::xml_find_all(row, "F"))
  })
  setNames(as.data.frame(do.call(rbind, rows)), fields)
}

# Class 0: no data. Class 1: filled in by NOAA, no survey. Otherwise year - 1900.
survey_class <- function(file, contributor) {
  rat <- read_rat(file)
  year <- as.integer(substr(rat$survey_date_end, 1, 4))
  class <- ifelse(grepl("Generalization", rat$source_survey_id), 1L, year - 1900L)
  classify(contributor, cbind(as.numeric(rat$value), class))
}

layers <- lapply(files, function(file) {
  r <- rast(file)
  levels(r) <- NULL
  out <- c(r[[1]], r[[2]], survey_class(file, r[[3]]))
  names(out) <- c("elevation", "uncertainty", "survey")
  out
})
harbor <- merge(layers[[1]], layers[[2]])
harbor <- crop(harbor, ext(578400, 588400, 4500340, 4508700))
surveyed <- values(harbor[["survey"]], mat = FALSE)
surveyed <- surveyed[!is.na(surveyed)]

grid <- rast(ext(harbor), resolution = 10, crs = crs(harbor))
elevation <- resample(harbor[["elevation"]], grid, method = "average")
uncertainty <- resample(harbor[["uncertainty"]], grid, method = "max")
survey <- resample(harbor[["survey"]], grid, method = "near")
elevation[elevation > 0] <- 0

z_min <- -26
z <- values(elevation, mat = FALSE)
land <- is.na(z)
z16 <- ifelse(land, 65535L, round(65000 * (z - z_min) / -z_min))
# Row-wise differences compress far better than raw heights.
delta <- (z16 - c(0, z16[-length(z16)])) %% 65536
unc <- values(uncertainty, mat = FALSE)
unc8 <- ifelse(is.na(unc), 0L, pmin(255L, round(unc * 50)))
yr8 <- values(survey, mat = FALSE)
yr8 <- ifelse(is.na(yr8) | land, 0L, yr8)

out_dir <- file.path("pkgdown", "assets", "chart")
dir.create(out_dir, recursive = TRUE, showWarnings = FALSE)
con <- gzfile(file.path(out_dir, "harbor.bin.gz"), "wb", compression = 9)
writeBin(as.raw(delta %% 256), con)
writeBin(as.raw(delta %/% 256), con)
writeBin(as.raw(unc8), con)
writeBin(as.raw(yr8), con)
close(con)

years <- table(surveyed)
share <- function(keep) round(100 * sum(years[keep]) / sum(years), 1)
ids <- as.integer(names(years))
meta <- list(
  cols = ncol(grid), rows = nrow(grid), cell = 10,
  xmin = xmin(grid), ymax = ymax(grid), z_min = z_min,
  tiles = tile_ids,
  deepest = round(unname(unlist(global(harbor[["elevation"]], "min", na.rm = TRUE))), 1),
  years = setNames(as.list(as.integer(years)), names(years)),
  share_2026 = share(ids == 126), share_1934 = share(ids == 34), share_filled = share(ids == 1),
  oldest = min(ids[ids > 1]) + 1900L, newest = max(ids) + 1900L
)
jsonlite::write_json(meta, file.path(out_dir, "harbor.json"), auto_unbox = TRUE)
str(meta[names(meta) != "years"])
