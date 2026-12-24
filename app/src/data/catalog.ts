import { FR_TOOLS } from '@/lib/i18n.fr';

// Auto-generated complete catalog of all 703 tools and 14 categories.

export type CategoryId =
  | 'images'
  | 'pdf'
  | 'data'
  | 'developer'
  | 'text'
  | 'design'
  | 'career'
  | 'files'
  | 'utilities'
  | 'business'
  | 'social'
  | 'security'
  | 'media'
  | 'network';

export interface CategoryMeta {
  id: CategoryId;
  index: string;
  label: string;
  heading: string;
  description: string;
  colorVar: string;
  bgHex: string;
  bannerBg: string;
  count: number;
  sidebarQuick: string[];
  featuredSlugs: string[];
  popularSlugs: string[];
  toolSlugs: string[];
  isCareer?: boolean;
}

export interface ToolDef {
  slug: string;
  name: string;
  desc: string;
  primaryCategory: CategoryId;
  categories: CategoryId[];
}

export const CATEGORIES: CategoryMeta[] = [
  {
    "id": "images",
    "index": "01",
    "label": "Images",
    "heading": "Image tools",
    "description": "Edit, convert, optimize and transform images locally.",
    "colorVar": "--blue",
    "bgHex": "#a9b5ef",
    "bannerBg": "#e4e7f6",
    "sidebarQuick": [
      "photo-editor",
      "screenshot-studio",
      "image-compress"
    ],
    "count": 103,
    "featuredSlugs": [
      "photo-editor",
      "screenshot-studio",
      "image-compress"
    ],
    "popularSlugs": [
      "image-convert",
      "image-resize",
      "pdf-to-images",
      "remove-metadata",
      "images-to-pdf"
    ],
    "toolSlugs": [
      "photo-editor",
      "screenshot-studio",
      "image-compress",
      "image-convert",
      "image-resize",
      "pdf-to-images",
      "remove-metadata",
      "images-to-pdf",
      "image-crop",
      "image-rotate",
      "image-metadata",
      "image-optimizer",
      "batch-resize",
      "batch-convert",
      "batch-compress",
      "image-redact",
      "image-pixelate",
      "image-split",
      "image-combine",
      "contact-sheet",
      "color-extractor",
      "image-palette",
      "image-dimensions",
      "image-compare",
      "image-watermark",
      "image-filters",
      "image-effects",
      "grayscale-image",
      "sepia-filter",
      "invert-image",
      "duotone-generator",
      "posterize-image",
      "threshold-image",
      "emboss-image",
      "edge-detection",
      "photo-to-sketch",
      "halftone-generator",
      "pixel-art-maker",
      "colorize-image",
      "vignette-effect",
      "film-grain",
      "blur-image",
      "sharpen-image",
      "gamma-correction",
      "hue-shift",
      "solarize-image",
      "image-color-blindness",
      "image-viewer",
      "image-transform",
      "image-flip",
      "batch-rotate",
      "batch-crop",
      "image-border",
      "rounded-corners",
      "circle-crop",
      "screenshot-stitch-vertical",
      "screenshot-stitch-horizontal",
      "browser-mockup",
      "macos-window-frame",
      "windows-window-frame",
      "phone-mockup",
      "laptop-mockup",
      "jpg-to-png",
      "png-to-jpg",
      "jpg-to-webp",
      "png-to-webp",
      "webp-to-jpg",
      "webp-to-png",
      "avif-to-jpg",
      "avif-to-png",
      "bmp-to-png",
      "gif-to-png",
      "gif-maker",
      "favicon-generator",
      "text-favicon",
      "image-to-ico",
      "app-icon-generator",
      "remove-background",
      "remove-white-background",
      "signature-extractor",
      "green-screen-remover",
      "meme-generator",
      "add-caption",
      "add-text-to-image",
      "image-to-ascii",
      "sprite-sheet-generator",
      "placeholder-image",
      "image-to-base64",
      "batch-images",
      "pdf-images",
      "svg-to-png",
      "color-blindness-simulator",
      "background-generator",
      "mesh-gradient-generator",
      "pattern-generator",
      "noise-texture-generator",
      "css-pattern-generator",
      "gif-frames",
      "webcam-photo",
      "image-opacity",
      "image-recolor",
      "transparent-bg",
      "photo-collage"
    ]
  },
  {
    "id": "pdf",
    "index": "02",
    "label": "PDF",
    "heading": "PDF tools",
    "description": "Work with PDFs privately. Merge, split, organize, sign and convert.",
    "colorVar": "--coral",
    "bgHex": "#f3b1a8",
    "bannerBg": "#fae7e0",
    "sidebarQuick": [
      "pdf-editor",
      "pdf-studio",
      "pdf-compress",
      "pdf-merge"
    ],
    "count": 73,
    "featuredSlugs": [
      "pdf-editor",
      "pdf-studio",
      "pdf-compress"
    ],
    "popularSlugs": [
      "pdf-split",
      "pdf-unlock",
      "pdf-to-images",
      "pdf-redact",
      "images-to-pdf"
    ],
    "toolSlugs": [
      "pdf-editor",
      "pdf-studio",
      "pdf-compress",
      "pdf-split",
      "pdf-unlock",
      "pdf-to-images",
      "pdf-redact",
      "images-to-pdf",
      "pdf-viewer",
      "pdf-merge",
      "pdf-extract",
      "pdf-delete-pages",
      "pdf-reorder",
      "pdf-rotate",
      "pdf-duplicate",
      "pdf-reverse",
      "pdf-organizer",
      "pdf-annotate",
      "pdf-sign",
      "pdf-to-text",
      "pdf-inspector",
      "pdf-remove-metadata",
      "pdf-size-analyzer",
      "pdf-watermark",
      "pdf-page-numbers",
      "pdf-images",
      "pdf-screenshot",
      "pdf-delete-blank",
      "pdf-compare",
      "pdf-header-footer",
      "pdf-add-date",
      "pdf-bates",
      "pdf-flatten",
      "pdf-structure",
      "pdf-page-counter",
      "pdf-page-dimensions",
      "pdf-version",
      "pdf-fonts",
      "pdf-attachments",
      "pdf-color-space",
      "text-to-pdf",
      "markdown-to-pdf",
      "docx-to-pdf",
      "pptx-to-pdf",
      "html-to-pdf",
      "pdf-word-counter",
      "pdf-to-html",
      "pdf-presentation",
      "pdf-to-webp",
      "pdf-to-jpg",
      "pdf-to-png",
      "pdf-extract-odd-even",
      "pdf-protect",
      "pdf-change-password",
      "pdf-restrict",
      "pdf-n-up",
      "pdf-booklet",
      "pdf-crop",
      "pdf-resize",
      "pdf-margins",
      "pdf-interleave",
      "latex-editor",
      "pdf-add-blank-page",
      "pdf-edit-metadata",
      "pdf-form-fill",
      "pdf-invert-colors",
      "pdf-to-greyscale",
      "pdf-remove-annotations",
      "pdf-split-in-half",
      "pdf-pages-to-zip",
      "pdf-to-epub",
      "pdf-to-markdown",
      "svg-to-pdf"
    ]
  },
  {
    "id": "data",
    "index": "03",
    "label": "Data",
    "heading": "Data tools",
    "description": "Explore, clean, chart and convert CSV and JSON.",
    "colorVar": "--acid",
    "bgHex": "#d6ecaa",
    "bannerBg": "#eef6df",
    "sidebarQuick": [
      "csv-studio",
      "json-studio"
    ],
    "count": 45,
    "featuredSlugs": [
      "csv-studio",
      "json-studio"
    ],
    "popularSlugs": [
      "json-formatter",
      "mock-data-generator"
    ],
    "toolSlugs": [
      "csv-studio",
      "json-studio",
      "json-formatter",
      "mock-data-generator",
      "csv-analyzer",
      "csv-cleaner",
      "csv-chart",
      "csv-duplicates",
      "csv-missing",
      "csv-split-column",
      "csv-merge-columns",
      "csv-sort-filter",
      "csv-to-json",
      "json-to-csv",
      "json-validator",
      "json-viewer",
      "json-schema",
      "json-diff",
      "tsv-to-csv",
      "csv-to-tsv",
      "csv-delimiter-converter",
      "csv-validator",
      "csv-formatter",
      "statistics-calculator",
      "standard-deviation",
      "percentile-calculator",
      "yaml-json",
      "json-minifier",
      "json-sort-keys",
      "json-flatten",
      "json-unflatten",
      "json-escape",
      "json-unescape",
      "json-path",
      "json-to-typescript",
      "csv-to-sql",
      "json-to-sql",
      "mock-csv",
      "csv-transpose",
      "csv-to-xml",
      "csv-to-yaml",
      "csv-insert-column",
      "csv-swap-columns",
      "csv-incomplete",
      "chart-maker"
    ]
  },
  {
    "id": "developer",
    "index": "04",
    "label": "Developer",
    "heading": "Developer tools",
    "description": "Formatters, encoders, decoders, generators and references.",
    "colorVar": "--lavender",
    "bgHex": "#d2c9f0",
    "bannerBg": "#eeebf9",
    "sidebarQuick": [
      "regex-tester",
      "diff-checker",
      "jwt-decoder"
    ],
    "count": 139,
    "featuredSlugs": [
      "regex-tester",
      "diff-checker",
      "jwt-decoder"
    ],
    "popularSlugs": [
      "json-formatter",
      "uuid-generator",
      "base64",
      "timestamp-converter",
      "color-tools",
      "mock-data-generator",
      "contrast-checker",
      "url-cleaner"
    ],
    "toolSlugs": [
      "regex-tester",
      "diff-checker",
      "jwt-decoder",
      "json-formatter",
      "uuid-generator",
      "base64",
      "timestamp-converter",
      "color-tools",
      "mock-data-generator",
      "contrast-checker",
      "url-cleaner",
      "regex-library",
      "base64-decode",
      "url-encoder",
      "url-decoder",
      "html-entities",
      "html-decode",
      "hash-generator",
      "nanoid-generator",
      "sql-formatter",
      "sql-minifier",
      "yaml-formatter",
      "yaml-json",
      "xml-formatter",
      "xml-validator",
      "cron-helper",
      "http-status",
      "mime-lookup",
      "user-agent",
      "browser-info",
      "keyboard-tester",
      "hex-encoder",
      "hex-decoder",
      "binary-converter",
      "ascii-converter",
      "octal-converter",
      "unicode-converter",
      "code-point-converter",
      "base32-encoder",
      "rot13",
      "morse-code",
      "unicode-inspector",
      "json-minifier",
      "json-sort-keys",
      "json-flatten",
      "json-unflatten",
      "json-escape",
      "json-unescape",
      "json-path",
      "json-to-typescript",
      "url-parser",
      "utm-cleaner",
      "query-string-builder",
      "query-string-parser",
      "utm-builder",
      "http-client",
      "curl-converter",
      "curl-generator",
      "fetch-generator",
      "axios-generator",
      "httpie-generator",
      "http-headers-reference",
      "git-commands",
      "ascii-table",
      "gitignore-generator",
      "conventional-commit",
      "git-branch-name",
      "semver-calculator",
      "semver-parser",
      "github-url-parser",
      "csv-to-sql",
      "json-to-sql",
      "sql-insert-generator",
      "sql-in-clause",
      "mock-json",
      "mock-csv",
      "html-formatter",
      "html-minifier",
      "css-formatter",
      "css-minifier",
      "html-playground",
      "css-playground",
      "javascript-playground",
      "regex-escape",
      "regex-splitter",
      "regex-match-extractor",
      "jwt-generator",
      "ipv4-subnet-calculator",
      "cidr-splitter",
      "ip-range-to-cidrs",
      "ipv6-subnet-calculator",
      "ip-representations",
      "chmod-calculator",
      "code-to-image",
      "favicon-generator",
      "app-icon-generator",
      "sprite-sheet-generator",
      "placeholder-image",
      "image-to-base64",
      "html-to-pdf",
      "json-studio",
      "json-validator",
      "json-viewer",
      "json-schema",
      "json-diff",
      "unix-timestamp",
      "camel-case",
      "pascal-case",
      "snake-case",
      "kebab-case",
      "slug-generator",
      "whitespace-visualizer",
      "constant-case",
      "dot-case",
      "path-case",
      "lowercase",
      "uppercase",
      "title-case",
      "sentence-case",
      "clamp-generator",
      "hex-viewer",
      "px-to-rem",
      "viewport-calculator",
      "grid-calculator",
      "golden-ratio",
      "number-base-converter",
      "random-string",
      "hex-key-generator",
      "file-hash",
      "totp-generator",
      "key-pair-generator",
      "ssh-key-generator",
      "rsa-key-generator",
      "og-image-maker",
      "crontab-guru",
      "mcp-config-generator",
      "context-window",
      "model-comparison",
      "airgap-transfer"
    ]
  },
  {
    "id": "text",
    "index": "05",
    "label": "Text",
    "heading": "Text tools",
    "description": "Write, clean, count and transform text.",
    "colorVar": "--yellow",
    "bgHex": "#f6dc84",
    "bannerBg": "#fbf3d6",
    "sidebarQuick": [
      "markdown-editor",
      "latex-editor",
      "text-cleaner"
    ],
    "count": 83,
    "featuredSlugs": [
      "markdown-editor",
      "latex-editor",
      "text-cleaner"
    ],
    "popularSlugs": [
      "word-counter",
      "case-converter"
    ],
    "toolSlugs": [
      "markdown-editor",
      "latex-editor",
      "text-cleaner",
      "word-counter",
      "case-converter",
      "markdown-preview",
      "text-analyzer",
      "character-counter",
      "reading-time",
      "remove-duplicate-lines",
      "sort-lines",
      "reverse-lines",
      "remove-empty-lines",
      "extract-urls",
      "extract-emails",
      "extract-hashtags",
      "extract-mentions",
      "camel-case",
      "pascal-case",
      "snake-case",
      "kebab-case",
      "slug-generator",
      "lorem-ipsum",
      "text-diff",
      "find-replace",
      "line-numbers",
      "whitespace-visualizer",
      "markdown-to-html",
      "html-to-markdown",
      "markdown-toc",
      "markdown-link-extractor",
      "markdown-formatter",
      "duplicate-word-finder",
      "repeated-phrase-finder",
      "shuffle-lines",
      "trim-whitespace",
      "remove-extra-spaces",
      "strip-html-tags",
      "smart-quotes",
      "extract-numbers",
      "extract-phone-numbers",
      "constant-case",
      "dot-case",
      "path-case",
      "lowercase",
      "uppercase",
      "title-case",
      "sentence-case",
      "sentence-counter",
      "paragraph-counter",
      "line-counter",
      "markdown-diff",
      "fancy-text-generator",
      "bold-text-generator",
      "italic-text-generator",
      "cursive-text-generator",
      "strikethrough-text",
      "upside-down-text",
      "small-caps-text",
      "bubble-text",
      "fancy-to-plain-text",
      "image-to-ascii",
      "pdf-to-text",
      "text-to-pdf",
      "markdown-to-pdf",
      "unicode-inspector",
      "text-redactor",
      "encrypt-text",
      "decrypt-text",
      "extract-substring",
      "hidden-chars",
      "palindrome-checker",
      "create-palindrome",
      "randomize-case",
      "censor-text",
      "text-unwrap",
      "wrap-text",
      "truncate-text",
      "text-sum",
      "anagram-solver",
      "emoji-picker",
      "prompt-library",
      "ai-instruction-diff"
    ]
  },
  {
    "id": "design",
    "index": "06",
    "label": "Design",
    "heading": "Design tools",
    "description": "Color, gradients, CSS, SVG and typography.",
    "colorVar": "--pink",
    "bgHex": "#f2c0d6",
    "bannerBg": "#f9e9f0",
    "sidebarQuick": [
      "color-tools",
      "gradient-generator",
      "svg-tools"
    ],
    "count": 45,
    "featuredSlugs": [
      "color-tools",
      "gradient-generator",
      "svg-tools"
    ],
    "popularSlugs": [
      "contrast-checker"
    ],
    "toolSlugs": [
      "color-tools",
      "gradient-generator",
      "svg-tools",
      "contrast-checker",
      "palette-generator",
      "css-shadow",
      "border-radius",
      "type-scale",
      "font-pairing",
      "font-inspector",
      "svg-optimizer",
      "svg-to-png",
      "svg-inspector",
      "spacing-calculator",
      "text-shadow-generator",
      "glassmorphism-generator",
      "neumorphism-generator",
      "neo-brutalism-generator",
      "css-button-generator",
      "css-blob-generator",
      "css-noise-generator",
      "clamp-generator",
      "responsive-font-calculator",
      "color-blindness-simulator",
      "background-generator",
      "mesh-gradient-generator",
      "pattern-generator",
      "noise-texture-generator",
      "css-pattern-generator",
      "px-to-rem",
      "viewport-calculator",
      "grid-calculator",
      "golden-ratio",
      "color-extractor",
      "image-palette",
      "favicon-generator",
      "text-favicon",
      "sprite-sheet-generator",
      "placeholder-image",
      "css-formatter",
      "css-playground",
      "code-to-image",
      "lorem-ipsum",
      "aspect-ratio",
      "dpi-calculator"
    ]
  },
  {
    "id": "career",
    "index": "00",
    "label": "Career",
    "heading": "Career",
    "description": "Opportunities and tools to grow your career.",
    "colorVar": "--blue",
    "bgHex": "#93c5fd",
    "bannerBg": "#e4eefa",
    "sidebarQuick": [

    ],
    "isCareer": true,
    "count": 1,
    "featuredSlugs": [

    ],
    "popularSlugs": [

    ],
    "toolSlugs": [

    ]
  },
  {
    "id": "files",
    "index": "07",
    "label": "Files",
    "heading": "File tools",
    "description": "Inspect, archive, rename, compare and analyze files.",
    "colorVar": "--mint",
    "bgHex": "#aee3c6",
    "bannerBg": "#e3f5eb",
    "sidebarQuick": [
      "file-inspector",
      "zip-tool",
      "zip-create"
    ],
    "count": 17,
    "featuredSlugs": [
      "file-inspector",
      "zip-tool"
    ],
    "popularSlugs": [

    ],
    "toolSlugs": [
      "file-inspector",
      "zip-tool",
      "batch-images",
      "zip-create",
      "file-type-detector",
      "file-size-analyzer",
      "batch-rename",
      "duplicate-files",
      "file-compare",
      "folder-inspector",
      "zip-browser",
      "hex-viewer",
      "contact-sheet",
      "mime-lookup",
      "file-hash",
      "encrypt-file",
      "decrypt-file"
    ]
  },
  {
    "id": "utilities",
    "index": "08",
    "label": "Utilities",
    "heading": "Utilities",
    "description": "Unit converters and everyday calculators.",
    "colorVar": "--orange",
    "bgHex": "#f4c79a",
    "bannerBg": "#faf0e4",
    "sidebarQuick": [
      "scientific-calculator-pro",
      "unit-converter",
      "qr-generator"
    ],
    "count": 107,
    "featuredSlugs": [
      "scientific-calculator-pro",
      "unit-converter",
      "compound-interest"
    ],
    "popularSlugs": [
      "timestamp-converter"
    ],
    "toolSlugs": [
      "scientific-calculator-pro",
      "unit-converter",
      "compound-interest",
      "timestamp-converter",
      "unix-timestamp",
      "aspect-ratio",
      "length-converter",
      "weight-converter",
      "temperature-converter",
      "speed-converter",
      "area-converter",
      "volume-converter",
      "bytes-converter",
      "percentage-calculator",
      "percentage-change",
      "ratio-calculator",
      "cagr-calculator",
      "loan-calculator",
      "emi-calculator",
      "discount-calculator",
      "tip-calculator",
      "time-calculator",
      "date-difference",
      "timezone-converter",
      "dpi-calculator",
      "resolution-calculator",
      "scientific-calculator",
      "simple-interest",
      "sip-calculator",
      "inflation-calculator",
      "savings-goal",
      "rule-of-72",
      "unit-price",
      "vat-calculator",
      "average-calculator",
      "weighted-average",
      "prime-checker",
      "gcd-lcm",
      "factorial-calculator",
      "exponent-calculator",
      "logarithm-calculator",
      "modulo-calculator",
      "quadratic-solver",
      "fraction-calculator",
      "split-bill",
      "proportion-calculator",
      "mortgage-calculator",
      "world-clock",
      "qr-generator",
      "wifi-qr",
      "vcard-qr",
      "qr-scanner",
      "barcode-generator",
      "ean-barcode",
      "upc-barcode",
      "week-number",
      "iso-8601-formatter",
      "relative-time",
      "countdown-timer",
      "duration-calculator",
      "working-days",
      "add-days",
      "random-number",
      "random-color",
      "random-name",
      "random-picker",
      "dice-roller",
      "number-base-converter",
      "roman-numerals",
      "number-to-words",
      "amount-in-words",
      "stopwatch",
      "timer",
      "pomodoro-timer",
      "bmi-calculator",
      "calorie-calculator",
      "age-calculator",
      "fuel-cost-calculator",
      "electricity-cost-calculator",
      "pace-calculator",
      "statistics-calculator",
      "px-to-rem",
      "viewport-calculator",
      "grid-calculator",
      "golden-ratio",
      "tone-generator",
      "noise-generator",
      "metronome",
      "salary-calculator",
      "roi-calculator",
      "freelance-rate-calculator",
      "arithmetic-sequence",
      "random-port",
      "leap-year",
      "seconds-to-hms",
      "hms-to-seconds",
      "time-to-decimal",
      "decimal-to-time",
      "truncate-time",
      "days-between",
      "currency-converter",
      "wordle-solver",
      "group-maker",
      "bingo-card-generator",
      "periodic-table",
      "notepad",
      "todo-list"
    ]
  },
  {
    "id": "business",
    "index": "09",
    "label": "Business",
    "heading": "Business tools",
    "description": "Invoices, receipts, quotes and the numbers behind a business.",
    "colorVar": "--tan",
    "bgHex": "#e0c7aa",
    "bannerBg": "#f5ede4",
    "sidebarQuick": [
      "invoice-generator",
      "receipt-generator",
      "quote-generator"
    ],
    "count": 34,
    "featuredSlugs": [
      "invoice-generator",
      "receipt-generator",
      "quote-generator"
    ],
    "popularSlugs": [
      "qr-generator"
    ],
    "toolSlugs": [
      "invoice-generator",
      "receipt-generator",
      "quote-generator",
      "qr-generator",
      "bill-generator",
      "expense-report",
      "packing-slip",
      "profit-margin",
      "markup-calculator",
      "break-even-calculator",
      "revenue-calculator",
      "commission-calculator",
      "salary-calculator",
      "roi-calculator",
      "roas-calculator",
      "conversion-rate",
      "ctr-calculator",
      "cpm-calculator",
      "cpc-calculator",
      "invoice-hours",
      "purchase-order",
      "proforma-invoice",
      "credit-note",
      "freelance-rate-calculator",
      "signature-extractor",
      "utm-builder",
      "simple-interest",
      "vat-calculator",
      "mortgage-calculator",
      "vcard-qr",
      "barcode-generator",
      "amount-in-words",
      "ai-cost-calculator",
      "habit-tracker"
    ]
  },
  {
    "id": "social",
    "index": "10",
    "label": "Social",
    "heading": "Social media tools",
    "description": "Post images, captions, hashtags and character limits for every platform.",
    "colorVar": "--rose",
    "bgHex": "#f1b3cb",
    "bannerBg": "#f9e5ed",
    "sidebarQuick": [
      "social-image-maker",
      "social-character-counter",
      "caption-formatter"
    ],
    "count": 33,
    "featuredSlugs": [
      "social-image-maker",
      "social-character-counter",
      "caption-formatter"
    ],
    "popularSlugs": [
      "qr-generator",
      "url-cleaner"
    ],
    "toolSlugs": [
      "social-image-maker",
      "social-character-counter",
      "caption-formatter",
      "qr-generator",
      "url-cleaner",
      "social-image-resizer",
      "instagram-post-image",
      "instagram-story-image",
      "x-post-image",
      "x-header-image",
      "linkedin-post-image",
      "linkedin-banner-image",
      "youtube-thumbnail-image",
      "youtube-banner-image",
      "og-image-maker",
      "profile-picture-maker",
      "line-break-formatter",
      "hashtag-formatter",
      "thread-splitter",
      "meme-generator",
      "add-caption",
      "utm-builder",
      "code-to-image",
      "extract-hashtags",
      "extract-mentions",
      "fancy-text-generator",
      "bold-text-generator",
      "italic-text-generator",
      "cursive-text-generator",
      "strikethrough-text",
      "upside-down-text",
      "small-caps-text",
      "bubble-text"
    ]
  },
  {
    "id": "security",
    "index": "12",
    "label": "Security",
    "heading": "Privacy & security tools",
    "description": "Generate keys, encrypt locally, inspect tokens and redact sensitive data.",
    "colorVar": "--cyan",
    "bgHex": "#a8dde3",
    "bannerBg": "#e2f4f6",
    "sidebarQuick": [
      "password-generator",
      "text-redactor",
      "passphrase-generator"
    ],
    "count": 44,
    "featuredSlugs": [
      "password-generator",
      "text-redactor"
    ],
    "popularSlugs": [
      "pdf-unlock",
      "uuid-generator",
      "base64",
      "remove-metadata",
      "jwt-decoder",
      "url-cleaner",
      "pdf-redact",
      "hash-generator"
    ],
    "toolSlugs": [
      "password-generator",
      "text-redactor",
      "pdf-unlock",
      "uuid-generator",
      "base64",
      "remove-metadata",
      "jwt-decoder",
      "url-cleaner",
      "pdf-redact",
      "hash-generator",
      "passphrase-generator",
      "random-string",
      "hex-key-generator",
      "exif-viewer",
      "exif-remover",
      "jwt-inspect",
      "pin-generator",
      "file-hash",
      "encrypt-file",
      "decrypt-file",
      "encrypt-text",
      "decrypt-text",
      "totp-generator",
      "key-pair-generator",
      "ssh-key-generator",
      "rsa-key-generator",
      "image-metadata",
      "image-redact",
      "pdf-remove-metadata",
      "pdf-protect",
      "pdf-change-password",
      "pdf-restrict",
      "jwt-generator",
      "file-inspector",
      "api-key-generator",
      "django-secret-key",
      "mongodb-objectid",
      "wifi-password-generator",
      "alphanumeric-token",
      "jwt-secret-generator",
      "sshfp-generator",
      "tlsa-generator",
      "http-headers-analyzer",
      "certificate-decoder"
    ]
  },
  {
    "id": "media",
    "index": "11",
    "label": "Media",
    "heading": "Media tools",
    "description": "Inspect and trim audio, extract video frames, make GIFs.",
    "colorVar": "--magenta",
    "bgHex": "#e2b1ec",
    "bannerBg": "#f5e6f8",
    "sidebarQuick": [
      "audio-inspector",
      "audio-trimmer",
      "video-frames"
    ],
    "count": 43,
    "featuredSlugs": [
      "audio-inspector",
      "audio-trimmer",
      "video-frames"
    ],
    "popularSlugs": [
      "video-trim"
    ],
    "toolSlugs": [
      "audio-inspector",
      "audio-trimmer",
      "video-frames",
      "video-trim",
      "audio-waveform",
      "video-inspector",
      "video-thumbnails",
      "video-to-gif",
      "gif-frames",
      "audio-spectrogram",
      "extract-audio",
      "audio-volume",
      "audio-fade",
      "video-crop",
      "video-compress",
      "video-resize",
      "mute-video",
      "gif-maker-media",
      "screen-recorder",
      "webcam-recorder",
      "voice-recorder",
      "webcam-photo",
      "audio-speed",
      "audio-tempo",
      "audio-pitch",
      "reverse-audio",
      "normalize-audio",
      "remove-silence",
      "stereo-to-mono",
      "audio-converter",
      "audio-joiner",
      "tone-generator",
      "noise-generator",
      "frequency-sweep",
      "binaural-beats",
      "dtmf-generator",
      "metronome",
      "video-rotate",
      "video-speed",
      "video-converter",
      "gif-maker",
      "merge-audio",
      "subtitle-studio"
    ]
  },
  {
    "id": "network",
    "index": "14",
    "label": "Network",
    "heading": "Network & system tools",
    "description": "IP, CIDR, DNS, DHCP and subnet tools — offline calculators plus DNS-over-HTTPS diagnostics.",
    "colorVar": "--cyan",
    "bgHex": "#a8dde3",
    "bannerBg": "#e2f2f4",
    "count": 95,
    "sidebarQuick": [
      "ipv4-subnet-calculator",
      "dns-record-generator",
      "dns-lookup",
      "ip-representations"
    ],
    "featuredSlugs": [
      "ipv4-subnet-calculator",
      "vlsm-calculator",
      "dns-record-generator",
      "dns-lookup"
    ],
    "popularSlugs": [
      "ipv6-subnet-calculator",
      "cidr-summarize",
      "dns-propagation",
      "spf-builder",
      "ula-generator"
    ],
    "toolSlugs": [
      "ipv4-subnet-calculator",
      "ipv6-subnet-calculator",
      "supernet-calculator",
      "vlsm-calculator",
      "subnet-planner",
      "cidr-summarize",
      "cidr-compare",
      "cidr-contains",
      "cidr-overlap",
      "cidr-diff",
      "cidr-gaps",
      "cidr-allocator",
      "cidr-next-available",
      "cidr-mask-converter",
      "cidr-wildcard",
      "ip-range-to-cidrs",
      "ipv6-expand",
      "ipv6-compress",
      "ipv6-normalize",
      "ipv6-zone-id",
      "ipv4-to-ipv6",
      "ipv6-to-ipv4",
      "eui64-from-mac",
      "ipv6-link-local",
      "solicited-node",
      "nat64-address",
      "teredo-info",
      "ula-generator",
      "random-ip",
      "ip-enumerate",
      "nth-ip",
      "ip-distance",
      "ip-validator",
      "ip-regex",
      "ip-representations",
      "mac-formats",
      "dns-record-generator",
      "dns-bulk-a-aaaa",
      "spf-builder",
      "dmarc-builder",
      "dkim-keygen",
      "dnssec-ds",
      "dnssec-nsec3",
      "dnssec-dnskey-tag",
      "dns-txt-escape",
      "idn-punycode",
      "dns-label-normalizer",
      "dns-record-validator",
      "reverse-zone",
      "dns-ttl",
      "dns-edns-size",
      "dns-zone-stats",
      "dns-zone-diff",
      "dns-zone-linter",
      "dhcp-option-encoder",
      "dhcp-lease",
      "dhcpv6-duid",
      "dhcpv6-iaid",
      "dhcp-snippets",
      "dns-lookup",
      "dns-propagation",
      "dns-reverse-lookup",
      "dns-query-performance",
      "dns-dmarc-check",
      "dns-spf-check",
      "dns-caa-check",
      "dns-mx-health",
      "dns-dnssec-check",
      "dnsbl-check",
      "cidr-splitter",
      "cidr-alignment",
      "cidr-deaggregate",
      "cidr-cheatsheet",
      "dns-delegation-check",
      "spf-flatten",
      "sshfp-generator",
      "tlsa-generator",
      "dnssec-cds-cdnskey",
      "dnssec-rrsig-planner",
      "ptr-coverage-planner",
      "dhcp-option-decoder",
      "dhcp-option-43",
      "dhcp-pxe-profile",
      "dhcp-fingerprint",
      "dhcpv6-options",
      "asn-lookup",
      "http-headers-analyzer",
      "certificate-decoder",
      "network-command-builder",
      "mtu-mss-calculator",
      "port-reference",
      "ip-ranges-reference",
      "icmp-reference",
      "multicast-reference",
      "network-concepts"
    ]
  }
];

