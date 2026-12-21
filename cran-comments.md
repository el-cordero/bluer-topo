## Update

This updates bluertopo from 0.0.2 to 0.0.3. NEWS.md lists the changes. The
main ones are:

- `curl (>= 6.0.0)` is now declared in `Imports`: the package uses
  `curl::curl_parse_url()`, which first appeared in curl 6.0.0;
- the session-specific cache under `/tmp`, used when R's temporary directory
  is inside the home directory, is now removed when the package is unloaded
  or the R session ends; and
- `verify = "size"` now works, and resampled uncertainty defaults to the
  maximum of the source cells.

Default caching, examples, vignettes, and tests still write only to
`tempdir()` or `tempfile()` locations. Normal tests are network-free; live
integration tests are opt-in through environment variables, and examples that
use the NOAA BlueTopo web service are in `\donttest{}`.

The maintainer email address is unchanged.

## Test environments

GitHub Actions:

- ubuntu-latest: R-devel (4.7.0), R-release (4.6.2), R-oldrel (4.5.3)
- macos-latest: R 4.6.2
- windows-latest: R 4.6.2

## R CMD check results

0 errors | 0 warnings | 0 notes on all of the environments above.

## Reverse dependencies

There are no reverse dependencies on CRAN.
