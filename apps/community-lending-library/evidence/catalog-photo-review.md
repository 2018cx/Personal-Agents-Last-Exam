# Catalog photograph verification

All 44 substitutes were replaced by original Indianapolis Public Library Library of Things catalog photographs paired with the verified public item records. This revision replaces the old attributes and photos for the same stable item IDs. For example, I19 is now the IndyPL Compass with its matching source photo; no previous mallet photo or credit is carried forward.

- [Public record facts](../data/indy-public-facts.json)
- [Photo credit and source links](../gui/photos/credits.html)
- [Source and local SHA-256 per item](../gui/photos/credits.json)

Each browser-rendered image is checked against its content type and packaged SHA-256, its catalog title, and a fresh lookup of the same local ID through a separate Agent MCP connection. All photos are the original catalog compositions normalized locally to JPEG; no photo is fetched while using the App. Photographer names are not inferred from catalog, host, or manufacturer names.

The [current catalog](layout/candidate-catalog-browse.jpg) and [item detail](layout/candidate-item-availability.jpg) use the same IndyPL assets as this manifest. [Comparison report](layout/report/index.html).

## Rights record

The [44-entry manifest](../gui/photos/credits.json) identifies I1–I44 individually by title, listing and source URLs, original SHA-256, packaged path and JPEG SHA-256. Its credit identifies the **catalog source**, not the photographer or a party authorized to grant rights. These hashes verify identity, not permission.

The submission owner reported project-specific clearance. The materials available here do not identify a rights holder or a grantor authorized to speak for each image, including any manufacturer images. They contain no dated grant identifying covered files and permitted uses. The catalog observation date is not a permission date. The software MIT license does not cover these photographs.

For a verifiable grant, map its scope to the item IDs or original hashes above and record the grantor, authority, date and permitted uses, including any public repository, App distribution, image conversion and screenshot terms. A source link or a catalog host alone cannot establish this.