export const TOOLS: ToolDef[] = [
  {
    "slug": "photo-editor",
    "name": "Photo Editor",
    "desc": "Crop, adjust, filter, annotate and layer photos",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "screenshot-studio",
    "name": "Screenshot Studio",
    "desc": "Frame screenshots with backgrounds, shadows and annotations",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-compress",
    "name": "Image Compressor",
    "desc": "Make images smaller with a live quality preview",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-convert",
    "name": "Image Converter",
    "desc": "Convert between PNG, JPEG, WebP and AVIF",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-resize",
    "name": "Image Resizer",
    "desc": "Resize by pixels or percentage with aspect lock",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "pdf-to-images",
    "name": "PDF to Images",
    "desc": "Render pages to PNG or JPEG at any DPI",
    "primaryCategory": "images",
    "categories": [
      "images",
      "pdf"
    ]
  },
  {
    "slug": "remove-metadata",
    "name": "Remove Metadata",
    "desc": "Strip EXIF and GPS data without re-encoding",
    "primaryCategory": "images",
    "categories": [
      "images",
      "security"
    ]
  },
  {
    "slug": "images-to-pdf",
    "name": "Images to PDF",
    "desc": "Combine images into a single PDF",
    "primaryCategory": "images",
    "categories": [
      "images",
      "pdf"
    ]
  },
  {
    "slug": "image-crop",
    "name": "Image Cropper",
    "desc": "Crop to any aspect ratio, then export",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-rotate",
    "name": "Image Rotator",
    "desc": "Rotate, flip and straighten images",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-metadata",
    "name": "Image Metadata",
    "desc": "Inspect EXIF, camera, GPS and dimensions",
    "primaryCategory": "images",
    "categories": [
      "images",
      "security"
    ]
  },
  {
    "slug": "image-optimizer",
    "name": "Image Optimizer",
    "desc": "One-click WebP optimization for the web",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "batch-resize",
    "name": "Batch Resize",
    "desc": "Resize dozens of images at once",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "batch-convert",
    "name": "Batch Converter",
    "desc": "Convert many images to one format",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "batch-compress",
    "name": "Batch Compressor",
    "desc": "Compress a whole folder of images",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-redact",
    "name": "Blur & Redact",
    "desc": "Hide faces, names and numbers before sharing",
    "primaryCategory": "images",
    "categories": [
      "images",
      "security"
    ]
  },
  {
    "slug": "image-pixelate",
    "name": "Pixelate",
    "desc": "Pixelate selected areas of an image",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-split",
    "name": "Image Splitter",
    "desc": "Cut an image into a grid of tiles",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-combine",
    "name": "Image Combiner",
    "desc": "Join images side by side or stacked",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "contact-sheet",
    "name": "Contact Sheet",
    "desc": "Lay out many images in a captioned grid",
    "primaryCategory": "images",
    "categories": [
      "images",
      "files"
    ]
  },
  {
    "slug": "color-extractor",
    "name": "Color Extractor",
    "desc": "Pull the dominant colors out of an image",
    "primaryCategory": "images",
    "categories": [
      "images",
      "design"
    ]
  },
  {
    "slug": "image-palette",
    "name": "Palette from Image",
    "desc": "Turn a photo into a CSS-ready palette",
    "primaryCategory": "images",
    "categories": [
      "images",
      "design"
    ]
  },
  {
    "slug": "image-dimensions",
    "name": "Image Dimensions",
    "desc": "Width, height, aspect ratio and megapixels",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-compare",
    "name": "Image Compare",
    "desc": "Compare two images with a slider or difference view",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-watermark",
    "name": "Image Watermark",
    "desc": "Stamp text across one or many images",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-filters",
    "name": "Image Filters",
    "desc": "Apply film looks like Noir, Warm and Matte",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-effects",
    "name": "Image Effects",
    "desc": "21 effects: duotone, halftone, sketch, emboss, edges, posterize and more",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "grayscale-image",
    "name": "Grayscale Image",
    "desc": "Convert a photo to black and white",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "sepia-filter",
    "name": "Sepia Filter",
    "desc": "Warm vintage brown tones",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "invert-image",
    "name": "Invert Colors",
    "desc": "Negative of an image",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "duotone-generator",
    "name": "Duotone Effect",
    "desc": "Map shadows and highlights to two colors",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "posterize-image",
    "name": "Posterize Image",
    "desc": "Reduce to a few color levels",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "threshold-image",
    "name": "Black & White Threshold",
    "desc": "Pure black and white, adjustable cutoff",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "emboss-image",
    "name": "Emboss Effect",
    "desc": "Raised relief look",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "edge-detection",
    "name": "Edge Detection",
    "desc": "Sobel edges: outlines of an image",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "photo-to-sketch",
    "name": "Photo to Pencil Sketch",
    "desc": "Turn a photo into a pencil drawing",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "halftone-generator",
    "name": "Halftone Generator",
    "desc": "Comic-style dot screens",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "pixel-art-maker",
    "name": "Pixelate Image",
    "desc": "Blocky pixel-art look for the whole image",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "colorize-image",
    "name": "Colorize Image",
    "desc": "Tint a whole image with one color",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "vignette-effect",
    "name": "Vignette",
    "desc": "Darken the edges to focus attention",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "film-grain",
    "name": "Film Grain",
    "desc": "Add analog grain and noise",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "blur-image",
    "name": "Blur Image",
    "desc": "Blur a whole image (for backgrounds)",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "sharpen-image",
    "name": "Sharpen Image",
    "desc": "Crisper detail",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "gamma-correction",
    "name": "Gamma Correction",
    "desc": "Brighten or darken midtones",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "hue-shift",
    "name": "Hue Shift",
    "desc": "Rotate every color around the color wheel",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "solarize-image",
    "name": "Solarize",
    "desc": "Partially inverted, surreal tones",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-color-blindness",
    "name": "Color Blindness Check (Image)",
    "desc": "Preview a screenshot or chart under four types of color blindness",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-viewer",
    "name": "Image Viewer",
    "desc": "Zoom, pan and flip through images with the keyboard",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-transform",
    "name": "Rotate, Flip & Crop (Batch)",
    "desc": "Rotate, flip, crop to a ratio and frame, one image or hundreds",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-flip",
    "name": "Image Flipper",
    "desc": "Mirror an image horizontally or vertically",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "batch-rotate",
    "name": "Batch Rotate",
    "desc": "Rotate or flip many images at once",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "batch-crop",
    "name": "Batch Crop to Ratio",
    "desc": "Crop many images to 1:1, 4:5, 16:9 and more",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-border",
    "name": "Add Border & Frame",
    "desc": "Borders, padding, shadows and a background around photos",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "rounded-corners",
    "name": "Rounded Corners",
    "desc": "Round the corners of any image (transparent PNG)",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "circle-crop",
    "name": "Circle Crop",
    "desc": "Crop to a circle, for avatars and profile photos",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "screenshot-stitch-vertical",
    "name": "Stitch Screenshots (Vertical)",
    "desc": "Combine screenshots into one long image",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "screenshot-stitch-horizontal",
    "name": "Stitch Images (Side by Side)",
    "desc": "Join images left to right",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "browser-mockup",
    "name": "Browser Mockup",
    "desc": "Put a screenshot in a browser window",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "macos-window-frame",
    "name": "macOS Window Frame",
    "desc": "Screenshot in a macOS window with traffic lights",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "windows-window-frame",
    "name": "Windows Window Frame",
    "desc": "Screenshot in a Windows-style title bar",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "phone-mockup",
    "name": "Phone Mockup",
    "desc": "Screenshot inside a modern phone frame",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "laptop-mockup",
    "name": "Laptop Mockup",
    "desc": "Screenshot on a laptop screen",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "jpg-to-png",
    "name": "JPG to PNG",
    "desc": "Convert JPG images to PNG, one or many",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "png-to-jpg",
    "name": "PNG to JPG",
    "desc": "Convert PNG images to JPG, one or many",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "jpg-to-webp",
    "name": "JPG to WebP",
    "desc": "Convert JPG images to WebP, one or many",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "png-to-webp",
    "name": "PNG to WebP",
    "desc": "Convert PNG images to WebP, one or many",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "webp-to-jpg",
    "name": "WebP to JPG",
    "desc": "Convert WebP images to JPG, one or many",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "webp-to-png",
    "name": "WebP to PNG",
    "desc": "Convert WebP images to PNG, one or many",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "avif-to-jpg",
    "name": "AVIF to JPG",
    "desc": "Convert AVIF images to JPG, one or many",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "avif-to-png",
    "name": "AVIF to PNG",
    "desc": "Convert AVIF images to PNG, one or many",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "bmp-to-png",
    "name": "BMP to PNG",
    "desc": "Convert BMP images to PNG, one or many",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "gif-to-png",
    "name": "GIF to PNG",
    "desc": "Convert GIF images to PNG, one or many",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "gif-maker",
    "name": "GIF Maker",
    "desc": "Animated GIFs from a sequence of images",
    "primaryCategory": "images",
    "categories": [
      "images",
      "media"
    ]
  },
  {
    "slug": "favicon-generator",
    "name": "Favicon Generator",
    "desc": "favicon.ico, PNG favicons, Apple touch and PWA icons from a logo or letter",
    "primaryCategory": "images",
    "categories": [
      "images",
      "developer",
      "design"
    ]
  },
  {
    "slug": "text-favicon",
    "name": "Letter / Emoji Favicon",
    "desc": "A favicon from a letter, initials or an emoji",
    "primaryCategory": "images",
    "categories": [
      "images",
      "design"
    ]
  },
  {
    "slug": "image-to-ico",
    "name": "Image to ICO",
    "desc": "Convert PNG, JPG or SVG to a multi-size .ico file",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "app-icon-generator",
    "name": "App Icon Generator",
    "desc": "Every iOS and Android launcher icon size from one image",
    "primaryCategory": "images",
    "categories": [
      "images",
      "developer"
    ]
  },
  {
    "slug": "remove-background",
    "name": "Remove Solid Background",
    "desc": "Make plain or white backgrounds transparent, logos, products, signatures",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "remove-white-background",
    "name": "Remove White Background",
    "desc": "Turn white pixels transparent, including inside letters",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "signature-extractor",
    "name": "Signature Extractor",
    "desc": "Lift a handwritten signature off paper as a transparent PNG",
    "primaryCategory": "images",
    "categories": [
      "images",
      "business"
    ]
  },
  {
    "slug": "green-screen-remover",
    "name": "Green Screen Remover",
    "desc": "Chroma-key green or blue backgrounds with spill suppression",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "meme-generator",
    "name": "Meme Generator",
    "desc": "Classic top and bottom text on any image",
    "primaryCategory": "images",
    "categories": [
      "images",
      "social"
    ]
  },
  {
    "slug": "add-caption",
    "name": "Add Caption to Image",
    "desc": "A clean caption bar above or below an image",
    "primaryCategory": "images",
    "categories": [
      "images",
      "social"
    ]
  },
  {
    "slug": "add-text-to-image",
    "name": "Add Text to Image",
    "desc": "Place text with outline, font and position on a photo",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-to-ascii",
    "name": "Image to ASCII Art",
    "desc": "art from an image, plain, Unicode blocks or coloured HTML",
    "primaryCategory": "images",
    "categories": [
      "images",
      "text"
    ]
  },
  {
    "slug": "sprite-sheet-generator",
    "name": "Sprite Sheet Generator",
    "desc": "Pack icons or frames into one PNG with CSS and JSON",
    "primaryCategory": "images",
    "categories": [
      "images",
      "developer",
      "design"
    ]
  },
  {
    "slug": "placeholder-image",
    "name": "Placeholder Image Generator",
    "desc": "Dummy images of any size as PNG, JPG, WebP or SVG",
    "primaryCategory": "images",
    "categories": [
      "images",
      "developer",
      "design"
    ]
  },
  {
    "slug": "image-to-base64",
    "name": "Image to Base64",
    "desc": "Encode an image as a Base64 data URI for HTML or CSS",
    "primaryCategory": "images",
    "categories": [
      "images",
      "developer"
    ]
  },
  {
    "slug": "batch-images",
    "name": "Batch Image Processor",
    "desc": "Resize, convert and compress many images to a ZIP",
    "primaryCategory": "images",
    "categories": [
      "images",
      "files"
    ]
  },
  {
    "slug": "pdf-images",
    "name": "Extract PDF Images",
    "desc": "Save the images embedded inside a PDF",
    "primaryCategory": "images",
    "categories": [
      "images",
      "pdf"
    ]
  },
  {
    "slug": "svg-to-png",
    "name": "SVG to PNG",
    "desc": "Rasterize SVG at any size",
    "primaryCategory": "images",
    "categories": [
      "images",
      "design"
    ]
  },
  {
    "slug": "color-blindness-simulator",
    "name": "Color Blindness Simulator",
    "desc": "See images and palettes as people with color vision deficiencies do",
    "primaryCategory": "images",
    "categories": [
      "images",
      "design"
    ]
  },
  {
    "slug": "background-generator",
    "name": "Background Generator",
    "desc": "Wallpapers: mesh, gradients, noise and patterns at any size",
    "primaryCategory": "images",
    "categories": [
      "images",
      "design"
    ]
  },
  {
    "slug": "mesh-gradient-generator",
    "name": "Mesh Gradient Generator",
    "desc": "Soft, blended multi-color gradients",
    "primaryCategory": "images",
    "categories": [
      "images",
      "design"
    ]
  },
  {
    "slug": "pattern-generator",
    "name": "Pattern Generator",
    "desc": "Dots, grids, stripes, waves, checks and geometric patterns",
    "primaryCategory": "images",
    "categories": [
      "images",
      "design"
    ]
  },
  {
    "slug": "noise-texture-generator",
    "name": "Noise Texture Generator",
    "desc": "Grainy textures as PNG",
    "primaryCategory": "images",
    "categories": [
      "images",
      "design"
    ]
  },
  {
    "slug": "css-pattern-generator",
    "name": "CSS Pattern Generator",
    "desc": "Patterns you can copy as pure CSS backgrounds",
    "primaryCategory": "images",
    "categories": [
      "images",
      "design"
    ]
  },
  {
    "slug": "gif-frames",
    "name": "GIF Frame Extractor",
    "desc": "Split an animated GIF into individual frames",
    "primaryCategory": "images",
    "categories": [
      "images",
      "media"
    ]
  },
  {
    "slug": "webcam-photo",
    "name": "Webcam Photo",
    "desc": "Take photos with your camera, with a countdown",
    "primaryCategory": "images",
    "categories": [
      "images",
      "media"
    ]
  },
  {
    "slug": "pdf-editor",
    "name": "PDF Editor",
    "desc": "Add text, images and signatures, fill forms, organize pages and redact PDFs",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-studio",
    "name": "PDF Studio",
    "desc": "Organize, annotate, sign and watermark, all in one workspace",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-compress",
    "name": "Compress PDF",
    "desc": "Reduce PDF file size locally",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-split",
    "name": "Split PDF",
    "desc": "Split by ranges, every page or every N pages",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-unlock",
    "name": "Unlock PDF",
    "desc": "Remove a PDF’s password or printing/copying restrictions",
    "primaryCategory": "pdf",
    "categories": [
      "pdf",
      "security"
    ]
  },
  {
    "slug": "pdf-redact",
    "name": "Redact PDF (secure)",
    "desc": "Black out text so it’s truly removed, search or draw, then flatten",
    "primaryCategory": "pdf",
    "categories": [
      "pdf",
      "security"
    ]
  },
  {
    "slug": "pdf-viewer",
    "name": "PDF Viewer",
    "desc": "Fast, private PDF reading with zoom and search",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-merge",
    "name": "Merge PDF",
    "desc": "Combine multiple PDFs in any order",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-extract",
    "name": "Extract Pages",
    "desc": "Pick pages and save them as a new PDF",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-delete-pages",
    "name": "Delete Pages",
    "desc": "Remove unwanted pages",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-reorder",
    "name": "Reorder Pages",
    "desc": "Drag pages into a new order",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-rotate",
    "name": "Rotate Pages",
    "desc": "Turn individual pages or all of them",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-duplicate",
    "name": "Duplicate Pages",
    "desc": "Copy pages within a document",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-reverse",
    "name": "Reverse Pages",
    "desc": "Flip the page order",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-organizer",
    "name": "Page Organizer",
    "desc": "Visual page grid for any document",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-annotate",
    "name": "PDF Annotator",
    "desc": "Highlight, underline, draw and comment",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-sign",
    "name": "Sign PDF",
    "desc": "Draw or type a signature and place it",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-to-text",
    "name": "PDF to Text",
    "desc": "Extract the text layer from every page",
    "primaryCategory": "pdf",
    "categories": [
      "pdf",
      "text"
    ]
  },
  {
    "slug": "pdf-inspector",
    "name": "PDF Metadata",
    "desc": "View and edit title, author and document info",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-remove-metadata",
    "name": "Remove PDF Metadata",
    "desc": "Strip author, software and XMP metadata",
    "primaryCategory": "pdf",
    "categories": [
      "pdf",
      "security"
    ]
  },
  {
    "slug": "pdf-size-analyzer",
    "name": "PDF Size Analyzer",
    "desc": "See what makes a PDF large: images, fonts, pages",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-watermark",
    "name": "Add Watermark",
    "desc": "Stamp text diagonally across pages",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-page-numbers",
    "name": "Add Page Numbers",
    "desc": "Number pages with your choice of format and position",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-screenshot",
    "name": "PDF Screenshot",
    "desc": "Capture a region of a page as a crisp PNG",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-delete-blank",
    "name": "Remove Pages by Range",
    "desc": "Drop page ranges like 2-4, 9",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-compare",
    "name": "Compare PDFs",
    "desc": "Side-by-side, overlay, blink and difference views with per-page change scores",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-header-footer",
    "name": "PDF Header & Footer",
    "desc": "Add file name, dates and page numbers to the top and bottom",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-add-date",
    "name": "Add Date to PDF",
    "desc": "Stamp today’s (or any) date on every page",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-bates",
    "name": "Bates Numbering",
    "desc": "Sequential legal numbering like ACME-000001",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-flatten",
    "name": "Flatten PDF Form",
    "desc": "Turn filled-in form fields into fixed page content",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-structure",
    "name": "PDF Structure Inspector",
    "desc": "Version, pages, fonts, attachments, color spaces and annotations",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-page-counter",
    "name": "PDF Page Counter",
    "desc": "How many pages: plus paper sizes and orientation",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-page-dimensions",
    "name": "PDF Page Size & Orientation",
    "desc": "Exact size, paper name, rotation and boxes for every page",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-version",
    "name": "PDF Version Checker",
    "desc": "version, encryption, tagging and fast web view",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-fonts",
    "name": "PDF Font Inspector",
    "desc": "Which fonts are used, embedded or substituted",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-attachments",
    "name": "PDF Attachment Extractor",
    "desc": "List and save files embedded inside a PDF",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-color-space",
    "name": "PDF Color Space Inspector",
    "desc": "color spaces (RGB, CMYK, gray) and annotation types",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "text-to-pdf",
    "name": "Text to PDF",
    "desc": "Turn plain text into a clean, paginated PDF",
    "primaryCategory": "pdf",
    "categories": [
      "pdf",
      "text"
    ]
  },
  {
    "slug": "markdown-to-pdf",
    "name": "Markdown to PDF",
    "desc": "Print Markdown as a styled PDF (any language)",
    "primaryCategory": "pdf",
    "categories": [
      "pdf",
      "text"
    ]
  },
  {
    "slug": "docx-to-pdf",
    "name": "Word to PDF (Text)",
    "desc": "Extract paragraphs and headings from Word (.docx) to PDF (text only, no layout or images)",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pptx-to-pdf",
    "name": "PowerPoint to PDF (Text)",
    "desc": "Extract slide text from PowerPoint (.pptx) to PDF, one slide per page (text only, no layout)",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "html-to-pdf",
    "name": "HTML to PDF",
    "desc": "Print sanitized HTML as a PDF via your browser",
    "primaryCategory": "pdf",
    "categories": [
      "pdf",
      "developer"
    ]
  },
  {
    "slug": "pdf-word-counter",
    "name": "PDF Word Counter",
    "desc": "Words, characters, reading time and per-page counts",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-to-html",
    "name": "PDF to HTML",
    "desc": "Convert the text layer into simple semantic HTML",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-presentation",
    "name": "PDF Presentation Mode",
    "desc": "Full-screen slides with keyboard navigation",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-to-webp",
    "name": "PDF to WebP",
    "desc": "Render pages as WebP images (where the browser supports it)",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-to-jpg",
    "name": "PDF to JPG",
    "desc": "Render pages as JPEG images",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-to-png",
    "name": "PDF to PNG",
    "desc": "Render pages as lossless PNG images",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-extract-odd-even",
    "name": "Extract Odd or Even Pages",
    "desc": "Split out odd or even pages (e.g. for duplex scans)",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-protect",
    "name": "Protect PDF",
    "desc": "Encrypt a PDF with a password (AES-256)",
    "primaryCategory": "pdf",
    "categories": [
      "pdf",
      "security"
    ]
  },
  {
    "slug": "pdf-change-password",
    "name": "Change PDF Password",
    "desc": "Replace the password or permissions of a protected PDF",
    "primaryCategory": "pdf",
    "categories": [
      "pdf",
      "security"
    ]
  },
  {
    "slug": "pdf-restrict",
    "name": "Restrict PDF Permissions",
    "desc": "Block copying, editing or printing without an open password",
    "primaryCategory": "pdf",
    "categories": [
      "pdf",
      "security"
    ]
  },
  {
    "slug": "pdf-n-up",
    "name": "N-up PDF (Pages per Sheet)",
    "desc": "Put 2, 4, 6, 9 or 16 pages on each sheet to save paper",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-booklet",
    "name": "PDF Booklet Maker",
    "desc": "Impose pages for printing and folding into a booklet",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-crop",
    "name": "Crop PDF",
    "desc": "Trim page margins, with automatic white-space detection",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-resize",
    "name": "Resize PDF Pages",
    "desc": "Scale pages to A4, Letter, A3, A5 or Legal",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-margins",
    "name": "Add Margins to PDF",
    "desc": "Add white space around pages for binding or notes",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-interleave",
    "name": "Merge Front & Back Scans",
    "desc": "Interleave two PDFs: front 1, back 1, front 2…",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "latex-editor",
    "name": "LaTeX Editor",
    "desc": "Write LaTeX and compile real PDFs in your browser with TeX Live",
    "primaryCategory": "pdf",
    "categories": [
      "pdf",
      "text"
    ]
  },
  {
    "slug": "csv-studio",
    "name": "CSV Studio",
    "desc": "Explore, profile, clean, chart and export tabular data",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "json-studio",
    "name": "JSON Studio",
    "desc": "Format, validate, explore and convert JSON",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-formatter",
    "name": "JSON Formatter",
    "desc": "Beautify or minify JSON with your indentation",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "mock-data-generator",
    "name": "Mock Data Generator",
    "desc": "Synthetic users, orders and more, JSON, CSV, SQL or TypeScript",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "csv-analyzer",
    "name": "CSV Analyzer",
    "desc": "Column types, statistics, distributions and outliers",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-cleaner",
    "name": "CSV Cleaner",
    "desc": "Trim, dedupe, rename, split and convert columns",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-chart",
    "name": "CSV Charts",
    "desc": "Bar, line, histogram, scatter and pie charts",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-duplicates",
    "name": "Duplicate Row Finder",
    "desc": "Count and remove exact duplicate rows",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-missing",
    "name": "Missing Value Analyzer",
    "desc": "Find empty cells per column at a glance",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-split-column",
    "name": "Column Splitter",
    "desc": "Split one column into several by a delimiter",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-merge-columns",
    "name": "Column Merger",
    "desc": "Join columns into one with a separator",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-sort-filter",
    "name": "Sort & Filter Data",
    "desc": "Sort by any column and filter rows instantly",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-to-json",
    "name": "CSV to JSON",
    "desc": "Turn CSV rows into a JSON array of objects",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "json-to-csv",
    "name": "JSON to CSV",
    "desc": "Flatten JSON arrays into a spreadsheet",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "json-validator",
    "name": "JSON Validator",
    "desc": "Find syntax errors with exact line and column",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-viewer",
    "name": "JSON Viewer",
    "desc": "Collapsible tree view for large documents",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-schema",
    "name": "JSON Schema Generator",
    "desc": "Infer a JSON Schema from sample data",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-diff",
    "name": "JSON Diff",
    "desc": "Compare two JSON documents, key order ignored",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "tsv-to-csv",
    "name": "TSV to CSV",
    "desc": "Tab-separated to comma-separated, with correct quoting",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-to-tsv",
    "name": "CSV to TSV",
    "desc": "Comma-separated to tab-separated",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-delimiter-converter",
    "name": "CSV Delimiter Converter",
    "desc": "Switch between comma, semicolon, tab and pipe",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-validator",
    "name": "CSV Validator",
    "desc": "Find ragged rows, duplicate headers and parse errors",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-formatter",
    "name": "CSV Formatter",
    "desc": "Normalize quoting, trim cells and fix line endings",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "statistics-calculator",
    "name": "Statistics Calculator",
    "desc": "Mean, median, mode, standard deviation, percentiles and outliers",
    "primaryCategory": "data",
    "categories": [
      "data",
      "utilities"
    ]
  },
  {
    "slug": "standard-deviation",
    "name": "Standard Deviation Calculator",
    "desc": "Sample and population standard deviation and variance",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "percentile-calculator",
    "name": "Percentile Calculator",
    "desc": "Quartiles, IQR and P10–P99",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "yaml-json",
    "name": "YAML ⇄ JSON",
    "desc": "Convert between YAML and JSON both ways",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-minifier",
    "name": "JSON Minifier",
    "desc": "Remove whitespace and see the size saved",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-sort-keys",
    "name": "JSON Sort Keys",
    "desc": "Alphabetize keys at every level",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-flatten",
    "name": "JSON Flatten",
    "desc": "Nested objects to dot-path keys",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-unflatten",
    "name": "JSON Unflatten",
    "desc": "Dot-path keys back to nested JSON",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-escape",
    "name": "JSON Escape",
    "desc": "Turn text into a JSON string literal",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-unescape",
    "name": "JSON Unescape",
    "desc": "Turn a JSON string literal back into text",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-path",
    "name": "JSONPath Tester",
    "desc": "Query JSON with $.store.book[*].title and filters",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-to-typescript",
    "name": "JSON to TypeScript",
    "desc": "Generate interfaces from a JSON sample",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "csv-to-sql",
    "name": "CSV to SQL INSERT",
    "desc": "INSERT statements (and CREATE TABLE) from CSV",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "json-to-sql",
    "name": "JSON to SQL INSERT",
    "desc": "INSERT statements from an array of JSON objects",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "mock-csv",
    "name": "Mock CSV Generator",
    "desc": "Synthetic CSV datasets from a schema",
    "primaryCategory": "data",
    "categories": [
      "data",
      "developer"
    ]
  },
  {
    "slug": "regex-tester",
    "name": "Regex Tester",
    "desc": "Live matching, capture groups and replace",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "diff-checker",
    "name": "Diff Checker",
    "desc": "Compare text, JSON or code side by side",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "jwt-decoder",
    "name": "JWT Decoder",
    "desc": "Decode header and claims, verify HMAC signatures",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "security"
    ]
  },
  {
    "slug": "uuid-generator",
    "name": "UUID Generator",
    "desc": "Generate UUID v4 and time-ordered v7 IDs",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "security"
    ]
  },
  {
    "slug": "base64",
    "name": "Base64 Encoder",
    "desc": "Encode text or files as Base64 and data URLs",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "security"
    ]
  },
  {
    "slug": "timestamp-converter",
    "name": "Timestamp Converter",
    "desc": "Unix time, ISO 8601 and time zones",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "utilities"
    ]
  },
  {
    "slug": "color-tools",
    "name": "Color Picker",
    "desc": "Pick and convert HEX, RGB, HSL, HSV and OKLCH",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "design"
    ]
  },
  {
    "slug": "contrast-checker",
    "name": "Contrast Checker",
    "desc": "WCAG 2 contrast ratio for text and UI",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "design"
    ]
  },
  {
    "slug": "url-cleaner",
    "name": "URL Cleaner",
    "desc": "Strip utm_, fbclid, gclid and other tracking from links",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "social",
      "security"
    ]
  },
  {
    "slug": "regex-library",
    "name": "Regex Patterns",
    "desc": "Ready-made patterns for emails, URLs, dates and more",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "base64-decode",
    "name": "Base64 Decoder",
    "desc": "Decode Base64 back to text or a file",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "url-encoder",
    "name": "URL Encoder",
    "desc": "Percent-encode text and parse query strings",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "url-decoder",
    "name": "URL Decoder",
    "desc": "Decode percent-encoded URLs and parameters",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "html-entities",
    "name": "HTML Encoder",
    "desc": "Escape text as HTML entities",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "html-decode",
    "name": "HTML Decoder",
    "desc": "Turn &amp; and ' back into characters",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "hash-generator",
    "name": "Hash Generator",
    "desc": "SHA-1, SHA-256, SHA-384, SHA-512 and HMAC",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "security"
    ]
  },
  {
    "slug": "nanoid-generator",
    "name": "Nano ID Generator",
    "desc": "Short, URL-safe random IDs with custom alphabets",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "sql-formatter",
    "name": "SQL Formatter",
    "desc": "Format and highlight SQL for many dialects",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "sql-minifier",
    "name": "SQL Minifier",
    "desc": "Collapse SQL onto a single line",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "yaml-formatter",
    "name": "YAML Formatter",
    "desc": "Validate and format YAML, convert to JSON",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "xml-formatter",
    "name": "XML Formatter",
    "desc": "Pretty-print, minify and validate XML",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "xml-validator",
    "name": "XML Validator",
    "desc": "Check that XML is well-formed",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "cron-helper",
    "name": "Cron Expression Helper",
    "desc": "Explain cron schedules and preview next runs",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "http-status",
    "name": "HTTP Status Codes",
    "desc": "Every status code with meaning and usage",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "mime-lookup",
    "name": "MIME Type Lookup",
    "desc": "Find the MIME type for an extension, or the reverse",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "files"
    ]
  },
  {
    "slug": "user-agent",
    "name": "User-Agent Inspector",
    "desc": "Parse browser, engine, OS and device from a UA string",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "browser-info",
    "name": "Browser Info",
    "desc": "Screen, features and capabilities of this browser",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "keyboard-tester",
    "name": "Keyboard Inspector",
    "desc": "See key, code and modifiers for any keypress, plus app shortcuts",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "hex-encoder",
    "name": "Hex Encoder",
    "desc": "to hexadecimal UTF-8 bytes",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "hex-decoder",
    "name": "Hex Decoder",
    "desc": "Hexadecimal bytes back to text",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "binary-converter",
    "name": "Text ⇄ Binary",
    "desc": "to 8-bit binary and back",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "ascii-converter",
    "name": "Text ⇄ ASCII Codes",
    "desc": "Characters to decimal byte values and back",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "octal-converter",
    "name": "Text ⇄ Octal",
    "desc": "Characters to octal byte values",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "unicode-converter",
    "name": "Unicode Escape Converter",
    "desc": "⇄ \\u escapes, code points and back",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "code-point-converter",
    "name": "Text ⇄ Unicode Code Points",
    "desc": "U+0041 notation for every character",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "base32-encoder",
    "name": "Base32 Encode / Decode",
    "desc": "RFC 4648 Base32 (used by TOTP secrets)",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "rot13",
    "name": "ROT13",
    "desc": "The classic letter-rotation cipher",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "morse-code",
    "name": "Morse Code Translator",
    "desc": "⇄ Morse code",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "unicode-inspector",
    "name": "Unicode Character Inspector",
    "desc": "Code point, UTF-8/16 bytes and type of every character",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "url-parser",
    "name": "URL Parser",
    "desc": "Break a URL into protocol, host, path, query and fragment",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "utm-cleaner",
    "name": "UTM Cleaner",
    "desc": "Remove UTM campaign parameters from a link",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "query-string-builder",
    "name": "Query String Builder",
    "desc": "Build properly encoded ?key=value strings",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "query-string-parser",
    "name": "Query String Parser",
    "desc": "See every parameter in a URL, decoded",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "utm-builder",
    "name": "UTM Link Builder",
    "desc": "Campaign URLs with utm_source, medium and campaign",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "business",
      "social"
    ]
  },
  {
    "slug": "http-client",
    "name": "HTTP Client",
    "desc": "Send GET, POST, PUT, PATCH and DELETE requests from your browser",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "curl-converter",
    "name": "cURL Converter",
    "desc": "Turn a cURL command into fetch, Axios, Python, Go or PHP",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "curl-generator",
    "name": "cURL Generator",
    "desc": "Build a cURL command from a request form",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "fetch-generator",
    "name": "fetch() Code Generator",
    "desc": "JavaScript fetch code for any request",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "axios-generator",
    "name": "Axios Code Generator",
    "desc": "Axios request code for any request",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "httpie-generator",
    "name": "HTTPie Command Generator",
    "desc": "HTTPie commands for any request",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "http-headers-reference",
    "name": "HTTP Headers Reference",
    "desc": "What every common request and response header does",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "git-commands",
    "name": "Git Command Reference",
    "desc": "Everyday git commands, with undo recipes",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "ascii-table",
    "name": "ASCII Table",
    "desc": "All 128 ASCII characters with decimal, hex, octal and binary",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "gitignore-generator",
    "name": "Gitignore Generator",
    "desc": "Combine templates for Node, Python, Go, Rust, Next.js, IDEs and OSes",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "conventional-commit",
    "name": "Conventional Commit Builder",
    "desc": "Well-formed commit messages with type, scope and breaking changes",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "git-branch-name",
    "name": "Git Branch Name Generator",
    "desc": "Clean branch names from a ticket and description",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "semver-calculator",
    "name": "SemVer Calculator",
    "desc": "Parse, compare and bump versions; check npm ranges",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "semver-parser",
    "name": "SemVer Parser",
    "desc": "Major, minor, patch, pre-release and build parts",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "github-url-parser",
    "name": "GitHub URL Parser",
    "desc": "Owner, repo, branch and path, plus raw, clone and ZIP links",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "sql-insert-generator",
    "name": "SQL INSERT Generator",
    "desc": "Batch INSERTs for PostgreSQL, MySQL, SQLite and SQL Server",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "sql-in-clause",
    "name": "SQL IN Clause Generator",
    "desc": "Turn a list of values into IN (…)",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "mock-json",
    "name": "Mock JSON Generator",
    "desc": "Synthetic JSON records from a schema",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "html-formatter",
    "name": "HTML Formatter",
    "desc": "Beautify HTML with consistent indentation",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "html-minifier",
    "name": "HTML Minifier",
    "desc": "Remove whitespace and comments from HTML",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "css-formatter",
    "name": "CSS Formatter",
    "desc": "Beautify CSS rules and media queries",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "design"
    ]
  },
  {
    "slug": "css-minifier",
    "name": "CSS Minifier",
    "desc": "Smaller CSS with strings and comments handled safely",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "html-playground",
    "name": "HTML / CSS / JS Playground",
    "desc": "Write code and see it run in a locked-down sandbox",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "css-playground",
    "name": "CSS Playground",
    "desc": "Try CSS against live HTML",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "design"
    ]
  },
  {
    "slug": "javascript-playground",
    "name": "JavaScript Playground",
    "desc": "Run JavaScript with a console, no network access",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "regex-escape",
    "name": "Regex Escape",
    "desc": "Escape special characters so text matches literally",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "regex-splitter",
    "name": "Regex Splitter",
    "desc": "Split text on a regular expression",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "regex-match-extractor",
    "name": "Regex Match Extractor",
    "desc": "Pull every match or capture group into a list",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "jwt-generator",
    "name": "JWT Generator / Signer",
    "desc": "Sign JWTs with HS256, RS256, PS256, ES256 or EdDSA",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "security"
    ]
  },
  {
    "slug": "cidr-splitter",
    "name": "Subnet Splitter",
    "desc": "Divide a network into equal smaller subnets",
    "primaryCategory": "developer",
    "categories": [
      "network",
      "developer"
    ]
  },
  {
    "slug": "chmod-calculator",
    "name": "chmod Calculator",
    "desc": "Unix permissions: checkboxes, octal, symbolic and umask",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "code-to-image",
    "name": "Code to Image",
    "desc": "Beautiful highlighted code screenshots for slides and posts",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "design",
      "social"
    ]
  },
  {
    "slug": "unix-timestamp",
    "name": "Unix Timestamp",
    "desc": "Current epoch time and conversions",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "utilities"
    ]
  },
  {
    "slug": "camel-case",
    "name": "camelCase",
    "desc": "Convert text to camelCase",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "pascal-case",
    "name": "PascalCase",
    "desc": "Convert text to PascalCase",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "snake-case",
    "name": "snake_case",
    "desc": "Convert text to snake_case",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "kebab-case",
    "name": "kebab-case",
    "desc": "Convert text to kebab-case",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "slug-generator",
    "name": "Slug Generator",
    "desc": "Turn titles into clean URL slugs",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "whitespace-visualizer",
    "name": "Whitespace Visualizer",
    "desc": "Reveal tabs, NBSPs and invisible characters",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "constant-case",
    "name": "CONSTANT_CASE",
    "desc": "Convert text to CONSTANT_CASE",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "dot-case",
    "name": "dot.case",
    "desc": "Convert text to dot.case",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "path-case",
    "name": "path/case",
    "desc": "Convert text to path/case",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "lowercase",
    "name": "lowercase",
    "desc": "Convert text to lowercase",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "uppercase",
    "name": "UPPERCASE",
    "desc": "Convert text to UPPERCASE",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "title-case",
    "name": "Title Case",
    "desc": "Convert text to Title Case",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "sentence-case",
    "name": "Sentence case",
    "desc": "Convert text to Sentence case",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "text"
    ]
  },
  {
    "slug": "clamp-generator",
    "name": "CSS clamp() Generator",
    "desc": "Fluid font sizes and spacing between two viewport widths",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "design"
    ]
  },
  {
    "slug": "hex-viewer",
    "name": "Hex Viewer",
    "desc": "Raw bytes of any file in hex and ASCII, with search and an inspector",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "files"
    ]
  },
  {
    "slug": "px-to-rem",
    "name": "px ⇄ rem / em Converter",
    "desc": "Pixels to rem and em (and back) for any root size",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "design",
      "utilities"
    ]
  },
  {
    "slug": "viewport-calculator",
    "name": "Viewport Unit Calculator",
    "desc": "vw, vh, vmin and vmax to pixels",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "design",
      "utilities"
    ]
  },
  {
    "slug": "grid-calculator",
    "name": "8px Grid Calculator",
    "desc": "Snap sizes to an 8-point (or any) grid",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "design",
      "utilities"
    ]
  },
  {
    "slug": "golden-ratio",
    "name": "Golden Ratio Calculator",
    "desc": "Split a size by φ and build a golden type scale",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "design",
      "utilities"
    ]
  },
  {
    "slug": "number-base-converter",
    "name": "Number Base Converter",
    "desc": "Binary, octal, decimal, hex and any base 2–36, any size",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "utilities"
    ]
  },
  {
    "slug": "random-string",
    "name": "Random String Generator",
    "desc": "Random strings from any character set",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "security"
    ]
  },
  {
    "slug": "file-hash",
    "name": "File Hash / Checksum",
    "desc": "SHA-256, SHA-384, SHA-512 and SHA-1 of any file, verify downloads",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "files",
      "security"
    ]
  },
  {
    "slug": "totp-generator",
    "name": "2FA Code Generator (TOTP)",
    "desc": "Live authenticator codes from a secret or otpauth:// link, plus setup QR codes",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "security"
    ]
  },
  {
    "slug": "key-pair-generator",
    "name": "Key Pair Generator",
    "desc": "Ed25519, RSA and ECDSA keys as OpenSSH, PEM and JWK",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "security"
    ]
  },
  {
    "slug": "ssh-key-generator",
    "name": "SSH Key Generator",
    "desc": "id_ed25519 / id_rsa key pairs ready for ~/.ssh and GitHub",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "security"
    ]
  },
  {
    "slug": "rsa-key-generator",
    "name": "RSA Key Generator",
    "desc": "2048–4096-bit RSA keys in PEM (SPKI / PKCS#8)",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "security"
    ]
  },
  {
    "slug": "og-image-maker",
    "name": "Open Graph Image (1200×630)",
    "desc": "Link-preview images for websites and blogs",
    "primaryCategory": "developer",
    "categories": [
      "developer",
      "social"
    ]
  },
  {
    "slug": "markdown-editor",
    "name": "Markdown Editor",
    "desc": "Write Markdown with a live, sanitized preview",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "text-cleaner",
    "name": "Text Cleaner",
    "desc": "Trim, dedupe, sort and clean up messy text",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "word-counter",
    "name": "Word Counter",
    "desc": "Count words as you type or paste",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "case-converter",
    "name": "Case Converter",
    "desc": "UPPER, lower, Title, Sentence and code cases",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "markdown-preview",
    "name": "Markdown Preview",
    "desc": "Render a Markdown file full-width",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "text-analyzer",
    "name": "Text Analyzer",
    "desc": "Words, sentences, paragraphs, reading time",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "character-counter",
    "name": "Character Counter",
    "desc": "Characters with and without spaces, bytes",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "reading-time",
    "name": "Reading Time",
    "desc": "Estimate reading and speaking time",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "remove-duplicate-lines",
    "name": "Remove Duplicate Lines",
    "desc": "Keep the first of every repeated line",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "sort-lines",
    "name": "Sort Lines",
    "desc": "Alphabetical, natural or by length",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "reverse-lines",
    "name": "Reverse Lines",
    "desc": "Flip the order of lines",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "remove-empty-lines",
    "name": "Remove Empty Lines",
    "desc": "Delete blank lines",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "extract-urls",
    "name": "Extract URLs",
    "desc": "Pull every link out of text",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "extract-emails",
    "name": "Extract Emails",
    "desc": "Find every email address",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "extract-hashtags",
    "name": "Extract Hashtags",
    "desc": "Collect #hashtags from posts",
    "primaryCategory": "text",
    "categories": [
      "text",
      "social"
    ]
  },
  {
    "slug": "extract-mentions",
    "name": "Extract Mentions",
    "desc": "Collect @mentions from posts",
    "primaryCategory": "text",
    "categories": [
      "text",
      "social"
    ]
  },
  {
    "slug": "lorem-ipsum",
    "name": "Lorem Ipsum",
    "desc": "Placeholder paragraphs, sentences or words",
    "primaryCategory": "text",
    "categories": [
      "text",
      "design"
    ]
  },
  {
    "slug": "text-diff",
    "name": "Text Diff",
    "desc": "Compare two versions of any text",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "find-replace",
    "name": "Find & Replace",
    "desc": "Replace text with plain or regex search",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "line-numbers",
    "name": "Line Numbers",
    "desc": "Add or remove line numbers",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "markdown-to-html",
    "name": "Markdown to HTML",
    "desc": "Convert Markdown to clean, sanitized HTML",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "html-to-markdown",
    "name": "HTML to Markdown",
    "desc": "Convert HTML (sanitized first) into Markdown",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "markdown-toc",
    "name": "Markdown TOC Generator",
    "desc": "Table of contents with GitHub-style anchors",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "markdown-link-extractor",
    "name": "Markdown Link Extractor",
    "desc": "Every link, image and reference in a Markdown file",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "markdown-formatter",
    "name": "Markdown Formatter",
    "desc": "Consistent headings, bullets and spacing",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "duplicate-word-finder",
    "name": "Duplicate Word Finder",
    "desc": "Overused words and accidental doubles like “the the”",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "repeated-phrase-finder",
    "name": "Repeated Phrase Finder",
    "desc": "Phrases you used more than once",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "shuffle-lines",
    "name": "Shuffle Lines",
    "desc": "Randomize the order of lines",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "trim-whitespace",
    "name": "Trim Whitespace",
    "desc": "Remove spaces at the start and end of every line",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "remove-extra-spaces",
    "name": "Remove Extra Spaces",
    "desc": "Collapse runs of spaces into one",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "strip-html-tags",
    "name": "Strip HTML Tags",
    "desc": "Plain text from HTML markup",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "smart-quotes",
    "name": "Smart Quotes to Straight",
    "desc": "Replace curly quotes and apostrophes with straight ones",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "extract-numbers",
    "name": "Extract Numbers",
    "desc": "Pull every number out of text",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "extract-phone-numbers",
    "name": "Extract Phone Numbers",
    "desc": "Find phone numbers in text",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "sentence-counter",
    "name": "Sentence Counter",
    "desc": "Sentences, average length and readability",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "paragraph-counter",
    "name": "Paragraph Counter",
    "desc": "How many paragraphs, words per paragraph",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "line-counter",
    "name": "Line Counter",
    "desc": "Lines, blank lines and the longest line",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "markdown-diff",
    "name": "Markdown Diff",
    "desc": "Compare two Markdown documents line by line",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "fancy-text-generator",
    "name": "Fancy Text Generator",
    "desc": "30 Unicode styles: bold, script, bubbles, upside-down, that paste anywhere",
    "primaryCategory": "text",
    "categories": [
      "text",
      "social"
    ]
  },
  {
    "slug": "bold-text-generator",
    "name": "Bold Text Generator",
    "desc": "𝐁𝐨𝐥𝐝 Unicode text for posts and bios",
    "primaryCategory": "text",
    "categories": [
      "text",
      "social"
    ]
  },
  {
    "slug": "italic-text-generator",
    "name": "Italic Text Generator",
    "desc": "𝘐𝘵𝘢𝘭𝘪𝘤 Unicode text that pastes anywhere",
    "primaryCategory": "text",
    "categories": [
      "text",
      "social"
    ]
  },
  {
    "slug": "cursive-text-generator",
    "name": "Cursive Text Generator",
    "desc": "𝒮𝒸𝓇𝒾𝓅𝓉 and cursive Unicode letters",
    "primaryCategory": "text",
    "categories": [
      "text",
      "social"
    ]
  },
  {
    "slug": "strikethrough-text",
    "name": "Strikethrough Text",
    "desc": "S̶t̶r̶i̶k̶e̶ through text with combining marks",
    "primaryCategory": "text",
    "categories": [
      "text",
      "social"
    ]
  },
  {
    "slug": "upside-down-text",
    "name": "Upside Down Text",
    "desc": "Flip text upside down (ʇxǝʇ uʍop ǝpısdn)",
    "primaryCategory": "text",
    "categories": [
      "text",
      "social"
    ]
  },
  {
    "slug": "small-caps-text",
    "name": "Small Caps Text",
    "desc": "sᴍᴀʟʟ ᴄᴀᴘs Unicode text",
    "primaryCategory": "text",
    "categories": [
      "text",
      "social"
    ]
  },
  {
    "slug": "bubble-text",
    "name": "Bubble Text",
    "desc": "Ⓒⓘⓡⓒⓛⓔⓓ and squared letters",
    "primaryCategory": "text",
    "categories": [
      "text",
      "social"
    ]
  },
  {
    "slug": "fancy-to-plain-text",
    "name": "Fancy Text to Plain Text",
    "desc": "Turn Unicode-styled text back into normal letters",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "text-redactor",
    "name": "Text Redactor",
    "desc": "Black out emails, phone numbers, cards and names",
    "primaryCategory": "text",
    "categories": [
      "text",
      "security"
    ]
  },
  {
    "slug": "encrypt-text",
    "name": "Encrypt Text",
    "desc": "Turn a message into password-protected Base64",
    "primaryCategory": "text",
    "categories": [
      "text",
      "security"
    ]
  },
  {
    "slug": "decrypt-text",
    "name": "Decrypt Text",
    "desc": "Read a message encrypted with Encrypt Text",
    "primaryCategory": "text",
    "categories": [
      "text",
      "security"
    ]
  },
  {
    "slug": "gradient-generator",
    "name": "Gradient Generator",
    "desc": "Linear, radial and conic CSS gradients",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "svg-tools",
    "name": "SVG Viewer",
    "desc": "Preview and inspect SVG safely",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "palette-generator",
    "name": "Palette Generator",
    "desc": "Harmonies, shades, tints and full scales",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "css-shadow",
    "name": "Shadow Generator",
    "desc": "Layered CSS box-shadows with live preview",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "border-radius",
    "name": "Border Radius",
    "desc": "Per-corner border-radius CSS",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "type-scale",
    "name": "Type Scale",
    "desc": "Modular typographic scale as CSS",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "font-pairing",
    "name": "Font Pairing",
    "desc": "Try heading and body font combinations",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "font-inspector",
    "name": "Font Preview",
    "desc": "Preview local font files and type specimens",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "svg-optimizer",
    "name": "SVG Optimizer",
    "desc": "Minify SVG and strip editor metadata",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "svg-inspector",
    "name": "SVG Inspector",
    "desc": "viewBox, dimensions, elements and safety report",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "spacing-calculator",
    "name": "Spacing Calculator",
    "desc": "px ⇄ rem and spacing scales as CSS tokens",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "text-shadow-generator",
    "name": "Text Shadow Generator",
    "desc": "Layered, 3D and neo-brutal text shadows",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "glassmorphism-generator",
    "name": "Glassmorphism Generator",
    "desc": "Frosted-glass cards with backdrop blur",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "neumorphism-generator",
    "name": "Neumorphism Generator",
    "desc": "Soft UI surfaces: flat, concave, convex, pressed",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "neo-brutalism-generator",
    "name": "Neo-Brutalism Generator",
    "desc": "Thick borders, hard shadows and tactile states",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "css-button-generator",
    "name": "CSS Button Generator",
    "desc": "Solid, outline, soft and neo-brutal buttons with hover states",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "css-blob-generator",
    "name": "CSS Blob Generator",
    "desc": "Organic blob shapes with pure border-radius",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "css-noise-generator",
    "name": "CSS Noise Generator",
    "desc": "Grain texture as a tiny inline SVG",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "responsive-font-calculator",
    "name": "Responsive Font Calculator",
    "desc": "Font size that scales with the viewport, as clamp()",
    "primaryCategory": "design",
    "categories": [
      "design"
    ]
  },
  {
    "slug": "aspect-ratio",
    "name": "Aspect Ratio Calculator",
    "desc": "Calculate and scale dimensions by ratio",
    "primaryCategory": "design",
    "categories": [
      "design",
      "utilities"
    ]
  },
  {
    "slug": "dpi-calculator",
    "name": "DPI & Print Size",
    "desc": "Pixels, inches and DPI for printing",
    "primaryCategory": "design",
    "categories": [
      "design",
      "utilities"
    ]
  },
  {
    "slug": "file-inspector",
    "name": "File Inspector",
    "desc": "Type, signature, metadata and hex for any file",
    "primaryCategory": "files",
    "categories": [
      "files",
      "security"
    ]
  },
  {
    "slug": "zip-tool",
    "name": "ZIP Extractor",
    "desc": "Browse a ZIP and extract selected files",
    "primaryCategory": "files",
    "categories": [
      "files"
    ]
  },
  {
    "slug": "zip-create",
    "name": "ZIP Creator",
    "desc": "Bundle files and folders into a ZIP",
    "primaryCategory": "files",
    "categories": [
      "files"
    ]
  },
  {
    "slug": "file-type-detector",
    "name": "File Type Detector",
    "desc": "Identify a file by its contents, not its name",
    "primaryCategory": "files",
    "categories": [
      "files"
    ]
  },
  {
    "slug": "file-size-analyzer",
    "name": "File Size Analyzer",
    "desc": "See what takes up space in a folder",
    "primaryCategory": "files",
    "categories": [
      "files"
    ]
  },
  {
    "slug": "batch-rename",
    "name": "Batch Rename",
    "desc": "Rename many files with patterns, then download as ZIP",
    "primaryCategory": "files",
    "categories": [
      "files"
    ]
  },
  {
    "slug": "duplicate-files",
    "name": "Duplicate File Finder",
    "desc": "Find identical files by content hash",
    "primaryCategory": "files",
    "categories": [
      "files"
    ]
  },
  {
    "slug": "file-compare",
    "name": "File Compare",
    "desc": "Check whether two files are byte-for-byte identical",
    "primaryCategory": "files",
    "categories": [
      "files"
    ]
  },
  {
    "slug": "folder-inspector",
    "name": "Folder Overview",
    "desc": "Count files by type across a dropped folder",
    "primaryCategory": "files",
    "categories": [
      "files"
    ]
  },
  {
    "slug": "zip-browser",
    "name": "Archive Browser",
    "desc": "Look inside ZIP files without extracting",
    "primaryCategory": "files",
    "categories": [
      "files"
    ]
  },
  {
    "slug": "encrypt-file",
    "name": "Encrypt File",
    "desc": "Lock any file with a password (AES-256-GCM)",
    "primaryCategory": "files",
    "categories": [
      "files",
      "security"
    ]
  },
  {
    "slug": "decrypt-file",
    "name": "Decrypt File",
    "desc": "Open a .enc file encrypted with Encrypt File",
    "primaryCategory": "files",
    "categories": [
      "files",
      "security"
    ]
  },
  {
    "slug": "scientific-calculator-pro",
    "name": "Scientific Calculator Pro",
    "desc": "Full scientific calculator: trig, logs, powers, roots, factorials, nCr, memory and history",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "unit-converter",
    "name": "Unit Converter",
    "desc": "Length, mass, temperature, data, speed and more",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "compound-interest",
    "name": "Compound Interest",
    "desc": "Growth with contributions, year by year",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "length-converter",
    "name": "Length Converter",
    "desc": "Convert length units instantly",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "weight-converter",
    "name": "Weight Converter",
    "desc": "Convert weight units instantly",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "temperature-converter",
    "name": "Temperature Converter",
    "desc": "Convert temperature units instantly",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "speed-converter",
    "name": "Speed Converter",
    "desc": "Convert speed units instantly",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "area-converter",
    "name": "Area Converter",
    "desc": "Convert area units instantly",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "volume-converter",
    "name": "Volume Converter",
    "desc": "Convert volume units instantly",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "bytes-converter",
    "name": "Bytes Converter",
    "desc": "Convert bytes units instantly",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "percentage-calculator",
    "name": "Percentage Calculator",
    "desc": "Percent of, what percent, change and difference",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "percentage-change",
    "name": "Percentage Change",
    "desc": "Increase or decrease between two values",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "ratio-calculator",
    "name": "Ratio Calculator",
    "desc": "Simplify ratios and solve a : b = c : x",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "cagr-calculator",
    "name": "CAGR Calculator",
    "desc": "Compound annual growth rate between two values",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "loan-calculator",
    "name": "Loan Calculator",
    "desc": "Monthly payment, total interest and amortization",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "emi-calculator",
    "name": "EMI Calculator",
    "desc": "Equated monthly installment for any loan",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "discount-calculator",
    "name": "Discount Calculator",
    "desc": "Sale price, savings and stacked discounts",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "tip-calculator",
    "name": "Tip Calculator",
    "desc": "Tip and split the bill",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "time-calculator",
    "name": "Time Calculator",
    "desc": "Add and subtract hours, minutes and seconds",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "date-difference",
    "name": "Date Difference",
    "desc": "Days, weeks and business days between dates",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "timezone-converter",
    "name": "Time Zone Converter",
    "desc": "Compare a moment across time zones",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "resolution-calculator",
    "name": "Resolution Calculator",
    "desc": "Megapixels, aspect ratio and pixel density",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "scientific-calculator",
    "name": "Scientific Calculator",
    "desc": "Trigonometry, logs, powers, factorials and history",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "simple-interest",
    "name": "Simple Interest",
    "desc": "Interest on a principal without compounding",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "business"
    ]
  },
  {
    "slug": "sip-calculator",
    "name": "SIP Calculator",
    "desc": "Future value of a monthly investment plan",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "inflation-calculator",
    "name": "Inflation Calculator",
    "desc": "Future cost and purchasing power over time",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "savings-goal",
    "name": "Savings Goal Calculator",
    "desc": "How long until you reach a savings target",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "rule-of-72",
    "name": "Rule of 72",
    "desc": "Years for an investment to double",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "unit-price",
    "name": "Unit Price Comparison",
    "desc": "Which pack is better value per gram, ml or piece",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "vat-calculator",
    "name": "VAT / GST / Sales Tax",
    "desc": "Add or remove tax from a price",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "business"
    ]
  },
  {
    "slug": "average-calculator",
    "name": "Average Calculator",
    "desc": "Mean, sum and count of a list of numbers",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "weighted-average",
    "name": "Weighted Average",
    "desc": "Average where each value has a weight",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "prime-checker",
    "name": "Prime Number Checker",
    "desc": "Is it prime? Prime factorization and the next prime",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "gcd-lcm",
    "name": "GCD & LCM Calculator",
    "desc": "Greatest common divisor and least common multiple",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "factorial-calculator",
    "name": "Factorial Calculator",
    "desc": "Exact n! for large numbers",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "exponent-calculator",
    "name": "Exponent & Root Calculator",
    "desc": "Powers and nth roots",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "logarithm-calculator",
    "name": "Logarithm Calculator",
    "desc": "log in any base, ln and log₂",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "modulo-calculator",
    "name": "Modulo Calculator",
    "desc": "Modulo vs. remainder, and the integer quotient",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "quadratic-solver",
    "name": "Quadratic Equation Solver",
    "desc": "Real and complex roots of ax² + bx + c",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "fraction-calculator",
    "name": "Fraction Calculator",
    "desc": "Add, subtract, multiply and divide fractions",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "split-bill",
    "name": "Split Bill Calculator",
    "desc": "Split a bill and tip between people",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "proportion-calculator",
    "name": "Proportion Calculator",
    "desc": "Solve a : b = c : x and simplify ratios",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "mortgage-calculator",
    "name": "Mortgage Calculator",
    "desc": "Monthly payment, total interest and amortization",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "business"
    ]
  },
  {
    "slug": "world-clock",
    "name": "World Clock",
    "desc": "Current time across cities and time zones",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "qr-generator",
    "name": "QR Code Generator",
    "desc": "Links, text, Wi-Fi, contacts and more, PNG or SVG",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "business",
      "social"
    ]
  },
  {
    "slug": "wifi-qr",
    "name": "Wi-Fi QR Code",
    "desc": "Let guests join your Wi-Fi by scanning",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "vcard-qr",
    "name": "Contact QR Code (vCard)",
    "desc": "A scannable business card",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "business"
    ]
  },
  {
    "slug": "qr-scanner",
    "name": "QR Code Scanner",
    "desc": "Read QR codes from images, screenshots or your camera",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "barcode-generator",
    "name": "Barcode Generator",
    "desc": "Code 128, EAN-13, UPC-A, EAN-8 and Code 39",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "business"
    ]
  },
  {
    "slug": "ean-barcode",
    "name": "EAN-13 Barcode",
    "desc": "Retail product barcodes with automatic check digit",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "upc-barcode",
    "name": "UPC-A Barcode",
    "desc": "US/Canada retail barcodes",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "week-number",
    "name": "Week Number",
    "desc": "ISO week number, day of year and week date ranges",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "iso-8601-formatter",
    "name": "ISO 8601 Formatter",
    "desc": "A date in ISO 8601, RFC 2822, Unix and more",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "relative-time",
    "name": "Relative Time",
    "desc": "“3 days ago” or “in 2 hours” for any date",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "countdown-timer",
    "name": "Countdown",
    "desc": "Live countdown to (or time since) any date",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "duration-calculator",
    "name": "Duration Calculator",
    "desc": "Add durations like 1h 30m + 2:20:00, convert to ISO 8601",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "working-days",
    "name": "Working Days Calculator",
    "desc": "Business days between dates, skipping weekends and holidays",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "add-days",
    "name": "Add / Subtract Days",
    "desc": "The date N days before or after another",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "random-number",
    "name": "Random Number Generator",
    "desc": "Secure random numbers in any range, unique or sorted",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "random-color",
    "name": "Random Color Generator",
    "desc": "Random colors with HEX, RGB and HSL",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "random-name",
    "name": "Random Name Generator",
    "desc": "Made-up names and usernames for testing",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "random-picker",
    "name": "Random Picker",
    "desc": "Pick winners or shuffle a list fairly",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "dice-roller",
    "name": "Dice Roller & Coin Flip",
    "desc": "Roll any dice (d4–d100) or flip a coin",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "roman-numerals",
    "name": "Roman Numeral Converter",
    "desc": "Numbers to Roman numerals and back (1–3999)",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "number-to-words",
    "name": "Number to Words",
    "desc": "Write any number out in English words",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "amount-in-words",
    "name": "Amount in Words (Cheque Writer)",
    "desc": "Money amounts written out for cheques and invoices",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "business"
    ]
  },
  {
    "slug": "stopwatch",
    "name": "Stopwatch",
    "desc": "Precise stopwatch with lap times",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "timer",
    "name": "Countdown Timer",
    "desc": "Minutes-and-seconds timer with an alarm",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "pomodoro-timer",
    "name": "Pomodoro Timer",
    "desc": "Focus and break rounds (25/5/15) with sound",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "bmi-calculator",
    "name": "BMI Calculator",
    "desc": "Body mass index and the healthy weight range for your height",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "calorie-calculator",
    "name": "Calorie Calculator (TDEE)",
    "desc": "Daily calories to maintain, lose or gain weight",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "age-calculator",
    "name": "Age Calculator",
    "desc": "Exact age in years, months and days, and the next birthday",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "fuel-cost-calculator",
    "name": "Fuel Cost Calculator",
    "desc": "Trip fuel cost from distance, economy and price",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "electricity-cost-calculator",
    "name": "Electricity Cost Calculator",
    "desc": "Running cost of a device per day, month and year",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "pace-calculator",
    "name": "Running Pace Calculator",
    "desc": "Pace, speed and race-time predictions",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "tone-generator",
    "name": "Tone Generator",
    "desc": "Sine, square, saw and triangle tones at any frequency",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "media"
    ]
  },
  {
    "slug": "noise-generator",
    "name": "White / Pink / Brown Noise",
    "desc": "Noise for focus, sleep or acoustic testing",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "media"
    ]
  },
  {
    "slug": "metronome",
    "name": "Metronome",
    "desc": "Accurate clicks with accents, 30–260 BPM",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "media"
    ]
  },
  {
    "slug": "salary-calculator",
    "name": "Hourly ↔ Annual Salary",
    "desc": "Convert between hourly, weekly, monthly and yearly pay",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "business"
    ]
  },
  {
    "slug": "roi-calculator",
    "name": "ROI Calculator",
    "desc": "Return on investment, with annualized return",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "business"
    ]
  },
  {
    "slug": "freelance-rate-calculator",
    "name": "Freelance Rate Calculator",
    "desc": "Hourly and day rate from your income goal, costs and tax",
    "primaryCategory": "utilities",
    "categories": [
      "utilities",
      "business"
    ]
  },
  {
    "slug": "invoice-generator",
    "name": "Invoice Generator",
    "desc": "Professional invoices with line items, tax and discounts, saved as PDF",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "receipt-generator",
    "name": "Receipt Generator",
    "desc": "Payment receipts as printable PDFs",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "quote-generator",
    "name": "Quote / Estimate Generator",
    "desc": "Price quotes with validity dates",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "bill-generator",
    "name": "Simple Bill Generator",
    "desc": "A quick bill for a customer",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "expense-report",
    "name": "Expense Report",
    "desc": "Itemized expenses for reimbursement",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "packing-slip",
    "name": "Packing Slip",
    "desc": "Shipment contents without prices",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "profit-margin",
    "name": "Profit Margin Calculator",
    "desc": "Margin, markup and profit from cost and price",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "markup-calculator",
    "name": "Markup Calculator",
    "desc": "Selling price from cost and markup",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "break-even-calculator",
    "name": "Break-even Calculator",
    "desc": "Units and revenue needed to cover costs",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "revenue-calculator",
    "name": "Revenue Calculator",
    "desc": "Revenue now and projected with monthly growth",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "commission-calculator",
    "name": "Commission Calculator",
    "desc": "Sales commission and total earnings",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "roas-calculator",
    "name": "ROAS Calculator",
    "desc": "Return on ad spend",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "conversion-rate",
    "name": "Conversion Rate Calculator",
    "desc": "Conversions as a share of visitors",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "ctr-calculator",
    "name": "CTR Calculator",
    "desc": "Click-through rate from impressions and clicks",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "cpm-calculator",
    "name": "CPM Calculator",
    "desc": "Cost per thousand impressions",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "cpc-calculator",
    "name": "CPC Calculator",
    "desc": "Cost per click",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "invoice-hours",
    "name": "Timesheet to Invoice",
    "desc": "Turn hours × rate into an invoice",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "purchase-order",
    "name": "Purchase Order Generator",
    "desc": "Purchase orders to send to suppliers",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "proforma-invoice",
    "name": "Proforma Invoice",
    "desc": "A preliminary invoice for quotes and customs",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "credit-note",
    "name": "Credit Note",
    "desc": "Credit notes for refunds and invoice corrections",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "social-image-maker",
    "name": "Social Image Maker",
    "desc": "Post images for every platform, photo, background, headline",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "social-character-counter",
    "name": "Social Character Counter",
    "desc": "Live limits for X, Instagram, LinkedIn, TikTok, YouTube, SEO and SMS",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "caption-formatter",
    "name": "Caption Formatter",
    "desc": "Instagram-safe line breaks and tidy hashtags",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "social-image-resizer",
    "name": "Social Image Resizer",
    "desc": "Fit a photo to any platform size with safe areas",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "instagram-post-image",
    "name": "Instagram Post (1080×1080)",
    "desc": "Square posts",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "instagram-story-image",
    "name": "Instagram Story (1080×1920)",
    "desc": "Stories and Reels covers with safe areas",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "x-post-image",
    "name": "X / Twitter Post Image (1600×900)",
    "desc": "In-feed images that don’t get cropped",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "x-header-image",
    "name": "X / Twitter Header (1500×500)",
    "desc": "Profile header with avatar overlap guide",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "linkedin-post-image",
    "name": "LinkedIn Post (1200×627)",
    "desc": "Feed images and article covers",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "linkedin-banner-image",
    "name": "LinkedIn Banner (1584×396)",
    "desc": "Profile background banner",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "youtube-thumbnail-image",
    "name": "YouTube Thumbnail (1280×720)",
    "desc": "Bold thumbnails with big readable text",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "youtube-banner-image",
    "name": "YouTube Banner (2560×1440)",
    "desc": "Channel art with the TV/desktop/mobile safe area",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "profile-picture-maker",
    "name": "Profile Picture Maker",
    "desc": "Square or round avatars from any photo",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "line-break-formatter",
    "name": "Line Break Formatter",
    "desc": "Keep blank lines in Instagram and LinkedIn posts",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "hashtag-formatter",
    "name": "Hashtag Formatter",
    "desc": "Turn words into clean, unique #CamelCase hashtags",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "thread-splitter",
    "name": "Thread Splitter",
    "desc": "Split long text into numbered posts for X, Threads, Bluesky or Mastodon",
    "primaryCategory": "social",
    "categories": [
      "social"
    ]
  },
  {
    "slug": "password-generator",
    "name": "Password Generator",
    "desc": "Strong random passwords with entropy estimate",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "exif-viewer",
    "name": "EXIF Viewer",
    "desc": "See exactly what your photos reveal",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "exif-remover",
    "name": "EXIF Remover",
    "desc": "Remove location and camera data from photos",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "jwt-inspect",
    "name": "Token Inspector",
    "desc": "Check a JWT’s claims and expiry before using it",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "pin-generator",
    "name": "PIN Generator",
    "desc": "Random numeric PINs",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "audio-inspector",
    "name": "Audio Inspector",
    "desc": "Format, duration, sample rate, tags and waveform",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "audio-trimmer",
    "name": "Audio Trimmer",
    "desc": "Cut a section of audio and save it as WAV",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "video-frames",
    "name": "Video Frame Extractor",
    "desc": "Save frames at any time or interval as images",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "video-trim",
    "name": "Trim Video",
    "desc": "Cut a clip out of a video and save it (re-encoded in real time)",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "audio-waveform",
    "name": "Waveform Viewer",
    "desc": "Render a waveform image for any audio file",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "video-inspector",
    "name": "Video Metadata",
    "desc": "Duration, resolution and frame preview",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "video-thumbnails",
    "name": "Video Thumbnails",
    "desc": "A grid of evenly spaced thumbnails from a video",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "video-to-gif",
    "name": "Video to GIF",
    "desc": "Turn a short clip into an animated GIF",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "audio-spectrogram",
    "name": "Audio Spectrogram",
    "desc": "See frequencies over time; find the dominant pitch",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "extract-audio",
    "name": "Extract Audio from Video",
    "desc": "Save a video’s soundtrack as WAV (trim and fade optional)",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "audio-volume",
    "name": "Change Audio Volume",
    "desc": "Make audio louder or quieter, with fades",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "audio-fade",
    "name": "Audio Fade In / Out",
    "desc": "Add smooth fades to a clip",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "video-crop",
    "name": "Crop Video",
    "desc": "Crop to 1:1, 9:16, 4:5 or 16:9",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "video-compress",
    "name": "Compress Video",
    "desc": "Smaller video by lowering resolution and bitrate",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "video-resize",
    "name": "Resize Video",
    "desc": "Scale a video down to any size",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "mute-video",
    "name": "Remove Audio from Video",
    "desc": "A silent copy of your video",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "gif-maker-media",
    "name": "Images to GIF",
    "desc": "Turn a set of images into an animated GIF",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "screen-recorder",
    "name": "Screen Recorder",
    "desc": "Record your screen, a window or a tab, with mic and system audio",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "webcam-recorder",
    "name": "Webcam Recorder",
    "desc": "Record video from your camera and microphone",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "voice-recorder",
    "name": "Voice Recorder",
    "desc": "Record audio from your microphone, save as WebM/M4A or WAV",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "audio-speed",
    "name": "Change Audio Speed",
    "desc": "Speed up or slow down audio (pitch follows, like a tape)",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "audio-tempo",
    "name": "Change Tempo (Keep Pitch)",
    "desc": "Faster or slower audio without the chipmunk effect",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "audio-pitch",
    "name": "Pitch Shifter",
    "desc": "Shift pitch up or down in semitones, keeping the length",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "reverse-audio",
    "name": "Reverse Audio",
    "desc": "Play a recording backwards",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "normalize-audio",
    "name": "Normalize Audio",
    "desc": "Raise the level so the loudest peak hits a target",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "remove-silence",
    "name": "Remove Silence",
    "desc": "Cut long pauses and trim silent starts and ends",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "stereo-to-mono",
    "name": "Stereo ↔ Mono",
    "desc": "Mix to mono, duplicate to stereo, swap or extract channels",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "audio-converter",
    "name": "Audio to WAV Converter",
    "desc": "Convert MP3, M4A, Ogg, FLAC or video audio to WAV (16/24/32-bit, any sample rate)",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "audio-joiner",
    "name": "Audio Joiner",
    "desc": "Merge several audio files into one, with gaps or crossfades",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "frequency-sweep",
    "name": "Frequency Sweep",
    "desc": "A tone gliding from low to high, test speakers and hearing",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "binaural-beats",
    "name": "Binaural Beats",
    "desc": "Slightly different tones in each ear (headphones)",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "dtmf-generator",
    "name": "DTMF Tone Generator",
    "desc": "Telephone keypad tones for any number",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "video-rotate",
    "name": "Rotate / Flip Video",
    "desc": "Turn a sideways video upright or mirror it",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "video-speed",
    "name": "Change Video Speed",
    "desc": "Speed up or slow down a video (audio pitch is kept)",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "video-converter",
    "name": "Video Converter (WebM / MP4)",
    "desc": "Re-encode a video to WebM or MP4, whatever this browser can encode",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "ipv4-subnet-calculator",
    "name": "IPv4 Subnet Calculator",
    "desc": "Network, broadcast, usable hosts, mask and wildcard for any IPv4 CIDR",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ipv6-subnet-calculator",
    "name": "IPv6 Subnet Calculator",
    "desc": "Network range and size for any IPv6 prefix",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "supernet-calculator",
    "name": "Supernet Calculator",
    "desc": "Smallest prefix covering several networks, and the extra addresses it adds",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "vlsm-calculator",
    "name": "VLSM Calculator",
    "desc": "Allocate subnets of different sizes from a base CIDR",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "subnet-planner",
    "name": "Subnet Planner",
    "desc": "Plan host counts into sized subnets with a utilization table",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "cidr-summarize",
    "name": "CIDR Aggregator",
    "desc": "Merge addresses, CIDR blocks and ranges into the shortest list, IPv4 and IPv6",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "cidr-compare",
    "name": "CIDR Compare",
    "desc": "Compare two CIDR blocks (size, containment, order)",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "cidr-contains",
    "name": "CIDR Contains",
    "desc": "Check whether one CIDR contains another or an IP",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "cidr-overlap",
    "name": "CIDR Overlap",
    "desc": "Check overlap between two CIDRs and compute the shared range",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "cidr-diff",
    "name": "CIDR Difference",
    "desc": "Subtract CIDR ranges and list resulting blocks",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "cidr-gaps",
    "name": "CIDR Gaps",
    "desc": "Find missing ranges between CIDRs",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "cidr-allocator",
    "name": "CIDR Allocator",
    "desc": "Hand out sequential subnets from a pool",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "cidr-next-available",
    "name": "Next Available IP",
    "desc": "First free address after a used list",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "cidr-mask-converter",
    "name": "Mask Converter",
    "desc": "CIDR prefix ↔ subnet mask both ways",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "cidr-wildcard",
    "name": "Wildcard Mask",
    "desc": "Compute the wildcard (ACL) mask of a prefix",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ip-range-to-cidrs",
    "name": "Range to CIDR",
    "desc": "Convert an IP range into minimal CIDR list",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ipv6-expand",
    "name": "IPv6 Expand",
    "desc": "Full 8-group expanded form of an IPv6 address",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ipv6-compress",
    "name": "IPv6 Compress",
    "desc": "RFC 5952 compressed form of an IPv6 address",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ipv6-normalize",
    "name": "IPv6 Normalize",
    "desc": "Canonical form, lowercase, zone-id stripped",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ipv6-zone-id",
    "name": "IPv6 Zone ID",
    "desc": "Split address and zone/scope identifier",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ipv4-to-ipv6",
    "name": "IPv4 to IPv6",
    "desc": "IPv4-mapped and NAT64 embeddings",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ipv6-to-ipv4",
    "name": "IPv6 to IPv4",
    "desc": "Extract embedded IPv4 from mapped/NAT64 addresses",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "eui64-from-mac",
    "name": "EUI-64 from MAC",
    "desc": "Build an EUI-64 interface identifier from a MAC",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ipv6-link-local",
    "name": "Link-local from MAC",
    "desc": "fe80::/64 link-local address from a MAC",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "solicited-node",
    "name": "Solicited-node Multicast",
    "desc": "ff02::1:ffXX:XXXX solicited-node address for IPv6",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "nat64-address",
    "name": "NAT64 Address",
    "desc": "Embed IPv4 into a NAT64 prefix (default 64:ff9b::/96)",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "teredo-info",
    "name": "Teredo Prefix Info",
    "desc": "Explain the Teredo 2001:0000::/32 structure of an address",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ula-generator",
    "name": "ULA Generator",
    "desc": "Random unique local address fd00::/8 with proper L bit",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "random-ip",
    "name": "Random IP Generator",
    "desc": "Random addresses inside any IPv4 or IPv6 network",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ip-enumerate",
    "name": "Enumerate IP Range",
    "desc": "List addresses in a range (capped)",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "nth-ip",
    "name": "Nth IP",
    "desc": "Address N steps after a base IP",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ip-distance",
    "name": "IP Distance",
    "desc": "Numeric distance between two IPv4 addresses",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ip-validator",
    "name": "IP Validator",
    "desc": "Validate IPv4/IPv6/CIDR syntax",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ip-regex",
    "name": "IP Regex Generator",
    "desc": "Regex matching an IPv4 address or CIDR",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ip-representations",
    "name": "IP Address Converter",
    "desc": "IPv4 and IPv6 as integer, hex, octal, binary, mapped and PTR forms",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "mac-formats",
    "name": "MAC Formats",
    "desc": "Convert MAC between colon, hyphen, Cisco dot and bare forms",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-record-generator",
    "name": "DNS Record Generator",
    "desc": "Build A, AAAA, MX, TXT, SRV, CAA, PTR, NAPTR, SPF, SSHFP, TLSA, SVCB/HTTPS, LOC, DS records",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-bulk-a-aaaa",
    "name": "Bulk A/AAAA Records",
    "desc": "Generate A/AAAA records for a list of hostnames",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "spf-builder",
    "name": "SPF Builder",
    "desc": "Compose a v=spf1 record from mechanisms",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dmarc-builder",
    "name": "DMARC Builder",
    "desc": "Build a DMARC policy record with rua/ruf reporting",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dkim-keygen",
    "name": "DKIM Key Generator",
    "desc": "RSA key pair with a ready-to-publish DNS record and private key",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dnssec-ds",
    "name": "DNSSEC DS Generator",
    "desc": "Key tag and SHA-256/SHA-384 DS digest of a DNSKEY",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dnssec-nsec3",
    "name": "NSEC3 Hash",
    "desc": "RFC 5155 iterated SHA-1 hash of a name",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dnssec-dnskey-tag",
    "name": "DNSKEY Key Tag",
    "desc": "Compute the key tag of a DNSKEY record",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-txt-escape",
    "name": "TXT Escape / Chunk",
    "desc": "Escape and split long strings into 255-char TXT chunks",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "idn-punycode",
    "name": "IDN / Punycode",
    "desc": "Convert internationalized domain names to ACE form",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-label-normalizer",
    "name": "DNS Label Normalizer",
    "desc": "Validate and normalize DNS labels (length, charset)",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-record-validator",
    "name": "DNS Record Validator",
    "desc": "Sanity-check common record syntax",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "reverse-zone",
    "name": "Reverse Zone Generator",
    "desc": "Complete in-addr.arpa or ip6.arpa zone files with PTR records from a network",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-ttl",
    "name": "TTL Calculator",
    "desc": "Human-readable TTL and seconds conversion",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-edns-size",
    "name": "DNS Response Size Estimator",
    "desc": "Estimate the size of a DNS answer and its truncation or fragmentation risk",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-zone-stats",
    "name": "Zone Stats",
    "desc": "Count record types in a pasted zone file",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-zone-diff",
    "name": "Zone Diff",
    "desc": "Compare two zone files record by record",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-zone-linter",
    "name": "Zone Linter",
    "desc": "Lint a zone file for common mistakes",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dhcp-option-encoder",
    "name": "DHCP Option Encoder",
    "desc": "Encode any DHCPv4 option, including 43, 61, 82, 119 and 121",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dhcp-lease",
    "name": "DHCP Lease Calculator",
    "desc": "T1/T2/lease timers from a lease duration",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dhcpv6-duid",
    "name": "DHCPv6 DUID Generator",
    "desc": "DUID-LLT and DUID-LL for IPv6 clients",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dhcpv6-iaid",
    "name": "DHCPv6 IAID Calculator",
    "desc": "Derive an IAID from a MAC address",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dhcp-snippets",
    "name": "DHCP Server Snippets",
    "desc": "Scope configuration for Kea, ISC dhcpd, dnsmasq and Windows Server",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-lookup",
    "name": "DNS Lookup (DoH)",
    "desc": "Resolve A/AAAA/MX/TXT/NS/SOA/CNAME via DNS-over-HTTPS",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-propagation",
    "name": "DNS Propagation",
    "desc": "Compare answers across Google, Cloudflare and Quad9",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-reverse-lookup",
    "name": "Reverse DNS Lookup",
    "desc": "PTR record of an IP via DoH",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-query-performance",
    "name": "DNS Query Performance",
    "desc": "Measure DoH response times per resolver",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-dmarc-check",
    "name": "DMARC Check",
    "desc": "Fetch and parse the _dmarc policy via DoH",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-spf-check",
    "name": "SPF Check (DoH)",
    "desc": "Evaluate an SPF policy recursively: lookups, authorised networks and errors",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-caa-check",
    "name": "Effective CAA Check (DoH)",
    "desc": "CAA policy that applies to a domain, inherited from parents if needed",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-mx-health",
    "name": "MX Health",
    "desc": "List MX hosts and their resolved addresses",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-dnssec-check",
    "name": "DNSSEC Check (DoH)",
    "desc": "Validation status and DS to DNSKEY match, computed locally",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dnsbl-check",
    "name": "DNSBL Check",
    "desc": "Check an IP against a DNS blocklist via DoH",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "csv-transpose",
    "name": "CSV Transpose",
    "desc": "Swap rows and columns of a CSV table",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-to-xml",
    "name": "CSV to XML",
    "desc": "Convert a CSV table to an XML document",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-to-yaml",
    "name": "CSV to YAML",
    "desc": "Convert CSV rows to a YAML list of objects",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-insert-column",
    "name": "CSV Insert Column",
    "desc": "Insert a new column at a given position",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-swap-columns",
    "name": "CSV Swap Columns",
    "desc": "Exchange two columns by index",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "csv-incomplete",
    "name": "CSV Incomplete Rows",
    "desc": "Find rows whose field count differs from the header",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "extract-substring",
    "name": "Extract Substring",
    "desc": "Cut a substring by start/end index (negatives count from the end)",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "hidden-chars",
    "name": "Hidden Character Detector",
    "desc": "Reveal zero-width spaces, BOM, NBSP and other invisible characters",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "palindrome-checker",
    "name": "Palindrome Checker",
    "desc": "Check whether a text reads the same backwards",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "create-palindrome",
    "name": "Palindrome Maker",
    "desc": "Turn any text into a palindrome",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "randomize-case",
    "name": "Randomize Case",
    "desc": "Randomly upper/lowercase every letter",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "censor-text",
    "name": "Censor Words",
    "desc": "Mask sensitive words with blocks",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "text-unwrap",
    "name": "Unwrap Lines",
    "desc": "Join wrapped lines into a single paragraph",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "wrap-text",
    "name": "Wrap Text",
    "desc": "Hard-wrap text at a given line width",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "truncate-text",
    "name": "Truncate Text",
    "desc": "Shorten text to a maximum length with an ellipsis",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "text-sum",
    "name": "Sum Numbers in Text",
    "desc": "Find all numbers in a text and compute their sum",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "arithmetic-sequence",
    "name": "Arithmetic Sequence",
    "desc": "Generate terms and sum of an arithmetic sequence",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "random-port",
    "name": "Random Port Generator",
    "desc": "Random TCP/UDP port in a given range",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "leap-year",
    "name": "Leap Year Checker",
    "desc": "Tell whether a year is a leap year",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "seconds-to-hms",
    "name": "Seconds to HH:MM:SS",
    "desc": "Convert a number of seconds to clock time",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "hms-to-seconds",
    "name": "HH:MM:SS to Seconds",
    "desc": "Convert clock time to total seconds",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "time-to-decimal",
    "name": "Time to Decimal Hours",
    "desc": "Convert HH:MM:SS to decimal hours",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "decimal-to-time",
    "name": "Decimal Hours to Time",
    "desc": "Convert decimal hours to HH:MM:SS",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "truncate-time",
    "name": "Truncate Time",
    "desc": "Round a time down to the hour or minute",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "days-between",
    "name": "Days Between Dates",
    "desc": "Number of days between two dates",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "crontab-guru",
    "name": "Crontab Guru (next runs)",
    "desc": "Compute the next execution times of a cron expression",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "merge-audio",
    "name": "Merge Audio Files",
    "desc": "Concatenate audio files into one WAV",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "image-opacity",
    "name": "Image Opacity",
    "desc": "Change the opacity of an image (PNG output)",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "image-recolor",
    "name": "Recolor Image",
    "desc": "Replace one color by another within a tolerance",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "transparent-bg",
    "name": "Transparent Background",
    "desc": "Make the border color transparent",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "passphrase-generator",
    "name": "Memorable Passphrase Generator",
    "desc": "Diceware-style passphrase from a 330-word list (GenSentinel wordlist)",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "api-key-generator",
    "name": "API Key Generator",
    "desc": "Random API key with optional prefix and charset",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "hex-key-generator",
    "name": "Secret Key Generator (Hex, Base64)",
    "desc": "Random keys of 4 to 128 bytes as hex, Base64 or Base64URL",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "django-secret-key",
    "name": "Django SECRET_KEY Generator",
    "desc": "Random 50-char key for Django settings",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "mongodb-objectid",
    "name": "MongoDB ObjectId Generator",
    "desc": "Random 24-char hex ObjectId with timestamp prefix",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "wifi-password-generator",
    "name": "WiFi Password Generator",
    "desc": "Ambiguity-free random WiFi password",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "alphanumeric-token",
    "name": "Alphanumeric Token",
    "desc": "Random URL-safe alphanumeric token",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "jwt-secret-generator",
    "name": "JWT Secret Generator",
    "desc": "Random base64 secret for signing JWTs",
    "primaryCategory": "security",
    "categories": [
      "security"
    ]
  },
  {
    "slug": "pdf-add-blank-page",
    "name": "PDF Add Blank Page",
    "desc": "Insert a blank page at any position",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-edit-metadata",
    "name": "PDF Edit Metadata",
    "desc": "Set title, author, subject, keywords and creator",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-form-fill",
    "name": "PDF Form Filler",
    "desc": "Fill AcroForm fields from name=value lines and flatten",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-invert-colors",
    "name": "PDF Invert Colors",
    "desc": "Render every page with inverted colors",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-to-greyscale",
    "name": "PDF to Greyscale",
    "desc": "Convert every page to grayscale",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-remove-annotations",
    "name": "PDF Remove Annotations",
    "desc": "Strip comments, highlights and other annotations",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-split-in-half",
    "name": "PDF Split Pages in Half",
    "desc": "Cut every page vertically into left/right halves",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-pages-to-zip",
    "name": "PDF Pages to ZIP",
    "desc": "Export every page as a PNG/JPG inside a ZIP",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-to-epub",
    "name": "PDF to EPUB",
    "desc": "Convert PDF text pages into a valid EPUB ebook",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "pdf-to-markdown",
    "name": "PDF to Markdown",
    "desc": "Extract page text as a Markdown document",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "svg-to-pdf",
    "name": "SVG to PDF",
    "desc": "Render SVG markup into a one-page PDF",
    "primaryCategory": "pdf",
    "categories": [
      "pdf"
    ]
  },
  {
    "slug": "currency-converter",
    "name": "Currency Converter",
    "desc": "Convert between 30+ currencies with a static rate table (no network)",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "wordle-solver",
    "name": "Wordle Solver",
    "desc": "Find 5-letter words matching a known pattern",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "anagram-solver",
    "name": "Anagram Solver",
    "desc": "Find words hidden in a set of letters",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "group-maker",
    "name": "Random Group Maker",
    "desc": "Shuffle names into random groups",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "bingo-card-generator",
    "name": "Bingo Card Generator",
    "desc": "Generate a random 5x5 bingo card",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "periodic-table",
    "name": "Periodic Table",
    "desc": "Lookup all 118 elements by number, symbol or name",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "emoji-picker",
    "name": "Emoji Picker",
    "desc": "Search and copy emojis by keyword",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "prompt-library",
    "name": "Prompt Library",
    "desc": "Ready-to-use prompts for common LLM tasks",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "mcp-config-generator",
    "name": "MCP Config Generator",
    "desc": "Build an MCP server JSON config",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "ai-instruction-diff",
    "name": "Instruction Diff",
    "desc": "Line-by-line diff of two system prompts",
    "primaryCategory": "text",
    "categories": [
      "text"
    ]
  },
  {
    "slug": "ai-cost-calculator",
    "name": "AI Cost Calculator",
    "desc": "Estimate LLM API cost per call and per month",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "context-window",
    "name": "LLM Context Window",
    "desc": "Context size and pricing of major models",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "model-comparison",
    "name": "Model Comparison",
    "desc": "Compare context and pricing of two LLMs",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "subtitle-studio",
    "name": "Subtitle Studio (SRT)",
    "desc": "Parse, inspect and re-export SRT subtitles",
    "primaryCategory": "media",
    "categories": [
      "media"
    ]
  },
  {
    "slug": "chart-maker",
    "name": "Chart Maker",
    "desc": "Turn label,value lines into a bar or line SVG chart",
    "primaryCategory": "data",
    "categories": [
      "data"
    ]
  },
  {
    "slug": "airgap-transfer",
    "name": "Airgap Transfer (QR chunks)",
    "desc": "Encode data into a ZIP of chunked QR codes for offline transfer",
    "primaryCategory": "developer",
    "categories": [
      "developer"
    ]
  },
  {
    "slug": "photo-collage",
    "name": "Photo Collage",
    "desc": "Arrange multiple images into a grid collage",
    "primaryCategory": "images",
    "categories": [
      "images"
    ]
  },
  {
    "slug": "notepad",
    "name": "Notepad",
    "desc": "Local-only notepad saved in the browser",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "todo-list",
    "name": "Todo List",
    "desc": "Local-only todo list with checkboxes",
    "primaryCategory": "utilities",
    "categories": [
      "utilities"
    ]
  },
  {
    "slug": "habit-tracker",
    "name": "Habit Tracker",
    "desc": "Mark a habit done each day, see a 30-day streak grid",
    "primaryCategory": "business",
    "categories": [
      "business"
    ]
  },
  {
    "slug": "cidr-alignment",
    "name": "CIDR Alignment Checker",
    "desc": "Check whether addresses sit on a prefix boundary, with the nearest aligned blocks",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "cidr-deaggregate",
    "name": "CIDR Deaggregator",
    "desc": "Split networks into equal subnets of a chosen prefix length, IPv4 and IPv6",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "cidr-cheatsheet",
    "name": "CIDR and Mask Cheat Sheet",
    "desc": "Every IPv4 prefix with mask, wildcard and host count, plus usual IPv6 prefix lengths",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dns-delegation-check",
    "name": "DNS Delegation, NS and SOA Check",
    "desc": "Trace the delegation chain, name servers, glue, SOA serial and timers via DoH",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "spf-flatten",
    "name": "SPF Flattener",
    "desc": "Resolve every include into IP networks to stay under the 10-lookup limit",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "sshfp-generator",
    "name": "SSHFP Record Generator",
    "desc": "SSH host key fingerprints for DNS from a public key or ssh-keyscan output",
    "primaryCategory": "network",
    "categories": [
      "network",
      "security"
    ]
  },
  {
    "slug": "tlsa-generator",
    "name": "TLSA / DANE Record Generator",
    "desc": "TLSA record computed locally from a PEM certificate or public key",
    "primaryCategory": "network",
    "categories": [
      "network",
      "security"
    ]
  },
  {
    "slug": "dnssec-cds-cdnskey",
    "name": "CDS and CDNSKEY Builder",
    "desc": "Automate DS updates at the parent zone, including the DNSSEC delete request",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dnssec-rrsig-planner",
    "name": "RRSIG Validity Planner",
    "desc": "Plan DNSSEC signature inception, expiration and renewal dates",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ptr-coverage-planner",
    "name": "PTR Coverage Planner",
    "desc": "Find missing or misnamed reverse DNS records in a network",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dhcp-option-decoder",
    "name": "DHCP Option Decoder",
    "desc": "Decode captured DHCP options: 43, 55, 61, 82, 119, 121 and more",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dhcp-option-43",
    "name": "DHCP Option 43 for Wi-Fi Controllers",
    "desc": "Cisco, Meraki, Ruckus, Aruba, UniFi and Extreme values with server snippets",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dhcp-pxe-profile",
    "name": "PXE Boot Profile Generator",
    "desc": "BIOS and UEFI network boot (options 66, 67, 93) for ISC, Kea, dnsmasq and Windows Server",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dhcp-fingerprint",
    "name": "DHCP Fingerprint Identifier",
    "desc": "Identify a device type from DHCP options 55 and 60, using a built-in database",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "dhcpv6-options",
    "name": "DHCPv6 Option Encoder",
    "desc": "DNS servers, domain search, prefix delegation and FQDN options (23, 24, 25, 39)",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "asn-lookup",
    "name": "ASN and BGP Prefix Lookup",
    "desc": "Origin AS, announced prefix, registry and country of an IP address, over DNS (DoH)",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "http-headers-analyzer",
    "name": "HTTP Headers Analyzer",
    "desc": "Audit pasted response headers: security, cookies, CORS, compression and redirects",
    "primaryCategory": "network",
    "categories": [
      "network",
      "security"
    ]
  },
  {
    "slug": "certificate-decoder",
    "name": "TLS Certificate Decoder",
    "desc": "Read PEM certificates and chains: names, dates, key and fingerprint, without upload",
    "primaryCategory": "network",
    "categories": [
      "network",
      "security"
    ]
  },
  {
    "slug": "network-command-builder",
    "name": "Network Diagnostic Commands",
    "desc": "Ready-to-run commands for TLS, ports, mail, AXFR, RDAP and IPv6 checks a browser cannot do",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "mtu-mss-calculator",
    "name": "MTU and MSS Calculator",
    "desc": "Usable MTU and TCP MSS behind PPPoE, GRE, VXLAN, WireGuard or IPsec",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "port-reference",
    "name": "TCP and UDP Port Reference",
    "desc": "Common ports with protocol, encryption status and purpose",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "ip-ranges-reference",
    "name": "Special IP Ranges Reference",
    "desc": "Private, CGNAT, documentation, multicast and reserved ranges, with address lookup",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "icmp-reference",
    "name": "ICMP and ICMPv6 Type Reference",
    "desc": "Message types and codes with their meaning in troubleshooting",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "multicast-reference",
    "name": "Multicast Address Reference",
    "desc": "Well-known IPv4 and IPv6 multicast groups and scopes",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
  {
    "slug": "network-concepts",
    "name": "Networking Concepts Explained",
    "desc": "Short notes on CIDR, VLSM, CGNAT, ARP and NDP, ASN, reverse DNS and IPv6 privacy",
    "primaryCategory": "network",
    "categories": [
      "network"
    ]
  },
];

