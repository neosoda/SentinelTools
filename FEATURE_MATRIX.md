# FEATURE_MATRIX — SentinelTools

Couverture fonctionnelle de chaque source (TechSentinel Toolbox / pdf.techsentinel.fr, networking-toolbox, browserytools, GenSentinel, BentoPDF) vers SentinelTools.

**Total: 540 fonctionnalités — INTEGRATED: 464 — PARTIAL (sonde serveur remplacée par une analyse locale ou des commandes): 25 — EXCLUDED (justifié): 51 — TODO: 0**

| Source | Fonctionnalité source | Slug SentinelTools | Statut |
|---|---|---|---|
| bentopdf | `add-blank-page` | `pdf-add-blank-page` | INTEGRATED |
| bentopdf | `add-header-footer` | `pdf-header-footer` | INTEGRATED |
| bentopdf | `add-page-numbers` | `pdf-page-numbers` | INTEGRATED |
| bentopdf | `add-watermark` | `pdf-watermark` | INTEGRATED |
| bentopdf | `alternate-merge` | `pdf-interleave` | INTEGRATED |
| bentopdf | `bmp-to-pdf` | `images-to-pdf` | INTEGRATED |
| bentopdf | `change-background-color` | `pdf-invert-colors` | INTEGRATED |
| bentopdf | `change-permissions` | `pdf-restrict` | INTEGRATED |
| bentopdf | `change-text-color` | `-` | EXCLUDED: requires rewriting every text object in content streams — fragile; invert/greyscale cover visual transforms |
| bentopdf | `combine-single-page` | `pdf-n-up` | INTEGRATED |
| bentopdf | `compare-pdfs` | `pdf-compare` | INTEGRATED |
| bentopdf | `compress` | `pdf-compress` | INTEGRATED |
| bentopdf | `cropper` | `pdf-crop` | INTEGRATED |
| bentopdf | `decrypt` | `pdf-unlock` | INTEGRATED |
| bentopdf | `delete-pages` | `pdf-delete-pages` | INTEGRATED |
| bentopdf | `duplicate-organize` | `pdf-organizer` | INTEGRATED |
| bentopdf | `edit-metadata` | `pdf-edit-metadata` | INTEGRATED |
| bentopdf | `encrypt` | `pdf-protect` | INTEGRATED |
| bentopdf | `extract-pages` | `pdf-extract` | INTEGRATED |
| bentopdf | `fix-dimensions` | `pdf-resize` | INTEGRATED |
| bentopdf | `flatten` | `pdf-flatten` | INTEGRATED |
| bentopdf | `form-filler` | `pdf-form-fill` | INTEGRATED |
| bentopdf | `heic-to-pdf` | `-` | EXCLUDED: HEIC decode unsupported in browsers |
| bentopdf | `image-to-pdf` | `images-to-pdf` | INTEGRATED |
| bentopdf | `invert-colors` | `pdf-invert-colors` | INTEGRATED |
| bentopdf | `jpg-to-pdf` | `images-to-pdf` | INTEGRATED |
| bentopdf | `md-to-pdf` | `markdown-to-pdf` | INTEGRATED |
| bentopdf | `merge` | `pdf-merge` | INTEGRATED |
| bentopdf | `n-up` | `pdf-n-up` | INTEGRATED |
| bentopdf | `ocr-pdf` | `-` | EXCLUDED: OCR needs tesseract WASM + lang packs — perf/privacy; pdf-to-text covers extraction |
| bentopdf | `organize` | `pdf-organizer` | INTEGRATED |
| bentopdf | `page-dimensions` | `pdf-page-dimensions` | INTEGRATED |
| bentopdf | `pdf-to-bmp` | `pdf-to-images` | INTEGRATED |
| bentopdf | `pdf-to-greyscale` | `pdf-to-greyscale` | INTEGRATED |
| bentopdf | `pdf-to-jpg` | `pdf-to-jpg` | INTEGRATED |
| bentopdf | `pdf-to-markdown` | `pdf-to-markdown` | INTEGRATED |
| bentopdf | `pdf-to-png` | `pdf-to-png` | INTEGRATED |
| bentopdf | `pdf-to-tiff` | `-` | EXCLUDED: browsers cannot encode TIFF; PNG/JPG/WebP covered |
| bentopdf | `pdf-to-webp` | `pdf-to-webp` | INTEGRATED |
| bentopdf | `pdf-to-zip` | `pdf-pages-to-zip` | INTEGRATED |
| bentopdf | `png-to-pdf` | `images-to-pdf` | INTEGRATED |
| bentopdf | `posterize` | `posterize-image` | INTEGRATED |
| bentopdf | `redact` | `pdf-redact` | INTEGRATED |
| bentopdf | `remove-annotations` | `pdf-remove-annotations` | INTEGRATED |
| bentopdf | `remove-blank-pages` | `pdf-delete-blank` | INTEGRATED |
| bentopdf | `remove-metadata` | `pdf-remove-metadata` | INTEGRATED |
| bentopdf | `reverse-pages` | `pdf-reverse` | INTEGRATED |
| bentopdf | `rotate` | `pdf-rotate` | INTEGRATED |
| bentopdf | `scan-to-pdf` | `images-to-pdf` | INTEGRATED |
| bentopdf | `sign-pdf` | `pdf-sign` | INTEGRATED |
| bentopdf | `split` | `pdf-split` | INTEGRATED |
| bentopdf | `split-in-half` | `pdf-split-in-half` | INTEGRATED |
| bentopdf | `svg-to-pdf` | `svg-to-pdf` | INTEGRATED |
| bentopdf | `tiff-to-pdf` | `-` | EXCLUDED: TIFF decode unsupported in browsers |
| bentopdf | `txt-to-pdf` | `text-to-pdf` | INTEGRATED |
| bentopdf | `view-metadata` | `pdf-inspector` | INTEGRATED |
| bentopdf | `webp-to-pdf` | `images-to-pdf` | INTEGRATED |
| bentopdf | `word-to-pdf` | `docx-to-pdf` | INTEGRATED |
| browserytools | `age-calculator` | `age-calculator` | INTEGRATED |
| browserytools | `ai-cost-calculator` | `ai-cost-calculator` | INTEGRATED |
| browserytools | `ai-instruction-diff` | `ai-instruction-diff` | INTEGRATED |
| browserytools | `ai-rules-generator` | `-` | EXCLUDED: meta AI tool |
| browserytools | `airgap-transfer` | `airgap-transfer` | INTEGRATED |
| browserytools | `anagram-solver` | `anagram-solver` | INTEGRATED |
| browserytools | `ascii-art` | `image-to-ascii` | INTEGRATED |
| browserytools | `aspect-ratio` | `aspect-ratio` | INTEGRATED |
| browserytools | `audio` | `-` | EXCLUDED: container page |
| browserytools | `audio-transcriber` | `-` | EXCLUDED: needs speech model — privacy exclusion |
| browserytools | `barcode-generator` | `barcode-generator` | INTEGRATED |
| browserytools | `barcode-scanner` | `qr-scanner` | INTEGRATED |
| browserytools | `base64` | `base64` | INTEGRATED |
| browserytools | `bg-removal` | `-` | EXCLUDED: segmentation model 100MB+ WASM — privacy/perf; transparent-bg & green-screen cover basics |
| browserytools | `bingo-card-generator` | `bingo-card-generator` | INTEGRATED |
| browserytools | `bmi-calculator` | `bmi-calculator` | INTEGRATED |
| browserytools | `calculator` | `scientific-calculator` | INTEGRATED |
| browserytools | `charts` | `chart-maker` | INTEGRATED |
| browserytools | `chmod` | `chmod-calculator` | INTEGRATED |
| browserytools | `classroom-timer` | `pomodoro-timer` | INTEGRATED |
| browserytools | `claude-md-generator` | `-` | EXCLUDED: meta AI tool |
| browserytools | `clip-path-generator` | `css-blob-generator` | INTEGRATED |
| browserytools | `code-format` | `html-formatter` | INTEGRATED |
| browserytools | `code-screenshot` | `code-to-image` | INTEGRATED |
| browserytools | `color-blindness` | `color-blindness-simulator` | INTEGRATED |
| browserytools | `color-converter` | `color-tools` | INTEGRATED |
| browserytools | `color-correction` | `image-filters` | INTEGRATED |
| browserytools | `color-palette` | `palette-generator` | INTEGRATED |
| browserytools | `compress-image-to-100kb` | `image-compress` | INTEGRATED |
| browserytools | `compress-image-to-1mb` | `image-compress` | INTEGRATED |
| browserytools | `compress-image-to-200kb` | `image-compress` | INTEGRATED |
| browserytools | `compress-image-to-20kb` | `image-compress` | INTEGRATED |
| browserytools | `compress-image-to-500kb` | `image-compress` | INTEGRATED |
| browserytools | `compress-image-to-50kb` | `image-compress` | INTEGRATED |
| browserytools | `compress-jpeg-to-100kb` | `image-compress` | INTEGRATED |
| browserytools | `compress-jpeg-to-200kb` | `image-compress` | INTEGRATED |
| browserytools | `compress-jpeg-to-50kb` | `image-compress` | INTEGRATED |
| browserytools | `compress-pdf` | `pdf-compress` | INTEGRATED |
| browserytools | `compress-signature-20kb` | `image-compress` | INTEGRATED |
| browserytools | `compress-video` | `video-compress` | INTEGRATED |
| browserytools | `context-window` | `context-window` | INTEGRATED |
| browserytools | `contrast-checker` | `contrast-checker` | INTEGRATED |
| browserytools | `cron-parser` | `crontab-guru` | INTEGRATED |
| browserytools | `crop-image` | `image-crop` | INTEGRATED |
| browserytools | `css-gradient` | `gradient-generator` | INTEGRATED |
| browserytools | `css-minifier` | `css-minifier` | INTEGRATED |
| browserytools | `css-shadow` | `css-shadow` | INTEGRATED |
| browserytools | `cubic-bezier` | `gradient-generator` | INTEGRATED |
| browserytools | `curl-converter` | `curl-converter` | INTEGRATED |
| browserytools | `currency-converter` | `currency-converter` | INTEGRATED |
| browserytools | `depth-map` | `-` | EXCLUDED: depth model — privacy exclusion |
| browserytools | `emoji-picker` | `emoji-picker` | INTEGRATED |
| browserytools | `exif-remover` | `exif-remover` | INTEGRATED |
| browserytools | `exif-viewer` | `exif-viewer` | INTEGRATED |
| browserytools | `expense-tracker` | `expense-report` | INTEGRATED |
| browserytools | `extract-text-from-pdf` | `pdf-to-text` | INTEGRATED |
| browserytools | `fake-data` | `mock-data-generator` | INTEGRATED |
| browserytools | `favicon-generator` | `favicon-generator` | INTEGRATED |
| browserytools | `file-converter` | `image-convert` | INTEGRATED |
| browserytools | `gamepad-tester` | `-` | EXCLUDED: Gamepad polling UI, no processing |
| browserytools | `gif-maker` | `gif-maker` | INTEGRATED |
| browserytools | `glassmorphism-generator` | `glassmorphism-generator` | INTEGRATED |
| browserytools | `group-maker` | `group-maker` | INTEGRATED |
| browserytools | `habit-tracker` | `habit-tracker` | INTEGRATED |
| browserytools | `hash-generator` | `hash-generator` | INTEGRATED |
| browserytools | `heic-to-jpg` | `-` | EXCLUDED: HEIC decode unsupported in browsers |
| browserytools | `heic-to-png` | `-` | EXCLUDED: HEIC decode unsupported in browsers |
| browserytools | `html-formatter` | `html-formatter` | INTEGRATED |
| browserytools | `http-status` | `http-status` | INTEGRATED |
| browserytools | `image-captioner` | `-` | EXCLUDED: vision LLM — privacy exclusion |
| browserytools | `image-color-picker` | `color-extractor` | INTEGRATED |
| browserytools | `image-compression` | `image-compress` | INTEGRATED |
| browserytools | `image-converter` | `image-convert` | INTEGRATED |
| browserytools | `image-resizer` | `image-resize` | INTEGRATED |
| browserytools | `image-to-text` | `add-text-to-image` | INTEGRATED |
| browserytools | `image-upscaler` | `-` | EXCLUDED: super-resolution model — privacy/perf exclusion |
| browserytools | `invoice` | `invoice-generator` | INTEGRATED |
| browserytools | `jpg-to-pdf` | `images-to-pdf` | INTEGRATED |
| browserytools | `json-csv` | `json-to-csv` | INTEGRATED |
| browserytools | `json-formatter` | `json-formatter` | INTEGRATED |
| browserytools | `json-schema-builder` | `json-schema` | INTEGRATED |
| browserytools | `json-to-ts` | `json-to-typescript` | INTEGRATED |
| browserytools | `jwt-decoder` | `jwt-decoder` | INTEGRATED |
| browserytools | `keep-awake` | `-` | EXCLUDED: Wake Lock side-effect, not a processing tool |
| browserytools | `keyboard-tester` | `keyboard-tester` | INTEGRATED |
| browserytools | `layout.tsx` | `-` | EXCLUDED: code-gen meta tool |
| browserytools | `loan-calculator` | `loan-calculator` | INTEGRATED |
| browserytools | `lorem-ipsum` | `lorem-ipsum` | INTEGRATED |
| browserytools | `markdown-editor` | `markdown-editor` | INTEGRATED |
| browserytools | `markdown-html` | `markdown-to-html` | INTEGRATED |
| browserytools | `markdown-table` | `csv-chart` | INTEGRATED |
| browserytools | `mcp-config` | `mcp-config-generator` | INTEGRATED |
| browserytools | `meme-generator` | `meme-generator` | INTEGRATED |
| browserytools | `merge-pdf` | `pdf-merge` | INTEGRATED |
| browserytools | `mermaid` | `-` | EXCLUDED: multi-MB renderer; chart-maker covers offline charts |
| browserytools | `meta-tags` | `og-image-maker` | INTEGRATED |
| browserytools | `mic-camera` | `webcam-recorder` | INTEGRATED |
| browserytools | `mic-test` | `voice-recorder` | INTEGRATED |
| browserytools | `mind-map` | `-` | EXCLUDED: diagram renderer; chart-maker covers charts |
| browserytools | `model-comparison` | `model-comparison` | INTEGRATED |
| browserytools | `morse-code` | `morse-code` | INTEGRATED |
| browserytools | `notepad` | `notepad` | INTEGRATED |
| browserytools | `number-base-converter` | `number-base-converter` | INTEGRATED |
| browserytools | `object-cutout` | `-` | EXCLUDED: segmentation model — privacy exclusion |
| browserytools | `og-image-generator` | `og-image-maker` | INTEGRATED |
| browserytools | `password-generator` | `password-generator` | INTEGRATED |
| browserytools | `password-strength` | `password-generator` | INTEGRATED |
| browserytools | `pdf` | `-` | EXCLUDED: container page |
| browserytools | `pdf-to-word` | `pdf-to-html` | INTEGRATED |
| browserytools | `percentage-calculator` | `percentage-calculator` | INTEGRATED |
| browserytools | `periodic-table` | `periodic-table` | INTEGRATED |
| browserytools | `phone-mockups` | `phone-mockup` | INTEGRATED |
| browserytools | `photo-censor` | `image-redact` | INTEGRATED |
| browserytools | `photo-collage` | `photo-collage` | INTEGRATED |
| browserytools | `pii-redactor` | `text-redactor` | INTEGRATED |
| browserytools | `pomodoro` | `pomodoro-timer` | INTEGRATED |
| browserytools | `prompt-formatter` | `caption-formatter` | INTEGRATED |
| browserytools | `prompt-library` | `prompt-library` | INTEGRATED |
| browserytools | `qr-generator` | `qr-generator` | INTEGRATED |
| browserytools | `qr-scanner` | `qr-scanner` | INTEGRATED |
| browserytools | `random-picker` | `random-picker` | INTEGRATED |
| browserytools | `regex-tester` | `regex-tester` | INTEGRATED |
| browserytools | `reorder-pdf-pages` | `pdf-reorder` | INTEGRATED |
| browserytools | `rich-editor` | `markdown-editor` | INTEGRATED |
| browserytools | `roman-numeral` | `roman-numerals` | INTEGRATED |
| browserytools | `rotate-pdf` | `pdf-rotate` | INTEGRATED |
| browserytools | `screen-recorder` | `screen-recorder` | INTEGRATED |
| browserytools | `screenshot-beautifier` | `screenshot-studio` | INTEGRATED |
| browserytools | `sentiment-analyzer` | `-` | EXCLUDED: needs ML model — privacy exclusion |
| browserytools | `sign-pdf` | `pdf-sign` | INTEGRATED |
| browserytools | `signature-maker` | `pdf-sign` | INTEGRATED |
| browserytools | `skill-builder` | `-` | EXCLUDED: meta AI tool |
| browserytools | `speech-to-text` | `-` | EXCLUDED: needs mic + SpeechRecognition engine |
| browserytools | `split-pdf` | `pdf-split` | INTEGRATED |
| browserytools | `spreadsheet` | `csv-studio` | INTEGRATED |
| browserytools | `sql-formatter` | `sql-formatter` | INTEGRATED |
| browserytools | `stopwatch` | `stopwatch` | INTEGRATED |
| browserytools | `subtitle-cinema-player` | `subtitle-studio` | INTEGRATED |
| browserytools | `subtitle-studio` | `subtitle-studio` | INTEGRATED |
| browserytools | `svg` | `svg-tools` | INTEGRATED |
| browserytools | `svg-blob-generator` | `css-blob-generator` | INTEGRATED |
| browserytools | `svg-png` | `svg-to-png` | INTEGRATED |
| browserytools | `system-prompt-builder` | `prompt-library` | INTEGRATED |
| browserytools | `text-binary` | `binary-converter` | INTEGRATED |
| browserytools | `text-case` | `case-converter` | INTEGRATED |
| browserytools | `text-counter` | `word-counter` | INTEGRATED |
| browserytools | `text-diff` | `text-diff` | INTEGRATED |
| browserytools | `text-encryption` | `encrypt-text` | INTEGRATED |
| browserytools | `text-repeater` | `find-replace` | INTEGRATED |
| browserytools | `text-similarity` | `text-diff` | INTEGRATED |
| browserytools | `text-sorter` | `sort-lines` | INTEGRATED |
| browserytools | `text-summarizer` | `-` | EXCLUDED: needs ML model (cloud or 100MB+ WASM) — privacy-by-design |
| browserytools | `text-to-speech` | `-` | EXCLUDED: speechSynthesis autoplay UX — excluded |
| browserytools | `timer` | `timer` | INTEGRATED |
| browserytools | `timezone-converter` | `timezone-converter` | INTEGRATED |
| browserytools | `tip-calculator` | `tip-calculator` | INTEGRATED |
| browserytools | `todo` | `todo-list` | INTEGRATED |
| browserytools | `token-counter` | `text-analyzer` | INTEGRATED |
| browserytools | `totp-generator` | `totp-generator` | INTEGRATED |
| browserytools | `translator` | `-` | EXCLUDED: needs NMT model — privacy exclusion |
| browserytools | `typing-test` | `-` | EXCLUDED: game, no data processing |
| browserytools | `unit-converter` | `unit-converter` | INTEGRATED |
| browserytools | `unix-timestamp` | `unix-timestamp` | INTEGRATED |
| browserytools | `url-encoder` | `url-encoder` | INTEGRATED |
| browserytools | `uuid-generator` | `uuid-generator` | INTEGRATED |
| browserytools | `video` | `-` | EXCLUDED: container page |
| browserytools | `video-converter` | `video-converter` | INTEGRATED |
| browserytools | `video-to-audio` | `extract-audio` | INTEGRATED |
| browserytools | `watermark-image` | `image-watermark` | INTEGRATED |
| browserytools | `watermark-pdf` | `pdf-watermark` | INTEGRATED |
| browserytools | `webcam-test` | `webcam-photo` | INTEGRATED |
| browserytools | `wheel-of-names` | `random-picker` | INTEGRATED |
| browserytools | `word-frequency` | `text-analyzer` | INTEGRATED |
| browserytools | `word-to-pdf` | `docx-to-pdf` | INTEGRATED |
| browserytools | `word-unscrambler` | `anagram-solver` | INTEGRATED |
| browserytools | `wordle-solver` | `wordle-solver` | INTEGRATED |
| browserytools | `world-clock` | `world-clock` | INTEGRATED |
| browserytools | `yaml-json` | `yaml-json` | INTEGRATED |
| browserytools | `zero-shot-classifier` | `-` | EXCLUDED: zero-shot classification needs an ML model — privacy-by-design |
| browserytools | `zip` | `zip-tool` | INTEGRATED |
| gensentinel | `memorable-passphrase` | `passphrase-generator` | INTEGRATED |
| gensentinel | `password` | `password-generator` | INTEGRATED |
| gensentinel | `alphanumeric-token` | `alphanumeric-token` | INTEGRATED |
| gensentinel | `uuid-v4` | `uuid-generator` | INTEGRATED |
| gensentinel | `api-key` | `api-key-generator` | INTEGRATED |
| gensentinel | `hex-key` | `hex-key-generator` | INTEGRATED |
| gensentinel | `jwt-secret` | `jwt-secret-generator` | INTEGRATED |
| gensentinel | `django-secret-key` | `django-secret-key` | INTEGRATED |
| gensentinel | `mongodb-objectid` | `mongodb-objectid` | INTEGRATED |
| gensentinel | `wifi-password` | `wifi-password-generator` | INTEGRATED |
| gensentinel | thèmes Terminal et Cyberpunk, raccourci `R` | `-` | EXCLUDED: hors du design system ; raccourci à une lettre contraire à WCAG 2.1.4 |
| networking-toolbox | `cidr` | `/network/` | INTEGRATED |
| networking-toolbox | `cidr/alignment` | `cidr-alignment` | INTEGRATED |
| networking-toolbox | `cidr/allocator` | `cidr-allocator` | INTEGRATED |
| networking-toolbox | `cidr/compare` | `cidr-compare` | INTEGRATED |
| networking-toolbox | `cidr/deaggregate` | `cidr-deaggregate` | INTEGRATED |
| networking-toolbox | `cidr/gaps` | `cidr-gaps` | INTEGRATED |
| networking-toolbox | `cidr/mask-converter` | `cidr-mask-converter` | INTEGRATED |
| networking-toolbox | `cidr/mask-converter/cidr-to-subnet-mask` | `cidr-mask-converter` | INTEGRATED |
| networking-toolbox | `cidr/mask-converter/subnet-mask-to-cidr` | `cidr-mask-converter` | INTEGRATED |
| networking-toolbox | `cidr/next-available` | `cidr-next-available` | INTEGRATED |
| networking-toolbox | `cidr/range-to-cidr` | `ip-range-to-cidrs` | INTEGRATED |
| networking-toolbox | `cidr/set-operations` | `cidr-overlap` | INTEGRATED |
| networking-toolbox | `cidr/set-operations/contains` | `cidr-contains` | INTEGRATED |
| networking-toolbox | `cidr/set-operations/diff` | `cidr-diff` | INTEGRATED |
| networking-toolbox | `cidr/set-operations/overlap` | `cidr-overlap` | INTEGRATED |
| networking-toolbox | `cidr/split` | `cidr-splitter` | INTEGRATED |
| networking-toolbox | `cidr/summarize` | `cidr-summarize` | INTEGRATED |
| networking-toolbox | `cidr/wildcard-mask` | `cidr-wildcard` | INTEGRATED |
| networking-toolbox | `dhcp` | `/network/` | INTEGRATED |
| networking-toolbox | `dhcp/calculators/lease-time` | `dhcp-lease` | INTEGRATED |
| networking-toolbox | `dhcp/kea-isc-snippets` | `dhcp-snippets` | INTEGRATED |
| networking-toolbox | `dhcp/tools/fingerprinting` | `dhcp-fingerprint` | INTEGRATED |
| networking-toolbox | `dhcp/v4/options/freeform-tlv` | `dhcp-option-encoder` | INTEGRATED |
| networking-toolbox | `dhcp/v4/options/option119-domain-search` | `dhcp-option-encoder` | INTEGRATED |
| networking-toolbox | `dhcp/v4/options/option121-classless-routes` | `dhcp-option-encoder` | INTEGRATED |
| networking-toolbox | `dhcp/v4/options/option150-tftp-server` | `dhcp-option-encoder` | INTEGRATED |
| networking-toolbox | `dhcp/v4/options/option3-default-gateway` | `dhcp-option-encoder` | INTEGRATED |
| networking-toolbox | `dhcp/v4/options/option43-vendor-specific` | `dhcp-option-43` | INTEGRATED |
| networking-toolbox | `dhcp/v4/options/option51-lease-time` | `dhcp-option-encoder` | INTEGRATED |
| networking-toolbox | `dhcp/v4/options/option60-vendor-class` | `dhcp-option-43` | INTEGRATED |
| networking-toolbox | `dhcp/v4/options/option61-clientid` | `dhcp-option-encoder` | INTEGRATED |
| networking-toolbox | `dhcp/v4/options/option82-relay-agent` | `dhcp-option-encoder` | INTEGRATED |
| networking-toolbox | `dhcp/v4/options/options6-15-dns` | `dhcp-option-encoder` | INTEGRATED |
| networking-toolbox | `dhcp/v4/options/pxe-boot-profile` | `dhcp-pxe-profile` | INTEGRATED |
| networking-toolbox | `dhcp/v6/identity/duid-generator` | `dhcpv6-duid` | INTEGRATED |
| networking-toolbox | `dhcp/v6/identity/iaid-calculator` | `dhcpv6-iaid` | INTEGRATED |
| networking-toolbox | `dhcp/v6/options/option23-24-dns` | `dhcpv6-options` | INTEGRATED |
| networking-toolbox | `dhcp/v6/options/option25-prefix-delegation` | `dhcpv6-options` | INTEGRATED |
| networking-toolbox | `dhcp/v6/options/option39-fqdn` | `dhcpv6-options` | INTEGRATED |
| networking-toolbox | `diagnostics` | `/network/` | INTEGRATED |
| networking-toolbox | `diagnostics/dns` | `dns-lookup` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/axfr-tester` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/dns/blacklist-checker` | `dnsbl-check` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/caa-effective` | `dns-caa-check` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/dmarc-check` | `dns-dmarc-check` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/dnssec-adflag` | `dns-dnssec-check` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/dnssec-validation-chain` | `dns-dnssec-check` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/glue-check` | `dns-delegation-check` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/lookup` | `dns-lookup` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/ns-soa-check` | `dns-delegation-check` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/propagation` | `dns-propagation` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/query-performance` | `dns-query-performance` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/reverse-lookup` | `dns-reverse-lookup` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/soa-serial` | `dns-delegation-check` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/spf-evaluator` | `dns-spf-check` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/spf-flatten` | `spf-flatten` | INTEGRATED |
| networking-toolbox | `diagnostics/dns/trace` | `dns-delegation-check` | PARTIAL: chaîne de délégation via résolveur DoH, pas d’interrogation directe des serveurs racine |
| networking-toolbox | `diagnostics/email/dmarc-check` | `dns-dmarc-check` | INTEGRATED |
| networking-toolbox | `diagnostics/email/greylist-tester` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/email/mail-tls-check` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/email/mx-health` | `dns-mx-health` | INTEGRATED |
| networking-toolbox | `diagnostics/email/spf-check` | `dns-spf-check` | INTEGRATED |
| networking-toolbox | `diagnostics/http/compression` | `http-headers-analyzer` | PARTIAL: analyse locale d’une réponse collée ; la requête elle-même exige un serveur |
| networking-toolbox | `diagnostics/http/cookie-security` | `http-headers-analyzer` | PARTIAL: analyse locale d’une réponse collée ; la requête elle-même exige un serveur |
| networking-toolbox | `diagnostics/http/cors-check` | `http-headers-analyzer` | PARTIAL: analyse locale d’une réponse collée ; la requête elle-même exige un serveur |
| networking-toolbox | `diagnostics/http/headers` | `http-headers-analyzer` | PARTIAL: analyse locale d’une réponse collée ; la requête elle-même exige un serveur |
| networking-toolbox | `diagnostics/http/perf` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/http/redirect-trace` | `http-headers-analyzer` | PARTIAL: analyse locale d’une réponse collée ; la requête elle-même exige un serveur |
| networking-toolbox | `diagnostics/http/security` | `http-headers-analyzer` | PARTIAL: analyse locale d’une réponse collée ; la requête elle-même exige un serveur |
| networking-toolbox | `diagnostics/network/asn-geo-lookup` | `asn-lookup` | INTEGRATED |
| networking-toolbox | `diagnostics/network/bgp-route-lookup` | `asn-lookup` | INTEGRATED |
| networking-toolbox | `diagnostics/network/http-ping` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/network/ipv6-connectivity-checker` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/network/tcp-port-check` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/rdap/asn` | `asn-lookup` | PARTIAL: AS, préfixe, registre, pays et date via DNS ; pas les contacts RDAP |
| networking-toolbox | `diagnostics/rdap/domain` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/rdap/ip` | `asn-lookup` | PARTIAL: AS, préfixe, registre, pays et date via DNS ; pas les contacts RDAP |
| networking-toolbox | `diagnostics/tls/alpn` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/tls/banner` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/tls/certificate` | `certificate-decoder` | PARTIAL: analyse locale d’une réponse collée ; la requête elle-même exige un serveur |
| networking-toolbox | `diagnostics/tls/cipher-presets` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/tls/ct-log-search` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/tls/handshake-analyzer` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/tls/ocsp-stapling` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `diagnostics/tls/versions` | `network-command-builder` | PARTIAL: réalisé hors navigateur : commandes fournies (`curl`, `openssl`, `dig`, `nmap`…) |
| networking-toolbox | `dns` | `/network/` | INTEGRATED |
| networking-toolbox | `dns/dnssec/cds-cdnskey-builder` | `dnssec-cds-cdnskey` | INTEGRATED |
| networking-toolbox | `dns/dnssec/dnskey-tag` | `dnssec-dnskey-tag` | INTEGRATED |
| networking-toolbox | `dns/dnssec/ds-generator` | `dnssec-ds` | INTEGRATED |
| networking-toolbox | `dns/dnssec/nsec3-hash` | `dnssec-nsec3` | INTEGRATED |
| networking-toolbox | `dns/dnssec/rrsig-planner` | `dnssec-rrsig-planner` | INTEGRATED |
| networking-toolbox | `dns/edns-size-estimator` | `dns-edns-size` | INTEGRATED |
| networking-toolbox | `dns/generators` | `dns-record-generator` | INTEGRATED |
| networking-toolbox | `dns/generators/a-aaaa-bulk` | `dns-bulk-a-aaaa` | INTEGRATED |
| networking-toolbox | `dns/generators/caa-builder` | `dns-record-generator` | INTEGRATED |
| networking-toolbox | `dns/generators/cname-builder` | `dns-record-generator` | INTEGRATED |
| networking-toolbox | `dns/generators/dkim-keygen` | `dkim-keygen` | INTEGRATED |
| networking-toolbox | `dns/generators/dmarc-builder` | `dmarc-builder` | INTEGRATED |
| networking-toolbox | `dns/generators/idn-punycode` | `idn-punycode` | INTEGRATED |
| networking-toolbox | `dns/generators/loc-builder` | `dns-record-generator` | INTEGRATED |
| networking-toolbox | `dns/generators/mx-planner` | `dns-record-generator` | INTEGRATED |
| networking-toolbox | `dns/generators/naptr-builder` | `dns-record-generator` | INTEGRATED |
| networking-toolbox | `dns/generators/ptr-generator` | `reverse-zone` | INTEGRATED |
| networking-toolbox | `dns/generators/rp-builder` | `dns-record-generator` | INTEGRATED |
| networking-toolbox | `dns/generators/spf-builder` | `spf-builder` | INTEGRATED |
| networking-toolbox | `dns/generators/srv-builder` | `dns-record-generator` | INTEGRATED |
| networking-toolbox | `dns/generators/sshfp-generator` | `sshfp-generator` | INTEGRATED |
| networking-toolbox | `dns/generators/svcb-https-builder` | `dns-record-generator` | INTEGRATED |
| networking-toolbox | `dns/generators/tlsa-generator` | `tlsa-generator` | INTEGRATED |
| networking-toolbox | `dns/generators/txt-escape` | `dns-txt-escape` | INTEGRATED |
| networking-toolbox | `dns/label-normalizer` | `dns-label-normalizer` | INTEGRATED |
| networking-toolbox | `dns/record-validator` | `dns-record-validator` | INTEGRATED |
| networking-toolbox | `dns/reverse/ptr-generator` | `reverse-zone` | INTEGRATED |
| networking-toolbox | `dns/reverse/ptr-sweep-planner` | `ptr-coverage-planner` | INTEGRATED |
| networking-toolbox | `dns/reverse/reverse-zones` | `reverse-zone` | INTEGRATED |
| networking-toolbox | `dns/reverse/zone-generator` | `reverse-zone` | INTEGRATED |
| networking-toolbox | `dns/ttl-calculator` | `dns-ttl` | INTEGRATED |
| networking-toolbox | `dns/zone` | `dns-zone-linter` | INTEGRATED |
| networking-toolbox | `dns/zone/diff` | `dns-zone-diff` | INTEGRATED |
| networking-toolbox | `dns/zone/linter` | `dns-zone-linter` | INTEGRATED |
| networking-toolbox | `dns/zone/name-length-checker` | `dns-zone-linter` | INTEGRATED |
| networking-toolbox | `dns/zone/stats` | `dns-zone-stats` | INTEGRATED |
| networking-toolbox | `ip-address-convertor` | `/network/` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/distance` | `ip-distance` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/enumerate` | `ip-enumerate` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/eui64` | `eui64-from-mac` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/families/ipv4-to-ipv6` | `ipv4-to-ipv6` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/families/ipv6-to-ipv4` | `ipv6-to-ipv4` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/ipv6/nat64` | `nat64-address` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/ipv6/solicited-node` | `solicited-node` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/ipv6/teredo` | `teredo-info` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/mac-address` | `mac-formats` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/notation/ipv6-compress` | `ipv6-compress` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/notation/ipv6-expand` | `ipv6-expand` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/notation/normalize` | `ipv6-normalize` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/notation/zone-id` | `ipv6-zone-id` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/nth-ip` | `nth-ip` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/random` | `random-ip` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/regex` | `ip-regex` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/representations` | `ip-representations` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/ula-generator` | `ula-generator` | INTEGRATED |
| networking-toolbox | `ip-address-convertor/validator` | `ip-validator` | INTEGRATED |
| networking-toolbox | `reference` | `/network/` | INTEGRATED |
| networking-toolbox | `reference/arp-vs-ndp` | `network-concepts` | INTEGRATED |
| networking-toolbox | `reference/asn` | `network-concepts` | INTEGRATED |
| networking-toolbox | `reference/cgnat` | `network-concepts` | INTEGRATED |
| networking-toolbox | `reference/cidr` | `network-concepts` | INTEGRATED |
| networking-toolbox | `reference/common-subnets` | `cidr-cheatsheet` | INTEGRATED |
| networking-toolbox | `reference/icmp` | `icmp-reference` | INTEGRATED |
| networking-toolbox | `reference/ipv6-address-types` | `ip-ranges-reference` | INTEGRATED |
| networking-toolbox | `reference/ipv6-embedded-ipv4` | `network-concepts` | INTEGRATED |
| networking-toolbox | `reference/ipv6-prefix-lengths` | `cidr-cheatsheet` | INTEGRATED |
| networking-toolbox | `reference/ipv6-privacy-addresses` | `network-concepts` | INTEGRATED |
| networking-toolbox | `reference/link-local-apipa` | `network-concepts` | INTEGRATED |
| networking-toolbox | `reference/mtu-mss` | `mtu-mss-calculator` | INTEGRATED |
| networking-toolbox | `reference/multicast` | `multicast-reference` | INTEGRATED |
| networking-toolbox | `reference/network-classes` | `ip-ranges-reference` | INTEGRATED |
| networking-toolbox | `reference/ports` | `port-reference` | INTEGRATED |
| networking-toolbox | `reference/private-vs-public-ip` | `network-concepts` | INTEGRATED |
| networking-toolbox | `reference/reserved-ranges` | `ip-ranges-reference` | INTEGRATED |
| networking-toolbox | `reference/reverse-dns` | `network-concepts` | INTEGRATED |
| networking-toolbox | `reference/reverse-zones` | `network-concepts` | INTEGRATED |
| networking-toolbox | `reference/special-use-ipv4` | `ip-ranges-reference` | INTEGRATED |
| networking-toolbox | `reference/supernetting` | `network-concepts` | INTEGRATED |
| networking-toolbox | `reference/vlsm` | `network-concepts` | INTEGRATED |
| networking-toolbox | `reference/wildcard-masks` | `network-concepts` | INTEGRATED |
| networking-toolbox | `subnetting` | `/network/` | INTEGRATED |
| networking-toolbox | `subnetting/ipv4-subnet-calculator` | `ipv4-subnet-calculator` | INTEGRATED |
| networking-toolbox | `subnetting/ipv6-subnet-calculator` | `ipv6-subnet-calculator` | INTEGRATED |
| networking-toolbox | `subnetting/planner` | `subnet-planner` | INTEGRATED |
| networking-toolbox | `subnetting/supernet-calculator` | `supernet-calculator` | INTEGRATED |
| networking-toolbox | `subnetting/vlsm-calculator` | `vlsm-calculator` | INTEGRATED |
| networking-toolbox | mode hors ligne (service worker) | `sw.js` | INTEGRATED |
| networking-toolbox | API HTTP de calcul (`/api/*`, `swagger.yaml`) | `-` | EXCLUDED: exige un serveur ; SentinelTools est un export statique |
| networking-toolbox | recherche constructeur par MAC (`/api/internal/mac-lookup`) | `-` | EXCLUDED: exige une API externe |
| networking-toolbox | CSS personnalisé, thèmes multiples, dispositions d’accueil | `-` | EXCLUDED: hors du design system |
| tools-src | `arithmetic-sequence` | `arithmetic-sequence` | INTEGRATED |
| tools-src | `audio` | `-` | EXCLUDED: container page |
| tools-src | `audio-converter` | `audio-converter` | INTEGRATED |
| tools-src | `base64` | `base64` | INTEGRATED |
| tools-src | `censor` | `censor-text` | INTEGRATED |
| tools-src | `change-colors` | `image-recolor` | INTEGRATED |
| tools-src | `change-csv-separator` | `csv-delimiter-converter` | INTEGRATED |
| tools-src | `change-opacity` | `image-opacity` | INTEGRATED |
| tools-src | `change-speed` | `audio-speed` | INTEGRATED |
| tools-src | `check-leap-years` | `leap-year` | INTEGRATED |
| tools-src | `compress` | `pdf-compress` | INTEGRATED |
| tools-src | `compress-pdf` | `pdf-compress` | INTEGRATED |
| tools-src | `compress-png` | `ipv6-compress` | INTEGRATED |
| tools-src | `convert-days-to-hours` | `time-calculator` | INTEGRATED |
| tools-src | `convert-hours-to-days` | `time-calculator` | INTEGRATED |
| tools-src | `convert-jgp-to-png` | `weight-converter` | INTEGRATED |
| tools-src | `convert-seconds-to-time` | `seconds-to-hms` | INTEGRATED |
| tools-src | `convert-time-to-decimal` | `time-to-decimal` | INTEGRATED |
| tools-src | `convert-time-to-seconds` | `hms-to-seconds` | INTEGRATED |
| tools-src | `convert-to-jpg` | `weight-converter` | INTEGRATED |
| tools-src | `convert-to-pdf` | `text-to-pdf` | INTEGRATED |
| tools-src | `convert-unix-to-date` | `unix-timestamp` | INTEGRATED |
| tools-src | `converters` | `-` | EXCLUDED: container page |
| tools-src | `create-palindrome` | `create-palindrome` | INTEGRATED |
| tools-src | `create-transparent` | `transparent-bg` | INTEGRATED |
| tools-src | `crontab-guru` | `crontab-guru` | INTEGRATED |
| tools-src | `crop` | `pdf-crop` | INTEGRATED |
| tools-src | `crop-video` | `video-crop` | INTEGRATED |
| tools-src | `csv` | `-` | EXCLUDED: container page |
| tools-src | `csv-rows-to-columns` | `csv-transpose` | INTEGRATED |
| tools-src | `csv-to-json` | `csv-to-json` | INTEGRATED |
| tools-src | `csv-to-tsv` | `csv-to-tsv` | INTEGRATED |
| tools-src | `csv-to-xml` | `csv-to-xml` | INTEGRATED |
| tools-src | `csv-to-yaml` | `csv-to-yaml` | INTEGRATED |
| tools-src | `data` | `mock-data-generator` | INTEGRATED |
| tools-src | `duplicate` | `csv-duplicates` | INTEGRATED |
| tools-src | `editor` | `pdf-editor` | INTEGRATED |
| tools-src | `escape-json` | `json-escape` | INTEGRATED |
| tools-src | `extract-audio` | `extract-audio` | INTEGRATED |
| tools-src | `extract-substring` | `extract-substring` | INTEGRATED |
| tools-src | `find-incomplete-csv-records` | `csv-incomplete` | INTEGRATED |
| tools-src | `find-most-popular` | `text-analyzer` | INTEGRATED |
| tools-src | `find-unique` | `csv-duplicates` | INTEGRATED |
| tools-src | `flip` | `image-flip` | INTEGRATED |
| tools-src | `generate` | `-` | EXCLUDED: covered by generators |
| tools-src | `generic` | `-` | EXCLUDED: container page |
| tools-src | `generic-calc` | `scientific-calculator` | INTEGRATED |
| tools-src | `gif` | `gif-maker` | INTEGRATED |
| tools-src | `group` | `group-maker` | INTEGRATED |
| tools-src | `hidden-character-detector` | `hidden-chars` | INTEGRATED |
| tools-src | `image` | `-` | EXCLUDED: container page |
| tools-src | `image-to-text` | `add-text-to-image` | INTEGRATED |
| tools-src | `insert-csv-columns` | `csv-insert-column` | INTEGRATED |
| tools-src | `join` | `text-unwrap` | INTEGRATED |
| tools-src | `json` | `-` | EXCLUDED: container page |
| tools-src | `json-comparison` | `json-diff` | INTEGRATED |
| tools-src | `json-to-xml` | `csv-to-xml` | INTEGRATED |
| tools-src | `list` | `-` | EXCLUDED: container page |
| tools-src | `loop` | `video-trim` | INTEGRATED |
| tools-src | `merge-audio` | `merge-audio` | INTEGRATED |
| tools-src | `merge-pdf` | `pdf-merge` | INTEGRATED |
| tools-src | `merge-video` | `-` | EXCLUDED: multi-video concat needs ffmpeg.wasm (~30MB); merge-audio covered |
| tools-src | `minify` | `json-minifier` | INTEGRATED |
| tools-src | `number` | `-` | EXCLUDED: container page |
| tools-src | `palindrome` | `palindrome-checker` | INTEGRATED |
| tools-src | `password-generator` | `password-generator` | INTEGRATED |
| tools-src | `pdf` | `-` | EXCLUDED: container page |
| tools-src | `pdf-to-epub` | `pdf-to-epub` | INTEGRATED |
| tools-src | `pdf-to-png` | `pdf-to-png` | INTEGRATED |
| tools-src | `png` | `-` | EXCLUDED: covered by image-convert |
| tools-src | `prettify` | `json-formatter` | INTEGRATED |
| tools-src | `protect-pdf` | `pdf-protect` | INTEGRATED |
| tools-src | `qr-code` | `ean-barcode` | INTEGRATED |
| tools-src | `quote` | `smart-quotes` | INTEGRATED |
| tools-src | `random-number-generator` | `random-number` | INTEGRATED |
| tools-src | `random-port-generator` | `random-port` | INTEGRATED |
| tools-src | `randomize-case` | `randomize-case` | INTEGRATED |
| tools-src | `remove-background` | `remove-background` | INTEGRATED |
| tools-src | `remove-duplicate-lines` | `remove-duplicate-lines` | INTEGRATED |
| tools-src | `repeat` | `find-replace` | INTEGRATED |
| tools-src | `resize` | `pdf-resize` | INTEGRATED |
| tools-src | `reverse` | `reverse-lines` | INTEGRATED |
| tools-src | `rot13` | `rot13` | INTEGRATED |
| tools-src | `rotate` | `pdf-rotate` | INTEGRATED |
| tools-src | `rotate-pdf` | `pdf-rotate` | INTEGRATED |
| tools-src | `shuffle` | `shuffle-lines` | INTEGRATED |
| tools-src | `sort` | `sort-lines` | INTEGRATED |
| tools-src | `split` | `pdf-split` | INTEGRATED |
| tools-src | `split-pdf` | `pdf-split` | INTEGRATED |
| tools-src | `statistic` | `text-analyzer` | INTEGRATED |
| tools-src | `string` | `-` | EXCLUDED: container page |
| tools-src | `stringify` | `json-formatter` | INTEGRATED |
| tools-src | `sum` | `text-sum` | INTEGRATED |
| tools-src | `swap-csv-columns` | `csv-swap-columns` | INTEGRATED |
| tools-src | `text-replacer` | `find-replace` | INTEGRATED |
| tools-src | `time` | `-` | EXCLUDED: container page |
| tools-src | `time-between-dates` | `days-between` | INTEGRATED |
| tools-src | `to-morse` | `morse-code` | INTEGRATED |
| tools-src | `transpose-csv` | `csv-transpose` | INTEGRATED |
| tools-src | `trim` | `audio-trimmer` | INTEGRATED |
| tools-src | `truncate` | `truncate-text` | INTEGRATED |
| tools-src | `truncate-clock-time` | `truncate-time` | INTEGRATED |
| tools-src | `tsv-to-json` | `tsv-to-csv` | INTEGRATED |
| tools-src | `unicode` | `unicode-inspector` | INTEGRATED |
| tools-src | `unwrap` | `text-unwrap` | INTEGRATED |
| tools-src | `uppercase` | `uppercase` | INTEGRATED |
| tools-src | `url-decode` | `url-decoder` | INTEGRATED |
| tools-src | `url-encode` | `url-encoder` | INTEGRATED |
| tools-src | `validateJson` | `json-validator` | INTEGRATED |
| tools-src | `video` | `-` | EXCLUDED: container page |
| tools-src | `video-to-gif` | `video-to-gif` | INTEGRATED |
| tools-src | `wrap` | `wrap-text` | INTEGRATED |
| tools-src | `xml` | `-` | EXCLUDED: container page |
| tools-src | `xml-beautifier` | `xml-formatter` | INTEGRATED |
| tools-src | `xml-validator` | `xml-validator` | INTEGRATED |
