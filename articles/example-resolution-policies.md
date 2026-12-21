# Compare resolution policies

This page was built from BlueTopo tiles downloaded and verified when the
site was built.

Resolution policies decide which source tiles to use where an area has
more than one native resolution. New York Harbor currently has only 4 m
tiles, so the policies below select the same tiles; the tables show how
each rule is applied.

Smaller values are finer resolution. `resolution` picks source tiles and
never resamples, `coverage = "fill"` can add coarser tiles to fill gaps,
and `output_resolution` is what changes the output grid.

## Example area

## Policies

``` r

policies <- list(
  native = list(resolution = "native", coverage = "warn"),
  finest = list(resolution = "finest", coverage = "ignore"),
  `finest + coverage fill` = list(resolution = "finest", coverage = "fill"),
  coarsest = list(resolution = "coarsest", coverage = "ignore"),
  `exact available native resolution` = list(resolution = exact_available, coverage = "ignore"),
  `nearest 6 m` = list(resolution = bluertopo_resolution("nearest", value = 6), coverage = "ignore")
)

policy_tiles <- lapply(policies, function(policy) {
  bluertopo_tiles(
    real_aoi,
    resolution = policy$resolution,
    coverage = policy$coverage,
    quiet = TRUE
  )
})

policy_summary <- do.call(rbind, lapply(names(policy_tiles), function(name) {
  tiles <- policy_tiles[[name]]
  df <- as.data.frame(tiles)
  coverage <- attr(tiles, "coverage")
  data.frame(
    policy = name,
    selected_tile_count = nrow(df),
    selected_resolutions = paste(sort(unique(df$resolution_m)), collapse = ", "),
    selected_coverage_fraction = coverage$selected_coverage_fraction,
    selected_aoi_fraction = coverage$selected_aoi_fraction,
    target_met = coverage$target_met,
    stringsAsFactors = FALSE
  )
}))
```

| policy | selected_tile_count | selected_resolutions | Selected coverage (%) | AOI intersected (%) | Target met |
|:---|---:|:---|---:|---:|:---|
| Native | 2 | 4 | 1 | 1 | Yes |
| finest | 2 | 4 | 1 | 1 | Yes |
| finest + coverage fill | 2 | 4 | 1 | 1 | Yes |
| coarsest | 2 | 4 | 1 | 1 | Yes |
| exact available native resolution | 2 | 4 | 1 | 1 | Yes |
| nearest 6 m | 2 | 4 | 1 | 1 | Yes |

## Tile selection maps

![Six maps showing BlueTopo tile selections for native, finest, coverage
fill, coarsest, exact, and nearest
policies.](example-resolution-policies_files/figure-html/policy-maps-1.png)

BlueTopo tile coverage selected under different native source-resolution
policies.

## Coverage by policy

![Bar plot comparing selected coverage fractions by native
source-resolution
policy.](example-resolution-policies_files/figure-html/policy-coverage-bars-1.png)

Coverage fractions selected under different native source-resolution
policies.

Use an explicit output grid only when resampling is intended.

## Elevation context

![BlueTopo bathymetry for New York Harbor with hillshade, contours, and
the example-area
boundary.](example-resolution-policies_files/figure-html/policy-bathy-map-1.png)

BlueTopo bathymetry for New York Harbor, displayed with hillshade,
contours, and the example-area boundary.