export const TOOL_BY_SLUG: Record<string, ToolDef> = Object.fromEntries(
  TOOLS.map((t) => [t.slug, t])
);

export const CATEGORY_BY_ID: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryId, CategoryMeta>;

export const QUICK_ACTIONS: string[] = [
  'photo-editor',
  'image-compress',
  'image-convert',
  'pdf-merge',
  'pdf-split',
  'pdf-compress',
  'csv-studio',
  'json-formatter',
  'password-generator',
  'unit-converter',
  'zip-create',
  'word-counter',
];

export const MOST_USED: { num: string; slug: string; catLabel: string }[] = [
  { num: '01', slug: 'photo-editor', catLabel: 'Images' },
  { num: '02', slug: 'image-compress', catLabel: 'Images' },
  { num: '03', slug: 'image-convert', catLabel: 'Images' },
  { num: '04', slug: 'pdf-merge', catLabel: 'PDF' },
  { num: '05', slug: 'pdf-editor', catLabel: 'PDF' },
  { num: '06', slug: 'pdf-compress', catLabel: 'PDF' },
  { num: '07', slug: 'pdf-split', catLabel: 'PDF' },
  { num: '08', slug: 'pdf-unlock', catLabel: 'PDF' },
  { num: '09', slug: 'json-formatter', catLabel: 'Data' },
  { num: '10', slug: 'regex-tester', catLabel: 'Developer' },
  { num: '11', slug: 'diff-checker', catLabel: 'Developer' },
  { num: '12', slug: 'qr-generator', catLabel: 'Utilities' },
  { num: '13', slug: 'password-generator', catLabel: 'Security' },
  { num: '14', slug: 'uuid-generator', catLabel: 'Developer' },
  { num: '15', slug: 'base64', catLabel: 'Developer' },
  { num: '16', slug: 'timestamp-converter', catLabel: 'Developer' },
];

