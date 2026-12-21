# Benchmark Report

> Generated on 2026-12-21 at 14:16:57 UTC
>
> System: linux | AMD EPYC 9V74 80-Core Processor (4 cores) | 16GB RAM | Bun 1.5.0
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
| libpdf          |    48.5 |  20.62ms |  27.42ms | ±5.67% |      25 |
| @cantoo/pdf-lib |     4.7 | 212.37ms | 222.03ms | ±1.34% |      10 |
| pdf-lib         |     4.5 | 222.06ms | 231.04ms | ±1.59% |      10 |

- **libpdf** is 10.30x faster than @cantoo/pdf-lib
- **libpdf** is 10.77x faster than pdf-lib

### Create blank PDF

| Benchmark       | ops/sec |  Mean |    p99 |    RME | Samples |
| :-------------- | ------: | ----: | -----: | -----: | ------: |
| libpdf          |   14.5K |  69us |  263us | ±5.12% |   7,230 |
| @cantoo/pdf-lib |    2.5K | 403us | 2.05ms | ±6.10% |   1,247 |
| pdf-lib         |    2.4K | 424us | 2.13ms | ±6.53% |   1,183 |

- **libpdf** is 5.82x faster than @cantoo/pdf-lib
- **libpdf** is 6.12x faster than pdf-lib

### Add 10 pages

| Benchmark       | ops/sec |  Mean |    p99 |    RME | Samples |
| :-------------- | ------: | ----: | -----: | -----: | ------: |
| libpdf          |    9.1K | 109us |  212us | ±0.92% |   4,572 |
| @cantoo/pdf-lib |    1.8K | 563us | 2.39ms | ±6.24% |     888 |
| pdf-lib         |    1.7K | 606us | 2.54ms | ±7.49% |     826 |

- **libpdf** is 5.15x faster than @cantoo/pdf-lib
- **libpdf** is 5.54x faster than pdf-lib

### Draw 50 rectangles

| Benchmark       | ops/sec |   Mean |     p99 |     RME | Samples |
| :-------------- | ------: | -----: | ------: | ------: | ------: |
| libpdf          |    3.0K |  334us |   689us |  ±1.26% |   1,498 |
| @cantoo/pdf-lib |   641.5 | 1.56ms | 12.17ms | ±11.21% |     321 |
| pdf-lib         |   621.9 | 1.61ms |  7.12ms |  ±9.01% |     311 |

- **libpdf** is 4.67x faster than @cantoo/pdf-lib
- **libpdf** is 4.82x faster than pdf-lib

### Load and save PDF

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |    53.8 |  18.58ms |  23.01ms | ±2.59% |      27 |
| pdf-lib         |     3.0 | 328.26ms | 352.33ms | ±3.64% |      10 |
| @cantoo/pdf-lib |     1.6 | 632.72ms | 651.88ms | ±1.09% |      10 |

- **libpdf** is 17.67x faster than pdf-lib
- **libpdf** is 34.06x faster than @cantoo/pdf-lib

### Load, modify, and save PDF

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| pdf-lib         |     3.1 | 327.10ms | 344.12ms | ±2.16% |      10 |
| libpdf          |     2.9 | 343.31ms | 354.56ms | ±1.02% |      10 |
| @cantoo/pdf-lib |     1.5 | 663.22ms | 731.43ms | ±3.28% |      10 |

- **pdf-lib** is 1.05x faster than libpdf
- **pdf-lib** is 2.03x faster than @cantoo/pdf-lib

### Extract single page from 100-page PDF

| Benchmark       | ops/sec |   Mean |     p99 |    RME | Samples |
| :-------------- | ------: | -----: | ------: | -----: | ------: |
| libpdf          |   276.2 | 3.62ms |  4.86ms | ±1.73% |     139 |
| pdf-lib         |   115.7 | 8.64ms | 13.66ms | ±3.53% |      58 |
| @cantoo/pdf-lib |   107.3 | 9.32ms | 16.10ms | ±4.61% |      54 |

- **libpdf** is 2.39x faster than pdf-lib
- **libpdf** is 2.57x faster than @cantoo/pdf-lib

### Split 100-page PDF into single-page PDFs

| Benchmark       | ops/sec |    Mean |      p99 |     RME | Samples |
| :-------------- | ------: | ------: | -------: | ------: | ------: |
| libpdf          |    27.9 | 35.79ms |  41.11ms |  ±3.07% |      14 |
| pdf-lib         |    11.8 | 85.01ms | 104.24ms | ±19.31% |       6 |
| @cantoo/pdf-lib |    10.9 | 91.78ms | 109.20ms | ±17.23% |       6 |

- **libpdf** is 2.38x faster than pdf-lib
- **libpdf** is 2.56x faster than @cantoo/pdf-lib

### Split 2000-page PDF into single-page PDFs (0.9MB)

| Benchmark       | ops/sec |     Mean |      p99 |    RME | Samples |
| :-------------- | ------: | -------: | -------: | -----: | ------: |
| libpdf          |     1.5 | 682.89ms | 682.89ms | ±0.00% |       1 |
| pdf-lib         |   0.679 |    1.47s |    1.47s | ±0.00% |       1 |
| @cantoo/pdf-lib |   0.635 |    1.58s |    1.58s | ±0.00% |       1 |

