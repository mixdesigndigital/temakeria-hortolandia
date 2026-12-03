# Imagens do site

Coloque aqui somente imagens **oficiais ou com autorização de uso**.

```
public/images/
  brand/      logotipo (ex.: logo.svg)
  hero/       foto principal da abertura (ex.: temaki.webp)
  products/   fotos dos produtos (ex.: temaki-salmao-completo.webp)
  og/         imagem de compartilhamento 1200×630 (ex.: og.jpg)
```

Recomendações: WebP ou JPG, 1200 px no lado maior, até ~200 KB por foto,
fundo escuro ou neutro para combinar com o layout. Use o `id` do produto como nome do arquivo.

Depois, referencie o caminho começando por `/images/...` no campo `image` do produto
(`src/data/products.ts`), em `siteConfig.logo` ou em `siteConfig.images.hero`.