export const FAVORITE_STARTERS: string[] = [
  'photo-editor',
  'screenshot-studio',
  'image-compress',
  'pdf-editor',
  'pdf-studio',
  'pdf-compress',
  'pdf-merge',
  'csv-studio',
];

export const LANGUAGES = [
  { code: 'en', short: 'EN', native: 'English' },
  { code: 'fr', short: 'FR', native: 'Français' },
] as const;

export function getToolsForCategory(catId: CategoryId): ToolDef[] {
  const meta = CATEGORY_BY_ID[catId];
  if (!meta) return [];
  return meta.toolSlugs.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);
}

export function searchTools(query: string, limit = 40): ToolDef[] {
  const q = query.trim().toLowerCase();
  if (!q) return QUICK_ACTIONS.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);
  const parts = q.split(/\s+/);
  return TOOLS.map((t) => {
    const nameL = t.name.toLowerCase();
    const slugL = t.slug.toLowerCase();
    const descL = t.desc.toLowerCase();
    const fr = FR_TOOLS[t.slug];
    const frName = fr?.name.toLowerCase() ?? '';
    const frDesc = fr?.desc.toLowerCase() ?? '';
    const catsL = t.categories.join(' ');
    let score = 0;
    if (nameL === q || slugL === q) score += 100;
    else if (nameL.startsWith(q)) score += 60;
    else if (nameL.includes(q)) score += 40;
    else if (slugL.includes(q)) score += 30;
    else if (descL.includes(q) || frDesc.includes(q)) score += 15;
    else if (frName.includes(q)) score += 35;
    else if (parts.every((p) => nameL.includes(p) || descL.includes(p) || catsL.includes(p) || slugL.includes(p))) score += 10;
    return { t, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.t);
}
