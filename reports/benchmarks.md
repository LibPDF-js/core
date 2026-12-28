# Benchmark Report

> Generated on 2026-12-28 at 15:38:28 UTC
>
> System: linux | Intel(R) Xeon(R) 6975P-C (4 cores) | 15GB RAM | Bun 1.5.0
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
| libpdf          |    69.9 |  14.30ms |  21.81ms | ±5.10% |      35 |
| pdf-lib         |     5.4 | 184.60ms | 187.84ms | ±0.74% |      10 |
| @cantoo/pdf-lib |     5.4 | 185.00ms | 200.80ms | ±2.28% |      10 |

- **libpdf** is 12.91x faster than pdf-lib
- **libpdf** is 12.94x faster than @cantoo/pdf-lib

### Create blank PDF

| Benchmark       | ops/sec |  Mean |    p99 |    RME | Samples |
| :-------------- | ------: | ----: | -----: | -----: | ------: |
| libpdf          |   18.4K |  54us |  218us | ±6.11% |   9,223 |
| pdf-lib         |    3.0K | 331us | 1.65ms | ±6.58% |   1,513 |
| @cantoo/pdf-lib |    2.8K | 352us | 3.20ms | ±7.70% |   1,422 |

- **libpdf** is 6.10x faster than pdf-lib
- **libpdf** is 6.49x faster than @cantoo/pdf-lib

### Add 10 pages

| Benchmark       | ops/sec |  Mean |    p99 |    RME | Samples |
| :-------------- | ------: | ----: | -----: | -----: | ------: |
| libpdf          |   13.5K |  74us |  113us | ±0.44% |   6,742 |
| @cantoo/pdf-lib |    2.6K | 378us | 1.76ms | ±5.50% |   1,324 |
| pdf-lib         |    2.4K | 414us | 1.79ms | ±5.72% |   1,211 |

- **libpdf** is 5.09x faster than @cantoo/pdf-lib
- **libpdf** is 5.58x faster than pdf-lib

### Draw 50 rectangles

| Benchmark       | ops/sec |   Mean |    p99 |    RME | Samples |
| :-------------- | ------: | -----: | -----: | -----: | ------: |
| libpdf          |    4.8K |  210us |  401us | ±0.75% |   2,382 |
| pdf-lib         |   954.7 | 1.05ms | 6.16ms | ±6.69% |     478 |
| @cantoo/pdf-lib |   867.2 | 1.15ms | 6.87ms | ±6.71% |     437 |

- **libpdf** is 4.99x faster than pdf-lib
- **libpdf** is 5.49x faster than @cantoo/pdf-lib

### Load and save PDF

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |    73.8 |  13.56ms |  15.30ms | ±1.52% |      37 |
| pdf-lib         |     3.8 | 263.61ms | 280.55ms | ±3.11% |      10 |
| @cantoo/pdf-lib |     1.5 | 669.31ms | 762.98ms | ±5.61% |      10 |

- **libpdf** is 19.45x faster than pdf-lib
- **libpdf** is 49.37x faster than @cantoo/pdf-lib

### Load, modify, and save PDF

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |     4.2 | 240.11ms | 259.81ms | ±2.58% |      10 |
| pdf-lib         |     3.8 | 261.02ms | 269.71ms | ±1.79% |      10 |
| @cantoo/pdf-lib |     1.6 | 611.03ms | 618.36ms | ±0.55% |      10 |

- **libpdf** is 1.09x faster than pdf-lib
- **libpdf** is 2.54x faster than @cantoo/pdf-lib

### Extract single page from 100-page PDF

| Benchmark       | ops/sec |   Mean |     p99 |    RME | Samples |
| :-------------- | ------: | -----: | ------: | -----: | ------: |
| libpdf          |   425.7 | 2.35ms |  3.80ms | ±1.59% |     213 |
| pdf-lib         |   131.0 | 7.64ms | 11.39ms | ±3.00% |      66 |
| @cantoo/pdf-lib |   125.3 | 7.98ms | 11.93ms | ±3.44% |      63 |

- **libpdf** is 3.25x faster than pdf-lib
- **libpdf** is 3.40x faster than @cantoo/pdf-lib

### Split 100-page PDF into single-page PDFs

| Benchmark       | ops/sec |    Mean |     p99 |     RME | Samples |
| :-------------- | ------: | ------: | ------: | ------: | ------: |
| libpdf          |    44.7 | 22.39ms | 24.11ms |  ±1.06% |      23 |
| pdf-lib         |    15.7 | 63.80ms | 82.13ms | ±19.34% |       8 |
| @cantoo/pdf-lib |    14.4 | 69.55ms | 84.61ms | ±16.05% |       8 |

- **libpdf** is 2.85x faster than pdf-lib
- **libpdf** is 3.11x faster than @cantoo/pdf-lib

