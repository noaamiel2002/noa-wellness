# V2 verification and limits

250 catalog entries preserve the original 177 indices. 241 profiles contain USDA SR Legacy 2018 data. All 21 pescatarian recipes use profiled ingredients. Food totals preserve missing values and source snapshots. Editable menus, shopping aggregation, local care tracking and attributed public-image loading are implemented.

Final recovered release checks: syntax compilation of all 13 loaded scripts; simulated rendering of all 250 food screens and the five main pages in both languages (260 screen renders). These were performed in an isolated JavaScript runtime with DOM/storage stand-ins, not Safari. Earlier development checks included 77 application/cache simulations and 8,194 comparisons of present/missing nutrient fields against original USDA long-format rows with zero differences. The execution environment reset before that earlier test bundle could be saved; those earlier tests should not be treated as a reproducible final-release suite.

Source transport: pinned archive https://github.com/matiasmorant/nutrition/tree/0b235d88512e017a4f78ada4f0e797218a14a7c4/USDA_FoodData_Central_sr_legacy_food . Exact FDC record URLs are attached to profiles. Official documentation: https://fdc.nal.usda.gov/data-documentation/ . USDA data are public domain: https://fdc.nal.usda.gov/api-guide/ . Composition is historical reference data, not a measurement of an actual Israeli product.

Nine entries require exact product labels: Fresh cheese, Basmati rice, Sourdough bread, Whole wheat couscous, Sea bream, Soy yogurt, Oat drink, Seitan, Nori. Unknown values are not zero. Clinical efficacy is not graded per food; the application explicitly separates nutrient-role reasoning from clinical benefit. Recipe nutrition sums ingredients without cooking retention/yield adjustments. Menus are ideas and do not establish daily adequacy.

Still requires real-browser/iPhone verification: layout and touch behavior; installed PWA upgrade; live Commons API/CORS, relevance and complete image coverage; photo/HEIC decoding; actual offline reopening; backup downloads/restoration and storage quotas; manual Shortcuts/Health permissions. Images are freely licensed public search results loaded on demand, not guaranteed individually curated photos for every food or recipe. No direct HealthKit or full XML import is provided.

Personal records remain local; no private photos or medical records were uploaded. Backups are plaintext. No paid service, purchase or subscription was used.
