# Locate the bluertopo cache directory

Returns the configured package cache directory without creating it.

## Usage

``` r
bluertopo_cache_dir()
```

## Value

A length-one character vector containing the normalized cache path.

## Details

The default is a session-temporary directory so routine package calls do
not write to the user's home directory. When R's temporary directory is
inside the home directory on a non-Windows system, the default is a
session-specific directory under `/tmp`, which is removed when the
package is unloaded or the R session ends. Because the default cache
lasts only one session, source files are downloaded again in each new
session; set `options(bluertopo.cache_dir = ...)` when a persistent
cache is wanted.

## Examples

``` r
bluertopo_cache_dir()
#> [1] "/tmp/RtmpG1KqDy/bluertopo-cache"
```
