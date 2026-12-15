# Benchmark Report

> Generated on 2026-12-15 at 00:35:36 UTC
>
> System: linux | Intel(R) Xeon(R) 6975P-C (4 cores) | 15GB RAM | Bun 1.4.5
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
| libpdf          |    76.9 |  13.00ms |  16.62ms | ±3.85% |      39 |
| @cantoo/pdf-lib |     5.5 | 182.81ms | 187.37ms | ±1.10% |      10 |
| pdf-lib         |     5.5 | 183.38ms | 191.35ms | ±1.42% |      10 |

- **libpdf** is 14.06x faster than @cantoo/pdf-lib
- **libpdf** is 14.11x faster than pdf-lib

### Create blank PDF

| Benchmark       | ops/sec |  Mean |    p99 |    RME | Samples |
| :-------------- | ------: | ----: | -----: | -----: | ------: |
| libpdf          |   18.2K |  55us |  193us | ±5.98% |   9,114 |
| pdf-lib         |    2.9K | 345us | 2.46ms | ±6.71% |   1,455 |
| @cantoo/pdf-lib |    2.9K | 350us | 1.71ms | ±6.33% |   1,440 |

- **libpdf** is 6.28x faster than pdf-lib
- **libpdf** is 6.39x faster than @cantoo/pdf-lib

### Add 10 pages

| Benchmark       | ops/sec |  Mean |    p99 |    RME | Samples |
| :-------------- | ------: | ----: | -----: | -----: | ------: |
| libpdf          |   13.3K |  75us |  109us | ±0.83% |   6,631 |
| @cantoo/pdf-lib |    2.5K | 396us | 1.97ms | ±6.05% |   1,262 |
| pdf-lib         |    2.2K | 449us | 3.72ms | ±7.44% |   1,113 |

- **libpdf** is 5.26x faster than @cantoo/pdf-lib
- **libpdf** is 5.96x faster than pdf-lib

### Draw 50 rectangles

| Benchmark       | ops/sec |   Mean |    p99 |    RME | Samples |
| :-------------- | ------: | -----: | -----: | -----: | ------: |
| libpdf          |    4.7K |  213us |  433us | ±0.85% |   2,348 |
| pdf-lib         |    1.0K |  999us | 3.20ms | ±5.80% |     501 |
| @cantoo/pdf-lib |   844.5 | 1.18ms | 7.43ms | ±7.59% |     425 |

- **libpdf** is 4.69x faster than pdf-lib
- **libpdf** is 5.56x faster than @cantoo/pdf-lib

### Load and save PDF

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |    80.4 |  12.44ms |  14.69ms | ±2.02% |      41 |
| pdf-lib         |     3.7 | 269.38ms | 282.11ms | ±2.82% |      10 |
| @cantoo/pdf-lib |     1.5 | 683.84ms | 723.13ms | ±2.35% |      10 |

- **libpdf** is 21.65x faster than pdf-lib
- **libpdf** is 54.95x faster than @cantoo/pdf-lib

### Load, modify, and save PDF

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |     4.2 | 236.78ms | 245.32ms | ±1.47% |      10 |
| pdf-lib         |     3.8 | 260.04ms | 268.90ms | ±1.92% |      10 |
| @cantoo/pdf-lib |     1.5 | 675.83ms | 733.95ms | ±4.96% |      10 |

- **libpdf** is 1.10x faster than pdf-lib
- **libpdf** is 2.85x faster than @cantoo/pdf-lib

### Extract single page from 100-page PDF

| Benchmark       | ops/sec |   Mean |     p99 |    RME | Samples |
| :-------------- | ------: | -----: | ------: | -----: | ------: |
| libpdf          |   434.0 | 2.30ms |  3.40ms | ±1.15% |     217 |
| pdf-lib         |   136.1 | 7.35ms | 11.23ms | ±2.71% |      69 |
| @cantoo/pdf-lib |   129.8 | 7.70ms | 11.57ms | ±3.03% |      65 |

- **libpdf** is 3.19x faster than pdf-lib
- **libpdf** is 3.34x faster than @cantoo/pdf-lib

### Split 100-page PDF into single-page PDFs

| Benchmark       | ops/sec |    Mean |     p99 |     RME | Samples |
| :-------------- | ------: | ------: | ------: | ------: | ------: |
| libpdf          |    41.7 | 23.98ms | 38.63ms |  ±8.90% |      21 |
| pdf-lib         |    15.6 | 63.98ms | 84.41ms | ±15.57% |       8 |
| @cantoo/pdf-lib |    13.8 | 72.66ms | 86.40ms | ±17.33% |       7 |

- **libpdf** is 2.67x faster than pdf-lib
- **libpdf** is 3.03x faster than @cantoo/pdf-lib

