# موقع Alfa Rack الجديد

- `content/` محتوى المنتجات والأنشطة والمدن والمقالات.
- `src/` الشكل والأدوات التفاعلية.
- `build.mjs` بيبني الموقع.

```
cd site
npm install
node build.mjs
rm -rf ../client && cp -R dist ../client
```

`client/` هو الموقع الجاهز اللي بيتنشر. متعدلش فيه بإيدك.
