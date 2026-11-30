# Benchmark Report

> Generated on 2026-11-30 at 18:24:27 UTC
>
> System: linux | Intel(R) Xeon(R) 6975P-C (4 cores) | 15GB RAM | Bun 1.4.5
>
> Libraries: @libpdf/core 0.5.3 (this repo), pdf-lib 1.17.1, @cantoo/pdf-lib 2.9.1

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
| libpdf          |    82.3 |  12.16ms |  18.00ms | ±3.90% |      42 |
| @cantoo/pdf-lib |     5.6 | 179.94ms | 185.84ms | ±1.52% |      10 |
| pdf-lib         |     5.5 | 182.34ms | 186.72ms | ±0.95% |      10 |

- **libpdf** is 14.80x faster than @cantoo/pdf-lib
- **libpdf** is 15.00x faster than pdf-lib

### Create blank PDF

| Benchmark       | ops/sec |  Mean |    p99 |    RME | Samples |
| :-------------- | ------: | ----: | -----: | -----: | ------: |
| libpdf          |   20.6K |  49us |  177us | ±4.62% |  10,295 |
| pdf-lib         |    3.5K | 283us | 1.51ms | ±5.39% |   1,769 |
| @cantoo/pdf-lib |    3.2K | 316us | 1.56ms | ±5.68% |   1,584 |

- **libpdf** is 5.82x faster than pdf-lib
- **libpdf** is 6.50x faster than @cantoo/pdf-lib

### Add 10 pages

| Benchmark       | ops/sec |  Mean |    p99 |    RME | Samples |
| :-------------- | ------: | ----: | -----: | -----: | ------: |
| libpdf          |   13.2K |  76us |  117us | ±0.60% |   6,585 |
| @cantoo/pdf-lib |    2.7K | 368us | 1.66ms | ±4.86% |   1,358 |
| pdf-lib         |    2.5K | 399us | 1.72ms | ±5.97% |   1,252 |

- **libpdf** is 4.85x faster than @cantoo/pdf-lib
- **libpdf** is 5.26x faster than pdf-lib

### Draw 50 rectangles

| Benchmark       | ops/sec |   Mean |    p99 |    RME | Samples |
| :-------------- | ------: | -----: | -----: | -----: | ------: |
| libpdf          |    4.8K |  210us |  411us | ±0.81% |   2,381 |
| pdf-lib         |   942.1 | 1.06ms | 5.10ms | ±6.53% |     472 |
| @cantoo/pdf-lib |   882.6 | 1.13ms | 6.24ms | ±6.26% |     442 |

- **libpdf** is 5.05x faster than pdf-lib
- **libpdf** is 5.39x faster than @cantoo/pdf-lib

### Load and save PDF

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |    84.6 |  11.82ms |  14.36ms | ±1.56% |      43 |
| pdf-lib         |     3.9 | 258.98ms | 270.51ms | ±2.61% |      10 |
| @cantoo/pdf-lib |     1.5 | 651.97ms | 710.36ms | ±4.81% |      10 |

- **libpdf** is 21.90x faster than pdf-lib
- **libpdf** is 55.14x faster than @cantoo/pdf-lib

### Load, modify, and save PDF

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |     4.3 | 232.60ms | 251.84ms | ±2.74% |      10 |
| pdf-lib         |     3.9 | 257.12ms | 265.40ms | ±1.51% |      10 |
| @cantoo/pdf-lib |     1.6 | 633.91ms | 688.93ms | ±3.68% |      10 |

- **libpdf** is 1.11x faster than pdf-lib
- **libpdf** is 2.73x faster than @cantoo/pdf-lib

### Extract single page from 100-page PDF

| Benchmark       | ops/sec |   Mean |     p99 |    RME | Samples |
| :-------------- | ------: | -----: | ------: | -----: | ------: |
| libpdf          |   436.7 | 2.29ms |  3.71ms | ±1.52% |     219 |
| pdf-lib         |   140.1 | 7.14ms |  9.74ms | ±2.08% |      71 |
| @cantoo/pdf-lib |   134.6 | 7.43ms | 10.94ms | ±2.72% |      68 |

- **libpdf** is 3.12x faster than pdf-lib
- **libpdf** is 3.24x faster than @cantoo/pdf-lib

### Split 100-page PDF into single-page PDFs

| Benchmark       | ops/sec |    Mean |     p99 |     RME | Samples |
| :-------------- | ------: | ------: | ------: | ------: | ------: |
| libpdf          |    43.1 | 23.21ms | 38.91ms |  ±8.62% |      22 |
| pdf-lib         |    15.8 | 63.15ms | 80.02ms | ±17.37% |       9 |
| @cantoo/pdf-lib |    15.3 | 65.49ms | 83.75ms | ±17.41% |       8 |

- **libpdf** is 2.72x faster than pdf-lib
- **libpdf** is 2.82x faster than @cantoo/pdf-lib