### Split 2000-page PDF into single-page PDFs (0.9MB)

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |     2.3 | 439.82ms | 439.82ms | ±0.00% |       1 |
| pdf-lib         |   0.870 |    1.15s |    1.15s | ±0.00% |       1 |
| @cantoo/pdf-lib |   0.803 |    1.24s |    1.24s | ±0.00% |       1 |

- **libpdf** is 2.61x faster than pdf-lib
- **libpdf** is 2.83x faster than @cantoo/pdf-lib

### Copy 10 pages between documents

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |   340.6 |  2.94ms |  4.00ms | ±0.92% |     171 |
| pdf-lib         |   100.7 |  9.93ms | 13.50ms | ±2.47% |      51 |
| @cantoo/pdf-lib |    88.5 | 11.30ms | 15.21ms | ±2.70% |      45 |

- **libpdf** is 3.38x faster than pdf-lib
- **libpdf** is 3.85x faster than @cantoo/pdf-lib

### Merge 2 x 100-page PDFs

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |    98.8 | 10.12ms | 12.62ms | ±1.22% |      50 |
| pdf-lib         |    21.2 | 47.07ms | 49.89ms | ±1.92% |      11 |
| @cantoo/pdf-lib |    17.7 | 56.37ms | 58.70ms | ±2.33% |       9 |

- **libpdf** is 4.65x faster than pdf-lib
- **libpdf** is 5.57x faster than @cantoo/pdf-lib

### Fill FINTRAC form fields

| Benchmark       | ops/sec |    Mean |     p99 |     RME | Samples |
| :-------------- | ------: | ------: | ------: | ------: | ------: |
| libpdf          |    61.3 | 16.32ms | 31.56ms | ±11.64% |      31 |
| pdf-lib         |    45.1 | 22.18ms | 37.49ms |  ±8.16% |      23 |
| @cantoo/pdf-lib |    43.4 | 23.05ms | 28.66ms |  ±4.33% |      22 |

- **libpdf** is 1.36x faster than pdf-lib
- **libpdf** is 1.41x faster than @cantoo/pdf-lib

### Fill and flatten FINTRAC form

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |    85.3 | 11.73ms | 14.65ms | ±2.40% |      43 |
| pdf-lib         |  FAILED |       - |       - |      - |       0 |
| @cantoo/pdf-lib |    40.7 | 24.58ms | 39.52ms | ±8.18% |      21 |

- **libpdf** is 2.10x faster than @cantoo/pdf-lib

## Copying

### Copy pages between documents

| Benchmark                       | ops/sec |   Mean |    p99 |    RME | Samples |
| :------------------------------ | ------: | -----: | -----: | -----: | ------: |
| copy 1 page                     |    1.6K |  607us | 1.17ms | ±1.50% |     824 |
| copy 10 pages from 100-page PDF |   341.1 | 2.93ms | 4.53ms | ±1.60% |     171 |
| copy all 100 pages              |   194.7 | 5.14ms | 7.08ms | ±1.37% |      98 |

- **copy 1 page** is 4.83x faster than copy 10 pages from 100-page PDF
- **copy 1 page** is 8.46x faster than copy all 100 pages

### Duplicate pages within same document

| Benchmark                                 | ops/sec |  Mean |   p99 |    RME | Samples |
| :---------------------------------------- | ------: | ----: | ----: | -----: | ------: |
| duplicate all pages (double the document) |    1.6K | 608us | 846us | ±0.57% |     822 |
| duplicate page 0                          |    1.6K | 619us | 941us | ±0.68% |     809 |

- **duplicate all pages (double the document)** is 1.02x faster than duplicate page 0

### Merge PDFs

| Benchmark               | ops/sec |   Mean |     p99 |    RME | Samples |
| :---------------------- | ------: | -----: | ------: | -----: | ------: |
| merge 2 small PDFs      |    1.1K |  947us |  1.25ms | ±0.58% |     528 |
| merge 10 small PDFs     |   193.5 | 5.17ms |  5.74ms | ±0.57% |      97 |
| merge 2 x 100-page PDFs |   103.6 | 9.65ms | 10.10ms | ±0.55% |      52 |

- **merge 2 small PDFs** is 5.45x faster than merge 10 small PDFs
- **merge 2 small PDFs** is 10.18x faster than merge 2 x 100-page PDFs

## Drawing

| Benchmark                           | ops/sec |   Mean |    p99 |    RME | Samples |
| :---------------------------------- | ------: | -----: | -----: | -----: | ------: |
| draw 100 lines                      |    3.0K |  338us |  646us | ±1.06% |   1,482 |
| draw 100 rectangles                 |    2.7K |  368us |  696us | ±1.22% |   1,360 |
| draw 100 circles                    |    1.6K |  610us | 1.18ms | ±1.28% |     820 |
| create 10 pages with mixed content  |    1.1K |  922us | 1.54ms | ±1.26% |     543 |
| draw 100 text lines (standard font) |   979.6 | 1.02ms | 1.64ms | ±1.27% |     490 |

