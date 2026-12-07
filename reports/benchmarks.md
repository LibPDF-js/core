# Benchmark Report

> Generated on 2026-12-07 at 18:30:22 UTC
>
> System: linux | AMD EPYC 7763 64-Core Processor (4 cores) | 16GB RAM | Bun 1.4.5
>
> Libraries: @libpdf/core 0.5.4 (this repo), pdf-lib 1.17.1, @cantoo/pdf-lib 2.9.1

---

## Contents

- [Comparison](#comparison)
- [Copying](#copying)
- [Drawing](#drawing)
- [Forms](#forms)
- [Loading](#loading)
- [Saving](#saving)
- [Splitting](#splitting)

## Comparison

### Load PDF

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |    51.5 |  19.42ms |  27.68ms | ±6.38% |      26 |
| @cantoo/pdf-lib |     4.8 | 206.55ms | 215.92ms | ±1.78% |      10 |
| pdf-lib         |     4.6 | 218.97ms | 232.21ms | ±2.47% |      10 |

- **libpdf** is 10.63x faster than @cantoo/pdf-lib
- **libpdf** is 11.27x faster than pdf-lib

### Create blank PDF

| Benchmark       | ops/sec |  Mean |    p99 |    RME | Samples |
| :-------------- | ------: | ----: | -----: | -----: | ------: |
| libpdf          |   13.1K |  76us |  254us | ±5.12% |   6,549 |
| pdf-lib         |    2.5K | 400us | 2.68ms | ±6.08% |   1,251 |
| @cantoo/pdf-lib |    2.3K | 431us | 1.90ms | ±5.31% |   1,161 |

- **libpdf** is 5.24x faster than pdf-lib
- **libpdf** is 5.64x faster than @cantoo/pdf-lib

### Add 10 pages

| Benchmark       | ops/sec |  Mean |    p99 |    RME | Samples |
| :-------------- | ------: | ----: | -----: | -----: | ------: |
| libpdf          |    8.3K | 121us |  236us | ±0.97% |   4,144 |
| pdf-lib         |    1.9K | 540us | 2.14ms | ±5.48% |     927 |
| @cantoo/pdf-lib |    1.8K | 542us | 2.14ms | ±5.06% |     922 |

- **libpdf** is 4.48x faster than pdf-lib
- **libpdf** is 4.50x faster than @cantoo/pdf-lib

### Draw 50 rectangles

| Benchmark       | ops/sec |   Mean |    p99 |    RME | Samples |
| :-------------- | ------: | -----: | -----: | -----: | ------: |
| libpdf          |    3.0K |  334us |  673us | ±1.19% |   1,496 |
| pdf-lib         |   710.8 | 1.41ms | 5.29ms | ±6.41% |     356 |
| @cantoo/pdf-lib |   616.4 | 1.62ms | 8.76ms | ±7.29% |     309 |

- **libpdf** is 4.21x faster than pdf-lib
- **libpdf** is 4.85x faster than @cantoo/pdf-lib

### Load and save PDF

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |    53.8 |  18.58ms |  33.60ms | ±6.70% |      27 |
| pdf-lib         |     3.2 | 314.85ms | 328.65ms | ±2.42% |      10 |
| @cantoo/pdf-lib |     1.5 | 684.52ms | 695.85ms | ±0.75% |      10 |

- **libpdf** is 16.95x faster than pdf-lib
- **libpdf** is 36.85x faster than @cantoo/pdf-lib

### Load, modify, and save PDF

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| pdf-lib         |     3.2 | 308.68ms | 327.18ms | ±2.42% |      10 |
| libpdf          |     3.1 | 322.38ms | 333.93ms | ±1.18% |      10 |
| @cantoo/pdf-lib |     1.5 | 685.10ms | 695.01ms | ±0.59% |      10 |

- **pdf-lib** is 1.04x faster than libpdf
- **pdf-lib** is 2.22x faster than @cantoo/pdf-lib

### Extract single page from 100-page PDF

| Benchmark       | ops/sec |   Mean |     p99 |    RME | Samples |
| :-------------- | ------: | -----: | ------: | -----: | ------: |
| libpdf          |   270.5 | 3.70ms |  4.46ms | ±0.85% |     136 |
| pdf-lib         |   117.1 | 8.54ms | 13.03ms | ±3.05% |      59 |
| @cantoo/pdf-lib |   109.6 | 9.12ms | 14.86ms | ±3.94% |      55 |

- **libpdf** is 2.31x faster than pdf-lib
- **libpdf** is 2.47x faster than @cantoo/pdf-lib

### Split 100-page PDF into single-page PDFs

| Benchmark       | ops/sec |    Mean |      p99 |     RME | Samples |
| :-------------- | ------: | ------: | -------: | ------: | ------: |
| libpdf          |    26.7 | 37.49ms |  42.55ms |  ±2.94% |      14 |
| pdf-lib         |    11.8 | 84.43ms |  97.21ms | ±17.47% |       6 |
| @cantoo/pdf-lib |    11.3 | 88.16ms | 108.42ms | ±18.45% |       6 |

- **libpdf** is 2.25x faster than pdf-lib
- **libpdf** is 2.35x faster than @cantoo/pdf-lib

### Split 2000-page PDF into single-page PDFs (0.9MB)

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |     1.4 | 708.87ms | 708.87ms | ±0.00% |       1 |
| pdf-lib         |   0.658 |    1.52s |    1.52s | ±0.00% |       1 |
| @cantoo/pdf-lib |   0.624 |    1.60s |    1.60s | ±0.00% |       1 |

- **libpdf** is 2.14x faster than pdf-lib
- **libpdf** is 2.26x faster than @cantoo/pdf-lib

### Copy 10 pages between documents

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |   210.7 |  4.75ms |  7.31ms | ±1.89% |     106 |
| pdf-lib         |    89.0 | 11.24ms | 16.38ms | ±3.14% |      45 |
| @cantoo/pdf-lib |    77.8 | 12.86ms | 18.12ms | ±3.74% |      39 |

- **libpdf** is 2.37x faster than pdf-lib
- **libpdf** is 2.71x faster than @cantoo/pdf-lib

### Merge 2 x 100-page PDFs

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |    64.5 | 15.49ms | 23.87ms | ±4.01% |      33 |
| pdf-lib         |    19.3 | 51.83ms | 54.66ms | ±2.70% |      10 |
| @cantoo/pdf-lib |    16.0 | 62.63ms | 66.27ms | ±2.91% |       8 |

- **libpdf** is 3.35x faster than pdf-lib
- **libpdf** is 4.04x faster than @cantoo/pdf-lib

### Fill FINTRAC form fields

| Benchmark       | ops/sec |    Mean |     p99 |     RME | Samples |
| :-------------- | ------: | ------: | ------: | ------: | ------: |
| libpdf          |    47.7 | 20.94ms | 39.12ms | ±11.46% |      24 |
| pdf-lib         |    36.8 | 27.16ms | 35.35ms |  ±5.94% |      19 |
| @cantoo/pdf-lib |    34.6 | 28.92ms | 39.29ms |  ±6.91% |      18 |

- **libpdf** is 1.30x faster than pdf-lib
- **libpdf** is 1.38x faster than @cantoo/pdf-lib

### Fill and flatten FINTRAC form

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |    65.3 | 15.32ms | 18.00ms | ±2.38% |      33 |
| pdf-lib         |  FAILED |       - |       - |      - |       0 |
| @cantoo/pdf-lib |    32.5 | 30.79ms | 45.11ms | ±9.24% |      17 |

- **libpdf** is 2.01x faster than @cantoo/pdf-lib

## Copying

### Copy pages between documents

| Benchmark                       | ops/sec |   Mean |     p99 |    RME | Samples |
| :------------------------------ | ------: | -----: | ------: | -----: | ------: |
| copy 1 page                     |   970.5 | 1.03ms |  2.08ms | ±2.18% |     486 |
| copy 10 pages from 100-page PDF |   214.3 | 4.67ms |  8.52ms | ±2.54% |     108 |
| copy all 100 pages              |   126.4 | 7.91ms | 11.02ms | ±2.06% |      64 |

- **copy 1 page** is 4.53x faster than copy 10 pages from 100-page PDF
- **copy 1 page** is 7.68x faster than copy all 100 pages

### Duplicate pages within same document

| Benchmark                                 | ops/sec |  Mean |    p99 |    RME | Samples |
| :---------------------------------------- | ------: | ----: | -----: | -----: | ------: |
| duplicate page 0                          |    1.0K | 979us | 1.32ms | ±0.69% |     511 |
| duplicate all pages (double the document) |    1.0K | 979us | 1.36ms | ±0.71% |     511 |

- **duplicate page 0** is 1.00x faster than duplicate all pages (double the document)

### Merge PDFs

| Benchmark               | ops/sec |    Mean |     p99 |    RME | Samples |
| :---------------------- | ------: | ------: | ------: | -----: | ------: |
| merge 2 small PDFs      |   661.4 |  1.51ms |  1.90ms | ±0.76% |     331 |
| merge 10 small PDFs     |   128.2 |  7.80ms | 11.49ms | ±1.96% |      65 |
| merge 2 x 100-page PDFs |    69.2 | 14.44ms | 16.59ms | ±1.10% |      35 |

- **merge 2 small PDFs** is 5.16x faster than merge 10 small PDFs
- **merge 2 small PDFs** is 9.55x faster than merge 2 x 100-page PDFs

## Drawing

| Benchmark                           | ops/sec |   Mean |    p99 |    RME | Samples |
| :---------------------------------- | ------: | -----: | -----: | -----: | ------: |
| draw 100 lines                      |    1.9K |  516us |  938us | ±0.99% |     969 |
| draw 100 rectangles                 |    1.7K |  600us | 1.20ms | ±1.70% |     834 |
| draw 100 circles                    |    1.2K |  837us | 1.54ms | ±1.47% |     598 |
| create 10 pages with mixed content  |   737.9 | 1.36ms | 2.45ms | ±1.62% |     369 |
| draw 100 text lines (standard font) |   631.3 | 1.58ms | 2.87ms | ±2.20% |     316 |

- **draw 100 lines** is 1.16x faster than draw 100 rectangles
- **draw 100 lines** is 1.62x faster than draw 100 circles
- **draw 100 lines** is 2.62x faster than create 10 pages with mixed content
- **draw 100 lines** is 3.07x faster than draw 100 text lines (standard font)

## Forms

| Benchmark         | ops/sec |    Mean |     p99 |    RME | Samples |
| :---------------- | ------: | ------: | ------: | -----: | ------: |
| read field values |   364.1 |  2.75ms |  4.99ms | ±1.96% |     183 |
| get form fields   |   319.2 |  3.13ms |  5.38ms | ±3.53% |     160 |
| flatten form      |   125.3 |  7.98ms | 10.00ms | ±1.68% |      63 |
| fill text fields  |    87.9 | 11.37ms | 14.47ms | ±2.96% |      44 |

- **read field values** is 1.14x faster than get form fields
- **read field values** is 2.91x faster than flatten form
- **read field values** is 4.14x faster than fill text fields

## Loading

| Benchmark              | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------- | ------: | ------: | ------: | -----: | ------: |
| load small PDF (888B)  |   16.7K |    60us |   131us | ±0.95% |   8,353 |
| load medium PDF (19KB) |   11.5K |    87us |   119us | ±0.38% |   5,734 |
| load form PDF (116KB)  |   750.6 |  1.33ms |  2.60ms | ±3.29% |     376 |
| load heavy PDF (2.0MB) |    55.9 | 17.88ms | 29.41ms | ±5.52% |      28 |

- **load small PDF (888B)** is 1.46x faster than load medium PDF (19KB)
- **load small PDF (888B)** is 22.26x faster than load form PDF (116KB)
- **load small PDF (888B)** is 298.63x faster than load heavy PDF (2.0MB)

## Saving

| Benchmark                          | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------------------- | ------: | ------: | ------: | -----: | ------: |
| save unmodified (19KB)             |    9.5K |   105us |   229us | ±1.08% |   4,775 |
| incremental save (19KB)            |    6.2K |   161us |   313us | ±3.17% |   3,111 |
| save with modifications (19KB)     |    1.2K |   827us |  1.54ms | ±1.45% |     605 |
| save heavy PDF (2.0MB)             |    52.3 | 19.14ms | 27.67ms | ±4.97% |      27 |
| incremental save heavy PDF (2.0MB) |    51.4 | 19.46ms | 23.40ms | ±2.42% |      26 |

- **save unmodified (19KB)** is 1.54x faster than incremental save (19KB)
- **save unmodified (19KB)** is 7.90x faster than save with modifications (19KB)
- **save unmodified (19KB)** is 182.76x faster than save heavy PDF (2.0MB)
- **save unmodified (19KB)** is 185.84x faster than incremental save heavy PDF (2.0MB)

## Splitting

### Extract single page

| Benchmark                                | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------------------------- | ------: | ------: | ------: | -----: | ------: |
| extractPages (1 page from small PDF)     |   951.1 |  1.05ms |  2.26ms | ±2.40% |     476 |
| extractPages (1 page from 100-page PDF)  |   274.6 |  3.64ms |  5.69ms | ±1.95% |     138 |
| extractPages (1 page from 2000-page PDF) |    18.2 | 54.89ms | 56.40ms | ±1.26% |      10 |

- **extractPages (1 page from small PDF)** is 3.46x faster than extractPages (1 page from 100-page PDF)
- **extractPages (1 page from small PDF)** is 52.20x faster than extractPages (1 page from 2000-page PDF)

### Split into single-page PDFs

| Benchmark                   | ops/sec |     Mean |      p99 |     RME | Samples |
| :-------------------------- | ------: | -------: | -------: | ------: | ------: |
| split 100-page PDF (0.1MB)  |    23.7 |  42.15ms |  74.55ms | ±17.69% |      12 |
| split 2000-page PDF (0.9MB) |     1.4 | 709.66ms | 709.66ms |  ±0.00% |       1 |

- **split 100-page PDF (0.1MB)** is 16.84x faster than split 2000-page PDF (0.9MB)

### Batch page extraction

| Benchmark                                              | ops/sec |    Mean |     p99 |    RME | Samples |
| :----------------------------------------------------- | ------: | ------: | ------: | -----: | ------: |
| extract first 10 pages from 2000-page PDF              |    17.8 | 56.04ms | 58.71ms | ±1.75% |       9 |
| extract first 100 pages from 2000-page PDF             |    16.4 | 61.00ms | 67.03ms | ±3.55% |       9 |
| extract every 10th page from 2000-page PDF (200 pages) |    15.7 | 63.84ms | 66.55ms | ±2.08% |       8 |

- **extract first 10 pages from 2000-page PDF** is 1.09x faster than extract first 100 pages from 2000-page PDF
- **extract first 10 pages from 2000-page PDF** is 1.14x faster than extract every 10th page from 2000-page PDF (200 pages)

---

_Results are machine-dependent. Use for relative comparison only._