- **libpdf** is 2.16x faster than pdf-lib
- **libpdf** is 2.31x faster than @cantoo/pdf-lib

### Copy 10 pages between documents

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |   220.1 |  4.54ms |  7.51ms | ±2.63% |     111 |
| pdf-lib         |    85.3 | 11.72ms | 16.95ms | ±3.64% |      43 |
| @cantoo/pdf-lib |    74.6 | 13.41ms | 19.26ms | ±4.17% |      38 |

- **libpdf** is 2.58x faster than pdf-lib
- **libpdf** is 2.95x faster than @cantoo/pdf-lib

### Merge 2 x 100-page PDFs

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |    67.5 | 14.81ms | 16.70ms | ±1.31% |      34 |
| pdf-lib         |    18.9 | 52.84ms | 56.68ms | ±2.86% |      10 |
| @cantoo/pdf-lib |    15.5 | 64.62ms | 67.82ms | ±3.30% |       8 |

- **libpdf** is 3.57x faster than pdf-lib
- **libpdf** is 4.36x faster than @cantoo/pdf-lib

### Fill FINTRAC form fields

| Benchmark       | ops/sec |    Mean |     p99 |     RME | Samples |
| :-------------- | ------: | ------: | ------: | ------: | ------: |
| libpdf          |    49.4 | 20.23ms | 34.47ms | ±10.41% |      25 |
| pdf-lib         |    35.9 | 27.83ms | 34.66ms |  ±6.36% |      18 |
| @cantoo/pdf-lib |    34.4 | 29.09ms | 36.48ms |  ±6.14% |      18 |

- **libpdf** is 1.38x faster than pdf-lib
- **libpdf** is 1.44x faster than @cantoo/pdf-lib

### Fill and flatten FINTRAC form

| Benchmark       | ops/sec |    Mean |     p99 |    RME | Samples |
| :-------------- | ------: | ------: | ------: | -----: | ------: |
| libpdf          |    64.7 | 15.46ms | 17.76ms | ±2.21% |      33 |
| pdf-lib         |  FAILED |       - |       - |      - |       0 |
| @cantoo/pdf-lib |    31.3 | 31.93ms | 40.69ms | ±6.50% |      16 |

- **libpdf** is 2.07x faster than @cantoo/pdf-lib

## Copying

### Copy pages between documents

| Benchmark                       | ops/sec |   Mean |     p99 |    RME | Samples |
| :------------------------------ | ------: | -----: | ------: | -----: | ------: |
| copy 1 page                     |   985.9 | 1.01ms |  2.03ms | ±2.43% |     493 |
| copy 10 pages from 100-page PDF |   226.6 | 4.41ms |  5.88ms | ±1.81% |     114 |
| copy all 100 pages              |   129.4 | 7.73ms | 11.49ms | ±2.22% |      65 |

- **copy 1 page** is 4.35x faster than copy 10 pages from 100-page PDF
- **copy 1 page** is 7.62x faster than copy all 100 pages

### Duplicate pages within same document

| Benchmark                                 | ops/sec |  Mean |    p99 |    RME | Samples |
| :---------------------------------------- | ------: | ----: | -----: | -----: | ------: |
| duplicate all pages (double the document) |    1.1K | 932us | 1.32ms | ±0.75% |     537 |
| duplicate page 0                          |    1.1K | 949us | 1.52ms | ±1.06% |     527 |

- **duplicate all pages (double the document)** is 1.02x faster than duplicate page 0

### Merge PDFs

| Benchmark               | ops/sec |    Mean |     p99 |    RME | Samples |
| :---------------------- | ------: | ------: | ------: | -----: | ------: |
| merge 2 small PDFs      |   687.8 |  1.45ms |  1.90ms | ±0.79% |     344 |
| merge 10 small PDFs     |   140.4 |  7.12ms |  8.15ms | ±1.04% |      71 |
| merge 2 x 100-page PDFs |    71.3 | 14.02ms | 15.08ms | ±0.96% |      36 |

- **merge 2 small PDFs** is 4.90x faster than merge 10 small PDFs
- **merge 2 small PDFs** is 9.65x faster than merge 2 x 100-page PDFs

## Drawing

| Benchmark                           | ops/sec |   Mean |    p99 |    RME | Samples |
| :---------------------------------- | ------: | -----: | -----: | -----: | ------: |
| draw 100 lines                      |    1.9K |  526us |  895us | ±1.05% |     951 |
| draw 100 rectangles                 |    1.6K |  607us | 1.13ms | ±1.70% |     825 |
| draw 100 circles                    |    1.2K |  811us | 1.52ms | ±1.57% |     617 |
| create 10 pages with mixed content  |   741.0 | 1.35ms | 2.20ms | ±1.33% |     371 |
| draw 100 text lines (standard font) |   643.6 | 1.55ms | 2.53ms | ±1.47% |     322 |