- **draw 100 lines** is 1.09x faster than draw 100 rectangles
- **draw 100 lines** is 1.81x faster than draw 100 circles
- **draw 100 lines** is 2.73x faster than create 10 pages with mixed content
- **draw 100 lines** is 3.02x faster than draw 100 text lines (standard font)

## Forms

| Benchmark         | ops/sec |   Mean |     p99 |    RME | Samples |
| :---------------- | ------: | -----: | ------: | -----: | ------: |
| get form fields   |   529.7 | 1.89ms |  2.97ms | ±1.61% |     265 |
| read field values |   524.2 | 1.91ms |  3.02ms | ±3.46% |     263 |
| flatten form      |   183.7 | 5.44ms | 12.58ms | ±3.00% |      92 |
| fill text fields  |   136.8 | 7.31ms |  9.16ms | ±1.88% |      69 |

- **get form fields** is 1.01x faster than read field values
- **get form fields** is 2.88x faster than flatten form
- **get form fields** is 3.87x faster than fill text fields

## Loading

| Benchmark              | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------- | ------: | ------: | ------: | -----: | ------: |
| load small PDF (888B)  |   30.3K |    33us |    55us | ±0.45% |  15,171 |
| load medium PDF (19KB) |   17.6K |    57us |    72us | ±0.39% |   8,823 |
| load form PDF (116KB)  |    1.1K |   879us |  1.44ms | ±3.05% |     569 |
| load heavy PDF (2.0MB) |    83.8 | 11.93ms | 14.79ms | ±3.11% |      42 |

- **load small PDF (888B)** is 1.72x faster than load medium PDF (19KB)
- **load small PDF (888B)** is 26.68x faster than load form PDF (116KB)
- **load small PDF (888B)** is 361.97x faster than load heavy PDF (2.0MB)

## Saving

| Benchmark                          | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------------------- | ------: | ------: | ------: | -----: | ------: |
| save unmodified (19KB)             |   16.8K |    59us |   110us | ±0.49% |   8,419 |
| incremental save (19KB)            |   10.9K |    92us |   154us | ±0.65% |   5,455 |
| save with modifications (19KB)     |    2.0K |   502us |   860us | ±1.19% |     996 |
| save heavy PDF (2.0MB)             |    79.7 | 12.55ms | 18.32ms | ±2.80% |      40 |
| incremental save heavy PDF (2.0MB) |    69.7 | 14.35ms | 21.57ms | ±4.70% |      35 |

- **save unmodified (19KB)** is 1.54x faster than incremental save (19KB)
- **save unmodified (19KB)** is 8.45x faster than save with modifications (19KB)
- **save unmodified (19KB)** is 211.27x faster than save heavy PDF (2.0MB)
- **save unmodified (19KB)** is 241.61x faster than incremental save heavy PDF (2.0MB)

## Splitting

### Extract single page

| Benchmark                                | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------------------------- | ------: | ------: | ------: | -----: | ------: |
| extractPages (1 page from small PDF)     |    1.7K |   592us |  1.08ms | ±1.29% |     845 |
| extractPages (1 page from 100-page PDF)  |   452.3 |  2.21ms |  3.54ms | ±1.38% |     227 |
| extractPages (1 page from 2000-page PDF) |    29.8 | 33.51ms | 35.20ms | ±1.25% |      15 |

- **extractPages (1 page from small PDF)** is 3.73x faster than extractPages (1 page from 100-page PDF)
- **extractPages (1 page from small PDF)** is 56.60x faster than extractPages (1 page from 2000-page PDF)

### Split into single-page PDFs

| Benchmark                   | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------------------- | ------: | -------: | -------: | -----: | ------: |
| split 100-page PDF (0.1MB)  |    43.1 |  23.20ms |  36.60ms | ±7.99% |      22 |
| split 2000-page PDF (0.9MB) |     2.2 | 450.19ms | 450.19ms | ±0.00% |       1 |

- **split 100-page PDF (0.1MB)** is 19.41x faster than split 2000-page PDF (0.9MB)

### Batch page extraction

| Benchmark                                              | ops/sec |    Mean |     p99 |    RME | Samples |
| :----------------------------------------------------- | ------: | ------: | ------: | -----: | ------: |
| extract first 10 pages from 2000-page PDF              |    29.6 | 33.79ms | 35.03ms | ±1.19% |      15 |
| extract first 100 pages from 2000-page PDF             |    27.2 | 36.71ms | 38.21ms | ±1.12% |      14 |
| extract every 10th page from 2000-page PDF (200 pages) |    24.4 | 40.95ms | 46.30ms | ±3.12% |      13 |

- **extract first 10 pages from 2000-page PDF** is 1.09x faster than extract first 100 pages from 2000-page PDF
- **extract first 10 pages from 2000-page PDF** is 1.21x faster than extract every 10th page from 2000-page PDF (200 pages)

---

_Results are machine-dependent. Use for relative comparison only._