### Split 2000-page PDF into single-page PDFs (0.9MB)

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |     2.3 | 428.69ms | 428.69ms | ±0.00% |       1 |
| pdf-lib         |   0.892 |    1.12s |    1.12s | ±0.00% |       1 |
| @cantoo/pdf-lib |   0.850 |    1.18s |    1.18s | ±0.00% |       1 |

- **libpdf** is 2.62x faster than pdf-lib
- **libpdf** is 2.74x faster than @cantoo/pdf-lib

### Copy 10 pages between documents

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |   345.2 |  2.90ms |  3.74ms | ±0.98% |     173 |
| pdf-lib         |   101.8 |  9.82ms | 12.47ms | ±2.12% |      51 |
| @cantoo/pdf-lib |    88.5 | 11.30ms | 14.69ms | ±2.53% |      45 |

- **libpdf** is 3.39x faster than pdf-lib
- **libpdf** is 3.90x faster than @cantoo/pdf-lib

### Merge 2 x 100-page PDFs

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |   101.2 |  9.88ms | 10.75ms | ±0.75% |      51 |
| pdf-lib         |    21.3 | 46.92ms | 49.97ms | ±2.19% |      11 |
| @cantoo/pdf-lib |    17.8 | 56.23ms | 58.71ms | ±1.84% |       9 |

- **libpdf** is 4.75x faster than pdf-lib
- **libpdf** is 5.69x faster than @cantoo/pdf-lib

### Fill FINTRAC form fields

| Benchmark       | ops/sec |    Mean |     p99 |     RME | Samples |
| :-------------- | ------: | ------: | ------: | ------: | ------: |
| libpdf          |    62.5 | 15.99ms | 30.25ms | ±11.05% |      32 |
| pdf-lib         |    46.3 | 21.59ms | 31.86ms |  ±5.77% |      24 |
| @cantoo/pdf-lib |    43.8 | 22.83ms | 34.98ms |  ±6.23% |      22 |

- **libpdf** is 1.35x faster than pdf-lib
- **libpdf** is 1.43x faster than @cantoo/pdf-lib

### Fill and flatten FINTRAC form

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |    88.7 | 11.27ms | 13.97ms | ±1.82% |      45 |
| pdf-lib         |  FAILED |       - |       - |      - |       0 |
| @cantoo/pdf-lib |    41.8 | 23.91ms | 30.16ms | ±4.93% |      22 |

- **libpdf** is 2.12x faster than @cantoo/pdf-lib

## Copying

### Copy pages between documents

| Benchmark                       | ops/sec |   Mean |    p99 |    RME | Samples |
| :------------------------------ | ------: | -----: | -----: | -----: | ------: |
| copy 1 page                     |    1.7K |  592us | 1.08ms | ±1.47% |     845 |
| copy 10 pages from 100-page PDF |   351.9 | 2.84ms | 4.44ms | ±1.52% |     176 |
| copy all 100 pages              |   203.7 | 4.91ms | 6.16ms | ±1.55% |     102 |

- **copy 1 page** is 4.80x faster than copy 10 pages from 100-page PDF
- **copy 1 page** is 8.29x faster than copy all 100 pages

### Duplicate pages within same document

| Benchmark                                 | ops/sec |  Mean |   p99 |    RME | Samples |
| :---------------------------------------- | ------: | ----: | ----: | -----: | ------: |
| duplicate all pages (double the document) |    1.7K | 588us | 798us | ±0.38% |     850 |
| duplicate page 0                          |    1.7K | 591us | 802us | ±0.43% |     847 |

- **duplicate all pages (double the document)** is 1.00x faster than duplicate page 0

### Merge PDFs

| Benchmark               | ops/sec |   Mean |     p99 |    RME | Samples |
| :---------------------- | ------: | -----: | ------: | -----: | ------: |
| merge 2 small PDFs      |    1.1K |  925us |  1.24ms | ±0.61% |     541 |
| merge 10 small PDFs     |   200.0 | 5.00ms |  5.47ms | ±0.69% |     100 |
| merge 2 x 100-page PDFs |   109.7 | 9.11ms | 10.44ms | ±0.84% |      55 |

- **merge 2 small PDFs** is 5.40x faster than merge 10 small PDFs
- **merge 2 small PDFs** is 9.85x faster than merge 2 x 100-page PDFs

## Drawing

| Benchmark                           | ops/sec |   Mean |    p99 |    RME | Samples |
| :---------------------------------- | ------: | -----: | -----: | -----: | ------: |
| draw 100 lines                      |    3.1K |  326us |  624us | ±0.92% |   1,534 |
| draw 100 rectangles                 |    2.8K |  355us |  681us | ±1.12% |   1,407 |
| draw 100 circles                    |    1.8K |  549us | 1.08ms | ±1.33% |     912 |
| create 10 pages with mixed content  |    1.1K |  895us | 1.51ms | ±1.25% |     559 |
| draw 100 text lines (standard font) |   982.2 | 1.02ms | 1.67ms | ±1.29% |     492 |

