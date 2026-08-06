# Changelog

## bluertopo 0.0.2

- Use an external, session-specific temporary cache when R’s configured
  temporary directory is nested inside the user’s home directory. This
  keeps default package caching out of the home directory on affected
  Linux systems.

## bluertopo 0.0.1

CRAN release: 2026-08-04

- Initial package scaffold with NOAA BlueTopo catalog discovery, native
  resolution selection, original-file download, terra-backed extraction,
  cache management, fixtures, tests, and documentation.
