---
'@nathan115210/codemod': minor
---

New `text-inverted-to-on` transform: moves `*-inverted` / `*-fixed` tokens to the `on-*` foregrounds.

- Handles optional chaining, string keys, nested destructuring and default values, and reports every old name it cannot
  rewrite.
- The CLI skips build output and symbolic links, and handles repositories of any size.