- **draw 100 lines** is 1.09x faster than draw 100 rectangles
- **draw 100 lines** is 1.68x faster than draw 100 circles
- **draw 100 lines** is 2.75x faster than create 10 pages with mixed content
- **draw 100 lines** is 3.12x faster than draw 100 text lines (standard font)

## Forms

| Benchmark         | ops/sec |   Mean |    p99 |    RME | Samples |
| :---------------- | ------: | -----: | -----: | -----: | ------: |
| read field values |   546.5 | 1.83ms | 3.19ms | ±2.22% |     274 |
| get form fields   |   543.9 | 1.84ms | 2.86ms | ±1.63% |     272 |
| flatten form      |   187.0 | 5.35ms | 8.06ms | ±1.83% |      94 |
| fill text fields  |   137.0 | 7.30ms | 9.06ms | ±1.77% |      69 |

- **read field values** is 1.00x faster than get form fields
- **read field values** is 2.92x faster than flatten form
- **read field values** is 3.99x faster than fill text fields

## Loading

| Benchmark              | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------- | ------: | ------: | ------: | -----: | ------: |
| load small PDF (888B)  |   29.7K |    34us |    56us | ±0.41% |  14,859 |
| load medium PDF (19KB) |   17.0K |    59us |    77us | ±0.34% |   8,509 |
| load form PDF (116KB)  |    1.2K |   836us |  1.42ms | ±2.78% |     599 |
| load heavy PDF (2.0MB) |    76.9 | 13.00ms | 15.74ms | ±2.71% |      39 |

- **load small PDF (888B)** is 1.75x faster than load medium PDF (19KB)
- **load small PDF (888B)** is 24.83x faster than load form PDF (116KB)
- **load small PDF (888B)** is 386.41x faster than load heavy PDF (2.0MB)

## Saving

| Benchmark                          | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------------------- | ------: | ------: | ------: | -----: | ------: |
| save unmodified (19KB)             |   17.2K |    58us |    96us | ±0.43% |   8,592 |
| incremental save (19KB)            |   11.5K |    87us |   158us | ±1.55% |   5,734 |
| save with modifications (19KB)     |    2.1K |   486us |   817us | ±1.03% |   1,031 |
| save heavy PDF (2.0MB)             |    82.5 | 12.12ms | 13.64ms | ±1.33% |      42 |
| incremental save heavy PDF (2.0MB) |    72.2 | 13.85ms | 23.07ms | ±4.83% |      37 |

- **save unmodified (19KB)** is 1.50x faster than incremental save (19KB)
- **save unmodified (19KB)** is 8.34x faster than save with modifications (19KB)
- **save unmodified (19KB)** is 208.18x faster than save heavy PDF (2.0MB)
- **save unmodified (19KB)** is 237.99x faster than incremental save heavy PDF (2.0MB)

## Splitting

### Extract single page

| Benchmark                                | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------------------------- | ------: | ------: | ------: | -----: | ------: |
| extractPages (1 page from small PDF)     |    1.6K |   609us |  1.07ms | ±1.35% |     821 |
| extractPages (1 page from 100-page PDF)  |   426.8 |  2.34ms |  3.58ms | ±1.14% |     214 |
| extractPages (1 page from 2000-page PDF) |    28.2 | 35.48ms | 42.08ms | ±3.24% |      15 |

- **extractPages (1 page from small PDF)** is 3.84x faster than extractPages (1 page from 100-page PDF)
- **extractPages (1 page from small PDF)** is 58.22x faster than extractPages (1 page from 2000-page PDF)

### Split into single-page PDFs

| Benchmark                   | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------------------- | ------: | -------: | -------: | -----: | ------: |
| split 100-page PDF (0.1MB)  |    44.0 |  22.74ms |  29.38ms | ±3.10% |      22 |
| split 2000-page PDF (0.9MB) |     2.2 | 445.18ms | 445.18ms | ±0.00% |       1 |

- **split 100-page PDF (0.1MB)** is 19.58x faster than split 2000-page PDF (0.9MB)

### Batch page extraction

| Benchmark                                              | ops/sec |    Mean |     p99 |    RME | Samples |
| :----------------------------------------------------- | ------: | ------: | ------: | -----: | ------: |
| extract first 10 pages from 2000-page PDF              |    28.5 | 35.14ms | 36.37ms | ±1.01% |      15 |
| extract first 100 pages from 2000-page PDF             |    25.9 | 38.58ms | 44.21ms | ±3.08% |      13 |
| extract every 10th page from 2000-page PDF (200 pages) |    24.5 | 40.82ms | 42.33ms | ±1.25% |      13 |

- **extract first 10 pages from 2000-page PDF** is 1.10x faster than extract first 100 pages from 2000-page PDF
- **extract first 10 pages from 2000-page PDF** is 1.16x faster than extract every 10th page from 2000-page PDF (200 pages)

---

_Results are machine-dependent. Use for relative comparison only._