### Split 2000-page PDF into single-page PDFs (0.9MB)

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |     2.3 | 443.45ms | 443.45ms | ±0.00% |       1 |
| pdf-lib         |   0.859 |    1.16s |    1.16s | ±0.00% |       1 |
| @cantoo/pdf-lib |   0.798 |    1.25s |    1.25s | ±0.00% |       1 |

- **libpdf** is 2.62x faster than pdf-lib
- **libpdf** is 2.82x faster than @cantoo/pdf-lib

### Copy 10 pages between documents

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |   336.9 |  2.97ms |  4.84ms | ±1.37% |     169 |
| pdf-lib         |    99.4 | 10.06ms | 13.75ms | ±2.59% |      50 |
| @cantoo/pdf-lib |    87.6 | 11.41ms | 15.18ms | ±2.67% |      44 |

- **libpdf** is 3.39x faster than pdf-lib
- **libpdf** is 3.85x faster than @cantoo/pdf-lib

### Merge 2 x 100-page PDFs

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |    98.0 | 10.21ms | 10.83ms | ±0.68% |      49 |
| pdf-lib         |    21.5 | 46.56ms | 49.96ms | ±2.61% |      11 |
| @cantoo/pdf-lib |    18.0 | 55.66ms | 58.41ms | ±2.09% |       9 |

- **libpdf** is 4.56x faster than pdf-lib
- **libpdf** is 5.45x faster than @cantoo/pdf-lib

### Fill FINTRAC form fields

| Benchmark       | ops/sec |    Mean |     p99 |     RME | Samples |
| :-------------- | ------: | ------: | ------: | ------: | ------: |
| libpdf          |    60.6 | 16.50ms | 32.23ms | ±12.69% |      31 |
| pdf-lib         |    45.6 | 21.94ms | 34.33ms |  ±7.42% |      23 |
| @cantoo/pdf-lib |    42.5 | 23.55ms | 34.06ms |  ±6.35% |      22 |

- **libpdf** is 1.33x faster than pdf-lib
- **libpdf** is 1.43x faster than @cantoo/pdf-lib

### Fill and flatten FINTRAC form

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |    85.3 | 11.73ms | 15.00ms | ±1.98% |      43 |
| pdf-lib         |  FAILED |       - |       - |      - |       0 |
| @cantoo/pdf-lib |    40.2 | 24.91ms | 34.58ms | ±5.94% |      21 |

- **libpdf** is 2.12x faster than @cantoo/pdf-lib

## Copying

### Copy pages between documents

| Benchmark                       | ops/sec |   Mean |    p99 |    RME | Samples |
| :------------------------------ | ------: | -----: | -----: | -----: | ------: |
| copy 1 page                     |    1.6K |  615us | 1.11ms | ±1.67% |     813 |
| copy 10 pages from 100-page PDF |   344.3 | 2.90ms | 4.45ms | ±1.38% |     173 |
| copy all 100 pages              |   193.1 | 5.18ms | 6.91ms | ±1.31% |      97 |

- **copy 1 page** is 4.72x faster than copy 10 pages from 100-page PDF
- **copy 1 page** is 8.42x faster than copy all 100 pages

### Duplicate pages within same document

| Benchmark                                 | ops/sec |  Mean |   p99 |    RME | Samples |
| :---------------------------------------- | ------: | ----: | ----: | -----: | ------: |
| duplicate all pages (double the document) |    1.7K | 600us | 836us | ±0.46% |     834 |
| duplicate page 0                          |    1.6K | 612us | 976us | ±0.75% |     817 |

- **duplicate all pages (double the document)** is 1.02x faster than duplicate page 0

### Merge PDFs

| Benchmark               | ops/sec |   Mean |     p99 |    RME | Samples |
| :---------------------- | ------: | -----: | ------: | -----: | ------: |
| merge 2 small PDFs      |    1.1K |  946us |  1.25ms | ±0.56% |     529 |
| merge 10 small PDFs     |   192.9 | 5.18ms |  5.64ms | ±0.52% |      97 |
| merge 2 x 100-page PDFs |   103.8 | 9.63ms | 10.22ms | ±0.54% |      52 |

- **merge 2 small PDFs** is 5.48x faster than merge 10 small PDFs
- **merge 2 small PDFs** is 10.19x faster than merge 2 x 100-page PDFs

## Drawing

| Benchmark                           | ops/sec |   Mean |    p99 |    RME | Samples |
| :---------------------------------- | ------: | -----: | -----: | -----: | ------: |
| draw 100 lines                      |    3.1K |  325us |  635us | ±0.97% |   1,538 |
| draw 100 rectangles                 |    2.8K |  356us |  690us | ±1.22% |   1,403 |
| draw 100 circles                    |    1.8K |  552us | 1.12ms | ±1.41% |     907 |
| create 10 pages with mixed content  |    1.1K |  931us | 1.58ms | ±1.37% |     537 |
| draw 100 text lines (standard font) |   992.5 | 1.01ms | 1.64ms | ±1.29% |     497 |