- **draw 100 lines** is 1.15x faster than draw 100 rectangles
- **draw 100 lines** is 1.54x faster than draw 100 circles
- **draw 100 lines** is 2.56x faster than create 10 pages with mixed content
- **draw 100 lines** is 2.95x faster than draw 100 text lines (standard font)

## Forms

| Benchmark         | ops/sec |    Mean |     p99 |    RME | Samples |
| :---------------- | ------: | ------: | ------: | -----: | ------: |
| read field values |   371.9 |  2.69ms |  4.75ms | ±2.86% |     186 |
| get form fields   |   347.8 |  2.87ms |  5.13ms | ±2.81% |     174 |
| flatten form      |   130.8 |  7.64ms |  9.91ms | ±1.66% |      66 |
| fill text fields  |    91.6 | 10.91ms | 15.98ms | ±3.60% |      46 |

- **read field values** is 1.07x faster than get form fields
- **read field values** is 2.84x faster than flatten form
- **read field values** is 4.06x faster than fill text fields

## Loading

| Benchmark              | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------- | ------: | ------: | ------: | -----: | ------: |
| load small PDF (888B)  |   17.7K |    57us |   112us | ±0.90% |   8,846 |
| load medium PDF (19KB) |   11.3K |    88us |   166us | ±0.54% |   5,665 |
| load form PDF (116KB)  |   742.9 |  1.35ms |  2.55ms | ±3.22% |     372 |
| load heavy PDF (2.0MB) |    51.6 | 19.39ms | 30.87ms | ±5.15% |      26 |

- **load small PDF (888B)** is 1.56x faster than load medium PDF (19KB)
- **load small PDF (888B)** is 23.81x faster than load form PDF (116KB)
- **load small PDF (888B)** is 343.04x faster than load heavy PDF (2.0MB)

## Saving

| Benchmark                          | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------------------- | ------: | ------: | ------: | -----: | ------: |
| save unmodified (19KB)             |   10.4K |    96us |   220us | ±1.19% |   5,216 |
| incremental save (19KB)            |    7.2K |   139us |   298us | ±3.37% |   3,602 |
| save with modifications (19KB)     |    1.3K |   746us |  1.35ms | ±1.37% |     671 |
| save heavy PDF (2.0MB)             |    53.6 | 18.65ms | 29.24ms | ±4.88% |      27 |
| incremental save heavy PDF (2.0MB) |    46.5 | 21.53ms | 29.44ms | ±6.13% |      24 |

- **save unmodified (19KB)** is 1.45x faster than incremental save (19KB)
- **save unmodified (19KB)** is 7.78x faster than save with modifications (19KB)
- **save unmodified (19KB)** is 194.53x faster than save heavy PDF (2.0MB)
- **save unmodified (19KB)** is 224.54x faster than incremental save heavy PDF (2.0MB)

## Splitting

### Extract single page

| Benchmark                                | ops/sec |    Mean |     p99 |    RME | Samples |
| :--------------------------------------- | ------: | ------: | ------: | -----: | ------: |
| extractPages (1 page from small PDF)     |    1.0K |   996us |  1.99ms | ±2.54% |     502 |
| extractPages (1 page from 100-page PDF)  |   303.3 |  3.30ms |  5.27ms | ±1.87% |     152 |
| extractPages (1 page from 2000-page PDF) |    19.4 | 51.61ms | 53.42ms | ±2.08% |      10 |

- **extractPages (1 page from small PDF)** is 3.31x faster than extractPages (1 page from 100-page PDF)
- **extractPages (1 page from small PDF)** is 51.81x faster than extractPages (1 page from 2000-page PDF)

### Split into single-page PDFs

| Benchmark                   | ops/sec |     Mean |      p99 |     RME | Samples |
| :-------------------------- | ------: | -------: | -------: | ------: | ------: |
| split 100-page PDF (0.1MB)  |    25.3 |  39.60ms |  71.58ms | ±17.84% |      13 |
| split 2000-page PDF (0.9MB) |     1.5 | 665.23ms | 665.23ms |  ±0.00% |       1 |

- **split 100-page PDF (0.1MB)** is 16.80x faster than split 2000-page PDF (0.9MB)

### Batch page extraction

| Benchmark                                              | ops/sec |    Mean |     p99 |    RME | Samples |
| :----------------------------------------------------- | ------: | ------: | ------: | -----: | ------: |
| extract first 10 pages from 2000-page PDF              |    19.7 | 50.73ms | 54.07ms | ±1.91% |      10 |
| extract first 100 pages from 2000-page PDF             |    17.9 | 55.99ms | 63.32ms | ±4.42% |       9 |
| extract every 10th page from 2000-page PDF (200 pages) |    16.7 | 59.86ms | 62.35ms | ±1.92% |       9 |

- **extract first 10 pages from 2000-page PDF** is 1.10x faster than extract first 100 pages from 2000-page PDF
- **extract first 10 pages from 2000-page PDF** is 1.18x faster than extract every 10th page from 2000-page PDF (200 pages)

---

_Results are machine-dependent. Use for relative comparison only._