- **draw 100 lines** is 1.10x faster than draw 100 rectangles
- **draw 100 lines** is 1.70x faster than draw 100 circles
- **draw 100 lines** is 2.86x faster than create 10 pages with mixed content
- **draw 100 lines** is 3.10x faster than draw 100 text lines (standard font)

## Forms

| Benchmark         | ops/sec |   Mean |     p99 |    RME | Samples |
| :---------------- | ------: | -----: | ------: | -----: | ------: |
| read field values |   531.2 | 1.88ms |  3.06ms | ±2.35% |     266 |
| get form fields   |   514.8 | 1.94ms |  2.96ms | ±1.87% |     258 |
| flatten form      |   179.4 | 5.57ms |  8.92ms | ±2.27% |      90 |
| fill text fields  |   133.2 | 7.51ms | 10.33ms | ±1.96% |      67 |

- **read field values** is 1.03x faster than get form fields
- **read field values** is 2.96x faster than flatten form
- **read field values** is 3.99x faster than fill text fields

## Loading

| Benchmark              | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------- | ------: | ------: | ------: | -----: | ------: |
| load small PDF (888B)  |   29.0K |    34us |    57us | ±0.71% |  14,525 |
| load medium PDF (19KB) |   16.7K |    60us |    79us | ±0.43% |   8,348 |
| load form PDF (116KB)  |    1.2K |   848us |  1.52ms | ±3.00% |     590 |
| load heavy PDF (2.0MB) |    75.7 | 13.21ms | 15.98ms | ±1.88% |      38 |

- **load small PDF (888B)** is 1.74x faster than load medium PDF (19KB)
- **load small PDF (888B)** is 24.63x faster than load form PDF (116KB)
- **load small PDF (888B)** is 383.83x faster than load heavy PDF (2.0MB)

## Saving

| Benchmark                          | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------------------- | ------: | ------: | ------: | -----: | ------: |
| save unmodified (19KB)             |   15.9K |    63us |   107us | ±0.55% |   7,942 |
| incremental save (19KB)            |   11.2K |    89us |   151us | ±0.50% |   5,618 |
| save with modifications (19KB)     |    2.0K |   505us |   849us | ±1.05% |     990 |
| save heavy PDF (2.0MB)             |    72.9 | 13.72ms | 20.71ms | ±3.43% |      37 |
| incremental save heavy PDF (2.0MB) |    65.1 | 15.35ms | 21.91ms | ±4.40% |      33 |

- **save unmodified (19KB)** is 1.41x faster than incremental save (19KB)
- **save unmodified (19KB)** is 8.03x faster than save with modifications (19KB)
- **save unmodified (19KB)** is 217.98x faster than save heavy PDF (2.0MB)
- **save unmodified (19KB)** is 243.85x faster than incremental save heavy PDF (2.0MB)

## Splitting

### Extract single page

| Benchmark                                | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------------------------- | ------: | ------: | ------: | -----: | ------: |
| extractPages (1 page from small PDF)     |    1.6K |   628us |  1.17ms | ±1.62% |     797 |
| extractPages (1 page from 100-page PDF)  |   437.6 |  2.29ms |  3.57ms | ±1.45% |     219 |
| extractPages (1 page from 2000-page PDF) |    29.3 | 34.14ms | 36.70ms | ±1.52% |      15 |

- **extractPages (1 page from small PDF)** is 3.64x faster than extractPages (1 page from 100-page PDF)
- **extractPages (1 page from small PDF)** is 54.35x faster than extractPages (1 page from 2000-page PDF)

### Split into single-page PDFs

| Benchmark                   | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------------------- | ------: | -------: | -------: | -----: | ------: |
| split 100-page PDF (0.1MB)  |    44.0 |  22.75ms |  29.54ms | ±4.00% |      22 |
| split 2000-page PDF (0.9MB) |     2.3 | 434.61ms | 434.61ms | ±0.00% |       1 |

- **split 100-page PDF (0.1MB)** is 19.11x faster than split 2000-page PDF (0.9MB)

### Batch page extraction

| Benchmark                                              | ops/sec |    Mean |     p99 |    RME | Samples |
| :----------------------------------------------------- | ------: | ------: | ------: | -----: | ------: |
| extract first 10 pages from 2000-page PDF              |    29.1 | 34.32ms | 35.58ms | ±1.18% |      15 |
| extract first 100 pages from 2000-page PDF             |    26.6 | 37.63ms | 42.93ms | ±2.83% |      14 |
| extract every 10th page from 2000-page PDF (200 pages) |    24.7 | 40.45ms | 42.65ms | ±1.69% |      13 |

- **extract first 10 pages from 2000-page PDF** is 1.10x faster than extract first 100 pages from 2000-page PDF
- **extract first 10 pages from 2000-page PDF** is 1.18x faster than extract every 10th page from 2000-page PDF (200 pages)

---

_Results are machine-dependent. Use for relative comparison only._
