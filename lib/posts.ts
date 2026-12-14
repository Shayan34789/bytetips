export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "code"; lang: string; code: string }
  | { type: "list"; items: string[] };

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readingTime: string;
  author: string;
  category: string;
  content: Block[];
};

export const CATEGORIES = [
  "AI",
  "JavaScript",
  "JSON & Data",
  "JWT & Security",
  "CSS & Design",
  "Images & Media",
  "Git",
] as const;

export const posts: Post[] = [
  {
    slug: "encodeuri-vs-encodeuricomponent",
    title: "encodeURI vs encodeURIComponent: When to Use Each (and the Double-Encoding Trap)",
    excerpt:
      "encodeURI is for a whole URL, encodeURIComponent is for one value inside it. Mix them up and you get broken links or %2520 double-encoding.",
    date: "2026-10-14",
    readingTime: "5 min read",
    author: "Shayan",
    category: "JavaScript",
    content: [
      {
        type: "p",
        text: "Short answer: use encodeURI for a whole URL and encodeURIComponent for a single value inside one. encodeURI leaves the characters that give a URL its structure alone, so the result is still a working URL. encodeURIComponent encodes almost everything except letters, digits, and - _ . ! ~ * ' ( ), so the result is safe to drop into a query string as one value. Use the wrong one and you get broken links — or the classic double-encoding bug where a space shows up as %2520.",
      },
      { type: "h2", text: "The one rule" },
      {
        type: "p",
        text: "A URL has two kinds of characters: structure and data. Structure characters like ? & = / : give the URL its shape — they separate the path, the query string, and the key-value pairs. Data characters are the actual values: a search term, a name, a redirect target. encodeURI assumes you are handing it a complete URL, so it preserves the structure and only encodes the characters that are illegal anywhere. encodeURIComponent assumes you are handing it one piece of data, so it encodes the structure characters too — because inside a value, an & is data, not a separator. The rule follows from that: encode each value with encodeURIComponent, then assemble the URL. Encode the whole finished URL with encodeURI only if it still contains raw spaces or unicode.",
      },
      { type: "h2", text: "What each one leaves alone" },
      {
        type: "list",
        items: [
          "encodeURI leaves alone: ; , / ? : @ & = + $ # — the characters that make a URL work. It encodes spaces, unicode, quotes, and angle brackets.",
          "encodeURIComponent leaves alone: A-Z a-z 0-9 - _ . ! ~ * ' ( ) — and encodes everything else, including / ? : @ & = + $ # and spaces.",
          "Use this when: encodeURIComponent for query values, path segments, and anything a user typed. encodeURI for a full URL you already built.",
        ],
      },
      { type: "h2", text: "The bug everyone hits" },
      {
        type: "p",
        text: "The most common mistake is using encodeURI on a value that contains an & or an = sign. Watch what happens to a name with an ampersand in it:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `const name = "John & Jane";\n\n// WRONG: encodeURI leaves & alone, so the value splits in two\n"https://example.com/search?name=" + encodeURI(name);\n// → https://example.com/search?name=John & Jane  (broken: name=John, plus a stray param)\n\n// RIGHT: encodeURIComponent encodes the & as %26\n"https://example.com/search?name=" + encodeURIComponent(name);\n// → https://example.com/search?name=John%20%26%20Jane  (one value, correct)`,
      },
      {
        type: "p",
        text: "The server reads the broken version as two parameters — name=John and a junk parameter — and your search silently returns the wrong results. No error is thrown, which is what makes this bug so annoying to track down.",
      },
      { type: "h2", text: "The double-encoding trap" },
      {
        type: "p",
        text: "The second classic bug is encoding twice. A space becomes %20 after one round of encoding. Run it through the encoder again and the % itself gets encoded to %25, producing %2520. If you see %2520, %252F, or %253A in a URL, something encoded an already-encoded string. The usual culprits are a helper that encodes and a library that encodes again (fetch, axios, and URLSearchParams all encode values for you), or encoding a full URL that was already encoded. The fix is a boundary rule: encode exactly once, at the moment you assemble the URL — never before, never after.",
      },
      {
        type: "code",
        lang: "javascript",
        code: `// WRONG: encoded twice — % becomes %25\nencodeURIComponent(encodeURIComponent("a b")); // "a%2520b"\n\n// RIGHT: encode once\nencodeURIComponent("a b"); // "a%20b"\n\n// Let URLSearchParams do it — it encodes values for you\nconst params = new URLSearchParams({ name: "John & Jane" });\nparams.toString(); // "name=John+%26+Jane"`,
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "What is the difference between %20 and +? Both mean a space in a query string. %20 is the percent-encoding; + is the form-encoding used by URLSearchParams and HTML forms. Servers accept both in query strings, but only %20 is valid inside a URL path.",
          "Should I use URLSearchParams instead? For query strings, yes — it is the safest option. It encodes each value once, handles the & and = cases, and removes the whole class of bugs above. Use encodeURIComponent when you need a single encoded value, for example inside a path segment or a redirect URL.",
          "When is encodeURI the right call? When you have a complete URL that contains raw spaces or unicode characters — for example a URL a user pasted — and you want to make it safe without breaking its structure.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Paste a value into the [URL & Base64 Encoder](https://byte-kit.dev/tools/url-base64) to see encodeURI and encodeURIComponent side by side — and to catch double-encoding before it ships. If you work with encoded data often, [How to Encode Text to Base64](/posts/how-to-encode-text-to-base64) covers the other encoding you meet everywhere: Base64.",
      },
    ],
  },
  {
    slug: "fix-unexpected-token-not-valid-json",
    title: "Fix 'Unexpected token < is not valid JSON' in JavaScript (fetch)",
    excerpt:
      "If your fetch call fails with 'Unexpected token < is not valid JSON', your API returned an HTML page, not JSON. Here is how to prove it and fix it.",
    date: "2026-10-14",
    readingTime: "5 min read",
    author: "Shayan",
    category: "JSON & Data",
    content: [
      {
        type: "p",
        text: "Short answer: if the first character is <, you are not parsing JSON — you got an HTML page. Your fetch call reached an error page, a login page, or a 404 page, and response.json() choked on the < of <!DOCTYPE html>. The fix is almost never in your parsing code. Read the response as text, look at what the server actually sent, then fix the URL or the server behavior that produced HTML instead of JSON.",
      },
      { type: "h2", text: "What the error means" },
      {
        type: "p",
        text: "Unexpected token < in JSON at position 0 is JavaScript telling you the very first character it saw was <, which is never valid at the start of JSON. Valid JSON starts with {, [, a quote, a digit, true, false, or null. A < means the body begins with a tag — almost always <!DOCTYPE html> or <html>. The JSON parser did its job correctly. The real problem happened one step earlier: the server answered with HTML when your code expected JSON. Treating this as a parsing bug sends you down the wrong path. Treat it as a wrong-response bug and the fix becomes obvious.",
      },
      { type: "h2", text: "Diagnose it in four steps" },
      {
        type: "p",
        text: "Before changing any code, find out what the server actually returned. Swap response.json() for response.text() for one run and inspect the body:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `const res = await fetch("/api/users");\nconst text = await res.text();\nconsole.log(res.status, res.headers.get("content-type"));\nconsole.log(text.slice(0, 200));\nconst data = JSON.parse(text); // only after you know it is JSON`,
      },
      {
        type: "list",
        items: [
          "Check the status: a 404, 500, or 301/302 redirect is a red flag — error pages are HTML.",
          "Check the content-type header: it should be application/json. If it says text/html, the server never intended to send JSON.",
          "Read the first 200 characters: a login form means your session expired; a 'Cannot GET /api/...' page means the route does not exist.",
          "Fix the upstream cause — then switch back to response.json().",
        ],
      },
      { type: "h2", text: "Match the error variant to the cause" },
      {
        type: "p",
        text: "The same family of errors has several variants, and each points at a different cause:",
      },
      {
        type: "list",
        items: [
          "Unexpected token < in JSON at position 0 — the body is an HTML page (404, 500, or login redirect).",
          "Unexpected end of JSON input — the body is empty, often a 204 No Content response. Check the status before parsing.",
          "Unexpected token u in JSON at position 0 — you parsed the literal string 'undefined', usually because a variable holding the response was never assigned.",
          "Unexpected token } in JSON — the JSON itself is malformed, often a trailing comma or a missing quote. Paste it into a validator to find the exact spot.",
        ],
      },
      { type: "h2", text: "The usual causes" },
      {
        type: "list",
        items: [
          "Wrong URL: a typo in the API path, a missing /api prefix, or a dev-server proxy that is not running returns your app's HTML shell or a 404 page.",
          "Auth redirect: the session expired and the server redirected to a login page. The browser follows the redirect silently, so fetch sees a 200 with HTML.",
          "Server crash: an unhandled exception renders the framework's HTML error page instead of a JSON error.",
          "Trailing slash or base-path mismatch: /api/users and /api/users/ can hit different routes on some servers.",
        ],
      },
      { type: "h2", text: "A fetch guard that fails loudly" },
      {
        type: "p",
        text: "Once you know the cause, make the failure loud instead of cryptic. Check the status and content-type before parsing, and throw an error that includes the actual body:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `async function fetchJson(url) {\n  const res = await fetch(url);\n  const text = await res.text();\n  if (!res.ok) {\n    throw new Error("Request failed: " + res.status + " " + res.statusText + " — " + text.slice(0, 200));\n  }\n  if (!res.headers.get("content-type")?.includes("application/json")) {\n    throw new Error("Expected JSON, got: " + text.slice(0, 200));\n  }\n  return JSON.parse(text);\n}`,
      },
      {
        type: "p",
        text: "With this guard, the next failure tells you the status code, the content type, and the first 200 characters of the body — everything you need to find the cause in seconds. You can also confirm the diagnosis from the terminal with curl -i, which shows headers and body together.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Can JSON have comments or trailing commas? No. JSON forbids comments, trailing commas, and single-quoted strings — all three are common reasons a hand-edited file fails to parse.",
          "Does response.json() tell you the body? No. It throws on the first bad character and discards the body, which is why reading as text first is the key diagnostic step.",
          "Is the fix ever in the parser? Almost never. If the body is HTML, no parser option will help — fix the request or the server.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Paste the raw response into the [JSON Formatter](https://byte-kit.dev/tools/json-formatter) to validate it and see exactly where it breaks — if the body is HTML, the formatter shows you that immediately. If your JSON is valid but hard to read, [How to Format JSON in JavaScript](/posts/how-to-format-json-in-javascript) shows how to pretty-print and minify it.",
      },
    ],
  },
  {
    slug: "how-to-count-tokens-before-prompting-llm",
    title: "How to Count Tokens Before Sending a Prompt to an LLM",
    excerpt:
      "Every LLM charges by the token and thinks in a fixed-size window. Learn what a token is, why the count matters, and how to estimate it before you send.",
    date: "2026-10-14",
    readingTime: "5 min read",
    author: "Shayan",
    category: "AI",
    content: [
      {
        type: "p",
        text: "Every LLM charges by the token and thinks in a fixed-size window, so a prompt you never measured is a prompt you do not control. Paste a long document into a chat window and one of three things happens: it works, it gets silently truncated, or your API bill surprises you. Counting tokens before you send takes ten seconds and prevents all three. A token is not a word and not a character — it is the chunk an LLM's tokenizer actually sees — and once you understand how text turns into tokens, you can predict cost, fit prompts into context windows, and trim the fat without losing meaning.",
      },
      { type: "h2", text: "What a token actually is" },
      {
        type: "p",
        text: "Large language models never see raw text. Before your prompt reaches the model, a tokenizer splits it into tokens: common words become one token, rare words split into several, and punctuation and spaces get their own. The word 'hello' is one token. 'Unbelievable' might be three: 'un', 'believ', 'able'. Code splits even more aggressively — an identifier like getElementById can become four or five tokens. This is why two prompts with the same character count can cost very different amounts. The tokenizer is fixed per model, so the same text always produces the same tokens for a given model, but different models tokenize differently.",
      },
      { type: "h2", text: "Why the count matters" },
      {
        type: "p",
        text: "Three limits in every LLM workflow are measured in tokens. The context window caps how much the model can consider at once — input plus output combined. Pricing is per thousand tokens, usually split between cheaper input tokens and pricier output tokens. And output length caps how long a response can be. A prompt that fits in one model's 8,000-token window overflows a smaller one. A 'cheap' task repeated ten thousand times in a script is only cheap if you know the per-call token count. Counting first turns all of these from surprises into arithmetic.",
      },
      { type: "h2", text: "The rough math" },
      {
        type: "p",
        text: "When you need a quick estimate without a tokenizer, the standard rule of thumb is one token per four characters of English text, or about 0.75 words per token. A thousand words of prose is roughly 1,300 tokens. That estimate holds for plain English. It breaks for code, JSON, and other languages, which tokenize less efficiently. You can estimate in a line of JavaScript:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `function estimateTokens(text) {\n  return Math.ceil(text.length / 4);\n}\n\nconst prompt = "Summarize the following report in three bullet points.";\nconsole.log(estimateTokens(prompt)); // ~14 tokens`,
      },
      {
        type: "p",
        text: "Use this only for ballpark figures. For real budgeting or window checks, count with the actual tokenizer or a counter that approximates it closely, because the four-characters rule can be off by 30% or more on dense text.",
      },
      { type: "h2", text: "What inflates your token count" },
      {
        type: "p",
        text: "Some content is token-hungry. Watch for these:",
      },
      {
        type: "list",
        items: [
          "JSON and code: brackets, quotes, and indentation each cost tokens. A 500-line JSON file can be several thousand tokens.",
          "Repetition: repeated boilerplate, headers, and disclaimers cost the same every time they appear.",
          "Non-English text: languages the tokenizer saw less often split into more tokens per word.",
          "Whitespace: long runs of spaces and blank lines still count. Minified text is cheaper than pretty-printed text.",
          "Long identifiers and URLs: a single 80-character URL can be 20 tokens on its own.",
        ],
      },
      { type: "h2", text: "Trimming a prompt without losing meaning" },
      {
        type: "p",
        text: "When a prompt is over budget, cut in this order. First, remove what the model does not need: repeated instructions, verbose greetings, and context the model cannot use. Second, compress structured data: strip JSON to the fields the task needs, and shorten long identifiers in code samples. Third, summarize instead of pasting: a three-sentence summary of a document usually carries the facts a prompt needs at a tenth of the tokens. What you should not cut is the actual instruction — vague prompts produce vague output, and saving fifty tokens is not worth a useless answer. Keep the instruction crisp and cut the filler around it.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "How many words is 1,000 tokens? Roughly 750 English words. A token averages about four characters in English, but code, URLs, and non-English text tokenize less efficiently, so treat word math as an estimate, not a guarantee.",
          "Does the system prompt count toward the limit? Yes. The context window holds everything: system prompt, conversation history, your message, and the reply the model still has to generate. A prompt that fits with no room left for output still fails in practice.",
          "Why does the same text count differently on different models? Each model family uses its own tokenizer with its own vocabulary. Count with the tokenizer for the model you will actually call, especially when you are close to a limit or estimating cost.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Paste any prompt into the [LLM Token Counter](https://byte-kit.dev/tools/llm-token-counter) to see its estimated tokens, characters, and words before you send it. If you write prompts often, the [Prompt Template Generator](https://byte-kit.dev/tools/prompt-template-generator) builds reusable structured prompts with role, task, and constraints filled in. And if your prompt carries structured data, [How to Format JSON in JavaScript](/posts/how-to-format-json-in-javascript) shows how to minify it and cut tokens before pasting.",
      },
    ],
  },
  {
    slug: "how-to-compress-images-without-losing-quality",
    title: "How to Compress Images Without Losing Quality",
    excerpt:
      "A phone photo is 3–6 MB. Learn the three levers — format, quality, dimensions — that shrink it by 80% with no visible difference.",
    date: "2026-10-14",
    readingTime: "5 min read",
    author: "Shayan",
    category: "Images & Media",
    content: [
      {
        type: "p",
        text: "An uncompressed photo from a modern phone is 3–6 MB. Put three of those on a web page and visitors on a slow connection wait seconds for images alone. Email them and you hit attachment limits. Upload them and your storage bill grows for no reason. Compression fixes all of it, and the surprising part is how much you can shrink an image before anyone notices. The trick is knowing which lever to pull: format, quality, or dimensions — and understanding that 'without losing quality' really means 'without losing visible quality.'",
      },
      { type: "h2", text: "Lossy vs lossless" },
      {
        type: "p",
        text: "Every image format is either lossless or lossy. Lossless compression (PNG, WebP lossless) shrinks the file by encoding the same pixels more efficiently — every pixel survives, bit for bit. Lossy compression (JPG, WebP lossy, AVIF) discards information the human eye barely notices: subtle color variations, fine high-frequency detail. Lossy achieves far bigger savings — a JPG can be a tenth the size of the equivalent PNG — at the cost of quality that only shows under close inspection or repeated re-saving. For photos, lossy almost always wins. For screenshots, logos, and text, lossless is usually the right call, because sharp edges suffer visibly under lossy compression.",
      },
      { type: "h2", text: "The three levers" },
      {
        type: "p",
        text: "Compression has three controls, and they stack. First, format: the same photo saved as PNG, JPG, WebP, and AVIF can differ by 5x in size. Second, quality: a single slider that trades visible detail for bytes. Third, dimensions: a 4000px-wide photo displayed at 800px carries 25 times the pixels it needs. Most people only touch the quality slider and ignore the other two, which is leaving the biggest wins on the table.",
      },
      { type: "h2", text: "Choosing the right format" },
      {
        type: "p",
        text: "Pick the format first; it sets the ceiling on savings:",
      },
      {
        type: "list",
        items: [
          "JPG: the universal default for photos. Everywhere accepts it, good compression, no transparency.",
          "PNG: lossless, supports transparency. Best for screenshots, diagrams, and logos. Bloated for photos.",
          "WebP: modern replacement for both — typically 25–35% smaller than JPG at the same quality, with transparency. Supported everywhere modern.",
          "AVIF: the newest format, even smaller than WebP, but slower to encode and still patchy in older tools.",
        ],
      },
      { type: "h2", text: "Quality settings that actually work" },
      {
        type: "p",
        text: "For JPG and WebP, the sweet spot is quality 70–85. Below 60, blocky artifacts and color banding appear in skies and gradients. Above 90, file size doubles for detail nobody can see. The difference between quality 80 and 95 is often a 2x file with no visible change — that is wasted bandwidth. If you are unsure, export at 80, zoom to 100%, and compare against the original. For photos of people, you can often go to 70 without anyone noticing; for product photos with fine texture, stay closer to 85.",
      },
      { type: "h2", text: "Resize before you compress" },
      {
        type: "p",
        text: "Dimensions dominate file size: halving width and height quarters the pixel count. Never serve a 4000px image in an 800px slot. Resize to the largest size it will actually display at, plus a little headroom for retina screens (2x the display size is plenty). Serving responsive images lets the browser pick the right size itself:",
      },
      {
        type: "code",
        lang: "html",
        code: `<img\n  src="photo-800.jpg"\n  srcset="photo-800.jpg 800w, photo-1600.jpg 1600w"\n  sizes="(max-width: 600px) 100vw, 800px"\n  alt="A compressed photo"\n/>`,
      },
      {
        type: "p",
        text: "This one change — resizing to display size — often saves more than any quality setting.",
      },
      { type: "h2", text: "What not to do" },
      {
        type: "p",
        text: "Two mistakes undo good compression. The first is re-compressing JPGs: every save discards more detail, so editing a JPG, saving it, and re-saving it again visibly degrades it. Keep a lossless master copy and export fresh JPGs from it. The second is compressing the wrong format for the job: a PNG screenshot saved as JPG gets fuzzy text, and a photo saved as PNG is enormous for no benefit. Match format to content, compress once, and keep the original.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Can I compress an image with zero quality loss? Only with lossless compression, which removes redundant data without changing pixels, and the savings are modest. Lossy formats like JPEG discard detail permanently, though at quality 80-85 the loss is usually invisible.",
          "Should I resize before compressing? Yes. Shrinking an image to the size it will actually display at removes far more bytes than any quality slider, and it avoids the artifacts that aggressive compression creates.",
          "Which format should I use for photos on a website? WebP or AVIF where supported, with JPEG as the fallback. PNG is for graphics with transparency or sharp edges, not photographs, where it produces much larger files.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Drop any image into the [Image Compressor](https://byte-kit.dev/tools/image-compressor) to pick a format, quality, and max dimension and compare before-and-after sizes — everything runs locally in your browser. For a whole folder at once, the [Batch Image Converter](https://byte-kit.dev/tools/batch-image-converter) converts many images to PNG, JPG, or WebP and downloads them as one ZIP. If your photos start as HEIC, see [How to Convert HEIC Photos to JPG](/posts/how-to-convert-heic-to-jpg) first.",
      },
    ],
  },
  {
    slug: "how-to-encode-text-to-base64",
    title: "How to Encode Text to Base64",
    excerpt:
      "Base64 looks like encryption, but it is not. Learn how the encoding works, how to do it safely in JavaScript, and when to reach for it.",
    date: "2026-10-14",
    readingTime: "4 min read",
    author: "Shayan",
    category: "JSON & Data",
    content: [
      {
        type: "p",
        text: "Paste a long string of letters, numbers, plus signs, and slashes into a chat window and a developer will recognize it instantly: Base64. It shows up in data URIs, email attachments, API tokens, and config files. It looks like encryption, but it is not — anyone can decode it in seconds. Base64 is simply a way to represent binary data as plain text, so bytes can travel through systems that only handle text. Once you understand the encoding, you will recognize it everywhere and stop treating it as security.",
      },
      { type: "h2", text: "What Base64 is — and is not" },
      {
        type: "p",
        text: "Base64 takes any bytes — text, an image, a PDF — and encodes them using only 64 safe characters: A–Z, a–z, 0–9, plus + and /. The result is plain ASCII text with no control characters, no null bytes, and nothing that breaks a JSON field, a URL parameter, or an email body. What Base64 does not do is hide anything. There is no key, no secret, no password. Decoding is a one-liner in every language. Never use Base64 to protect a secret: it is wrapping paper, not a lock. If you need secrecy, encrypt; if you need to move bytes through a text-only channel, encode.",
      },
      { type: "h2", text: "How it works: 3 bytes become 4 characters" },
      {
        type: "p",
        text: "The math is simple. Every three bytes (24 bits) are split into four groups of 6 bits, and each 6-bit group maps to one of the 64 characters. Three bytes in, four characters out — which is why Base64 output is about a third larger than the input. When the input is not a multiple of three bytes, padding with = fills the gap: one = means the last group held two bytes, two = means it held one. That is why so many Base64 strings end in = or ==. You can see the structure yourself:",
      },
      {
        type: "code",
        lang: "text",
        code: `"Man"  ->  "TWFu"       (3 bytes -> 4 chars, no padding)\n"Ma"   ->  "TWE="       (2 bytes -> 3 chars + 1 pad)\n"M"    ->  "TQ=="       (1 byte  -> 2 chars + 2 pads)`,
      },
      { type: "h2", text: "Base64 in JavaScript: btoa, atob, and the Unicode trap" },
      {
        type: "p",
        text: "JavaScript has built-in Base64 functions, but they come with a famous gotcha: btoa only handles Latin-1 characters. Feed it an emoji or non-English text and it throws. The fix is to convert the string to UTF-8 bytes first, then encode:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `// Safe Base64 encode/decode for any Unicode text\nfunction toBase64(str) {\n  return btoa(String.fromCodePoint(...new TextEncoder().encode(str)));\n}\nfunction fromBase64(b64) {\n  return new TextDecoder().decode(\n    Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))\n  );\n}\n\ntoBase64("héllo 🌍"); // "aMOpbGxvIPCfjI0="\nfromBase64("aMOpbGxvIPCfjI0="); // "héllo 🌍"`,
      },
      {
        type: "p",
        text: "For quick one-offs you do not need code at all — an encoder tool does the same thing instantly, including the UTF-8 handling.",
      },
      { type: "h2", text: "Base64URL: the variant used by JWTs and URLs" },
      {
        type: "p",
        text: "Base64 has one weakness: + and / are special characters in URLs, and = padding confuses query strings. Base64URL fixes this by swapping + for -, / for _, and dropping the padding. The result is safe to paste into a URL unchanged. This is the variant JWTs use — every token you have seen is three Base64URL segments joined by dots. Converting between the two is a string replace plus adding or removing padding, and most encoder tools offer both variants.",
      },
      { type: "h2", text: "When to use it" },
      {
        type: "p",
        text: "Reach for Base64 when:",
      },
      {
        type: "list",
        items: [
          "Embedding small images or fonts directly in CSS or HTML as data URIs.",
          "Sending binary data through JSON APIs that only accept text.",
          "HTTP Basic Authentication, which sends username:password as Base64.",
          "Email attachments (MIME), the oldest everyday use of Base64.",
          "Storing binary blobs in config files or databases that expect text.",
        ],
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Is Base64 encryption? No. Base64 is an encoding anyone can reverse without a key. Never use it to protect passwords, tokens, or private data; use real encryption or hashing for that.",
          "Why does Base64 make data bigger? It represents every 3 bytes as 4 characters, so the output is about 33 percent larger than the input. That overhead is the price of carrying binary data through text-only channels.",
          "What do the equals signs at the end mean? They are padding. When the input length is not a multiple of three bytes, equals signs fill the final group so decoders know exactly how many bytes to restore.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Encode or decode any text with the [URL & Base64 Encoder](https://byte-kit.dev/tools/url-base64) — it handles URL encoding and Base64 side by side, all locally. For images, the [Image to Base64](https://byte-kit.dev/tools/image-to-base64) tool turns any picture into a data URI you can paste straight into CSS or HTML. And since JWTs are built on Base64URL, [What Is a JWT? How to Decode One Safely](/posts/what-is-jwt-decode-safely) shows where this encoding matters most in real systems.",
      },
    ],
  },
  {
    slug: "how-to-convert-text-case",
    title: "How to Convert Text Case: camelCase, snake_case, and kebab-case",
    excerpt:
      "Every codebase mixes naming conventions. Learn the five cases, why each language picks its own, and the edge cases that break naive converters.",
    date: "2026-10-14",
    readingTime: "4 min read",
    author: "Shayan",
    category: "JavaScript",
    content: [
      {
        type: "p",
        text: "camelCase, snake_case, kebab-case, PascalCase, SCREAMING_SNAKE_CASE. Every codebase mixes them, every language has its favorites, and every developer has wasted time converting between them by hand. The rules look trivial until you hit an acronym, a number, or an abbreviation — and then your converter quietly produces nonsense. Text case conversion is a small skill, but it touches variable names, file names, API fields, CSS classes, and database columns. Getting it right means understanding how each convention splits words.",
      },
      { type: "h2", text: "The five cases you will meet" },
      {
        type: "p",
        text: "Most code uses one of five conventions:",
      },
      {
        type: "list",
        items: [
          "camelCase — first word lowercase, every later word capitalized. JavaScript variables and functions.",
          "PascalCase — every word capitalized, no separators. Class names and React components.",
          "snake_case — all lowercase, words joined by underscores. Python, Ruby, database columns.",
          "kebab-case — all lowercase, words joined by hyphens. CSS classes, URLs, file names.",
          "SCREAMING_SNAKE_CASE — all uppercase with underscores. Constants and environment variables.",
        ],
      },
      { type: "h2", text: "Why each language picks its own" },
      {
        type: "p",
        text: "Conventions exist for readability and for tooling. JavaScript uses camelCase because its standard library does, and because hyphens are minus operators — my-variable would be parsed as subtraction. Python's style guide mandates snake_case for functions and variables, so Python code that uses camelCase looks foreign. CSS uses kebab-case because its property names (background-color, font-size) set the pattern. APIs often return snake_case JSON from a Python or Ruby backend while the JavaScript frontend wants camelCase, which is why conversion shows up constantly at system boundaries. The case is not cosmetic: it is part of the interface between two systems.",
      },
      { type: "h2", text: "Converting by hand: split on boundaries" },
      {
        type: "p",
        text: "Every converter does the same three steps: split the input into words, normalize each word, then join with the target separator. Splitting is the hard part. Words are separated by underscores, hyphens, spaces, and by case transitions — the boundary between a lowercase letter and an uppercase one. In JavaScript, a short regex handles all of it:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `function splitWords(str) {\n  return str\n    .replace(/([a-z0-9])([A-Z])/g, "$1 $2") // camelCase boundary\n    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2") // acronym boundary\n    .split(/[^a-zA-Z0-9]+/) // separators: _ - space\n    .filter(Boolean);\n}\n\nsplitWords("XMLHttpRequest"); // ["XML", "Http", "Request"]\nsplitWords("API_response-time"); // ["API", "response", "time"]`,
      },
      {
        type: "p",
        text: "Once you have the word list, each case is one join away: camelCase lowercases the first word and capitalizes the rest; snake_case lowercases and joins with underscores; kebab-case lowercases and joins with hyphens.",
      },
      { type: "h2", text: "Edge cases that break naive converters" },
      {
        type: "p",
        text: "The simple version fails on real input. Watch for these:",
      },
      {
        type: "list",
        items: [
          "Acronyms — XMLHttpRequest should split as XML + Http + Request, not X + M + L + Http + Request. The acronym rule above handles it.",
          "Numbers — version2Final splits at letter-digit boundaries differently across converters; decide one behavior and stay consistent.",
          "Leading underscores — _privateVar keeps its underscore in some conventions and drops it in others.",
          "Single-letter words — a1b and similar identifiers are ambiguous by nature.",
          "Non-English text — accented characters and non-Latin scripts need Unicode-aware splitting.",
        ],
      },
      { type: "h2", text: "Converting API responses in practice" },
      {
        type: "p",
        text: "The most common real-world conversion happens at the boundary between a backend and a frontend. A Python API returns snake_case keys like user_account_id, and the React frontend wants userAccountId. The clean fix is to convert once, at the boundary, in a single helper that walks the response object and converts every key — not scattered through every component. Keep the backend's convention in the database and the API, and the frontend's convention in the UI code, with exactly one conversion layer between them. That way, when a new field appears, it converts automatically, and nobody has to remember which side of the boundary they are on.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Which case should I use for JavaScript variables? camelCase for variables and functions, PascalCase for classes and components, and UPPER_SNAKE_CASE for constants. Match the convention of the codebase you are in when it differs.",
          "Why do URLs use kebab-case? Hyphens are readable, safe in URLs without encoding, and search engines treat them as word separators. Underscores in URLs are treated as joining words instead.",
          "What breaks naive case converters? Acronyms and numbers. A simple converter turns parseHTTPResponse into parse-h-t-t-p-response and version2Id into version2-id, so check how yours handles consecutive capitals before trusting it on real code.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Convert any text between all five casings instantly with the [Case Converter](https://byte-kit.dev/tools/case-converter) — paste once and get camelCase, kebab-case, snake_case, SCREAMING, and PascalCase together. The splitting above is really pattern matching, so the [Regex Tester](https://byte-kit.dev/tools/regex-tester) is the place to prototype your own boundary rules. For the full regex walkthrough, see [How to Use Regex in JavaScript](/posts/how-to-use-regex-in-javascript).",
      },
    ],
  },
  {
    slug: "how-to-use-regex-in-javascript",
    title: "How to Use Regex in JavaScript",
    excerpt:
      "Regex looks like keyboard noise, but twenty percent of it covers ninety percent of real tasks. Learn literals, methods, flags, and the three traps everyone hits.",
    date: "2026-10-14",
    readingTime: "4 min read",
    author: "Shayan",
    category: "JavaScript",
    content: [
      {
        type: "p",
        text: "Regular expressions have a reputation problem. They look like someone fell asleep on the keyboard, and every developer has a story about a regex that worked until it suddenly did not. But regex is simply a tiny language for describing patterns in text: find all the emails, validate this phone number, pull the IDs out of this log file. You already use it every time you search with a wildcard. Learning the twenty percent of regex you actually use covers ninety percent of real tasks, and this post is that twenty percent.",
      },
      { type: "h2", text: "What a regex actually is" },
      {
        type: "p",
        text: "A regex is a pattern, not a string. Instead of saying 'find the text abc', you say 'find a digit, followed by two letters, followed by an optional hyphen'. The engine walks through the text and reports every match. JavaScript has regex built in: /pattern/flags is a literal, and new RegExp('pattern', 'flags') builds one from a string. The pattern is made of literal characters (a, 5, @) and metacharacters with special meaning: . matches any character, \\d matches a digit, \\w matches a word character, \\s matches whitespace, ^ anchors to the start, $ anchors to the end.",
      },
      { type: "h2", text: "The two ways to write one" },
      {
        type: "p",
        text: "Use a literal when the pattern is fixed, and the constructor when it is built from variables — like a search box input. The constructor needs double-escaped backslashes, which is the most common source of confusion:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `const literal = /\\d{3}-\\d{4}/; // matches 555-1234\nconst fromString = new RegExp("\\\\d{3}-\\\\d{4}"); // same pattern\n\nliteral.test("Call 555-1234"); // true`,
      },
      {
        type: "p",
        text: "Prefer literals unless the pattern is dynamic. They are easier to read and you skip the escaping headache.",
      },
      { type: "h2", text: "The methods you will use every day" },
      {
        type: "p",
        text: "Five methods cover nearly all regex work:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `const text = "Order 42 ships on 2026-01-05.";\n\n/\\d+/.test(text); // true — is there a number?\ntext.match(/\\d+/g); // ["42", "2026", "01", "05"]\ntext.matchAll(/\\d+/g); // iterator with positions\ntext.replace(/\\d+/, "#"); // "Order # ships on 2026-01-05."\ntext.split(/\\s+/); // ["Order", "42", "ships", "on", "2026-01-05."]`,
      },
      {
        type: "p",
        text: "Note the difference between match and matchAll: match with the g flag returns only the matched strings, while matchAll returns match objects with capture groups and positions — what you want when you need to extract structured data.",
      },
      { type: "h2", text: "Flags that change everything" },
      {
        type: "p",
        text: "Flags after the closing slash change how the pattern behaves:",
      },
      {
        type: "list",
        items: [
          "g — global: find all matches, not just the first.",
          "i — case-insensitive: /abc/i matches ABC, Abc, aBc.",
          "m — multiline: ^ and $ match line starts and ends, not just the whole string.",
          "s — dotAll: . also matches newlines, which it does not by default.",
          "u — unicode: correct handling of emoji and astral characters.",
        ],
      },
      { type: "h2", text: "The mistakes everyone makes" },
      {
        type: "p",
        text: "Three traps catch nearly everyone. First, greedy quantifiers: .* matches as much as possible, so /<.*>/ on '<b>hi</b>' matches the whole string, not just '<b>'. Add ? to make it lazy: /<.*?>/ stops at the first closing bracket. Second, forgetting to escape: a dot in a domain pattern must be \\., or 'example.com' matches 'exampleXcom'. Third, catastrophic backtracking: nested quantifiers like (a+)+ on long non-matching input can hang your program. If a regex feels slow, it is usually nested quantifiers, and the fix is to simplify the pattern or cap the input length.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "When should I not use regex? For parsing nested structures like HTML or JSON, and for simple jobs that includes, startsWith, or split already do clearly. Regex earns its place on pattern matching, not on structure.",
          "What does the g flag actually change? It makes the search continue after the first match instead of stopping. With exec it also makes the regex stateful through lastIndex, which is a classic source of alternating true and false results on the same string.",
          "How do I match a literal dot or dollar sign? Escape it with a backslash. In a regex, . means any character and $ means end of line, so a literal dot is written as backslash-dot.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Test any pattern with live matches, flags, and match counts in the [Regex Tester](https://byte-kit.dev/tools/regex-tester) — paste your pattern and your text and see matches instantly. The same site has a [Case Converter](https://byte-kit.dev/tools/case-converter) for renaming the identifiers your patterns extract. And if the text you are matching is JSON, [How to Format JSON in JavaScript](/posts/how-to-format-json-in-javascript) shows how to pretty-print it first so patterns are easier to see.",
      },
    ],
  },
  {
    slug: "how-to-format-json-in-javascript",
    title: "How to Format JSON in JavaScript",
    excerpt:
      "JSON.stringify does more than you think. Learn how to pretty-print, minify, validate, and sort JSON in plain JavaScript.",
    date: "2026-10-14",
    readingTime: "4 min read",
    author: "Shayan",
    category: "JSON & Data",
    content: [
      {
        type: "p",
        text: "JSON is everywhere: API responses, config files, package.json, localStorage. And it usually arrives as one long, unreadable line. Formatting JSON means two things: checking that it is valid, and printing it in a shape humans can read. JavaScript gives you everything you need for both, built in.",
      },
      { type: "h2", text: "The one-liner: JSON.stringify with spacing" },
      {
        type: "p",
        text: "JSON.stringify takes three arguments: the value, a replacer, and a space argument. Pass 2 as the third argument and you get clean, indented output. This is the line you will use most often:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `const data = { name: "Ada", languages: ["JavaScript", "Rust"], active: true };\n\nconsole.log(JSON.stringify(data, null, 2));\n// {\n//   "name": "Ada",\n//   "languages": [\n//     "JavaScript",\n//     "Rust"\n//   ],\n//   "active": true\n// }`,
      },
      {
        type: "p",
        text: "The second argument, null here, is a replacer function or array that filters which keys get included. Passing null keeps everything. The third argument controls indentation: a number means that many spaces, while a string like \"\\t\" indents with tabs instead.",
      },
      { type: "h2", text: "Formatting a JSON string you already have" },
      {
        type: "p",
        text: "Often you do not have an object, you have a string: the raw body of a fetch response, or text pasted from a log. Formatting that takes two steps: parse it, then stringify it again with spacing. Always wrap the parse in try/catch, because JSON.parse throws on invalid input:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `function formatJSON(str, indent = 2) {\n  try {\n    return JSON.stringify(JSON.parse(str), null, indent);\n  } catch (err) {\n    throw new Error("Invalid JSON: " + err.message);\n  }\n}\n\nconsole.log(formatJSON('{"b":2,"a":1}'));\n// {\n//   "b": 2,\n//   "a": 1\n// }`,
      },
      {
        type: "p",
        text: "One detail worth knowing: JSON.parse does not preserve key order guarantees for integer-like keys, which JavaScript engines sort numerically. For display purposes this rarely matters, but do not rely on key order for logic.",
      },
      { type: "h2", text: "The four errors that break JSON" },
      {
        type: "p",
        text: "When JSON.parse throws, the cause is almost always one of these. JavaScript object literals allow all of them; JSON allows none of them:",
      },
      {
        type: "list",
        items: [
          "Trailing commas — {\"a\": 1,} is invalid. JSON forbids a comma after the last item.",
          "Single quotes — JSON requires double quotes around every key and string.",
          "Unquoted keys — {name: \"Ada\"} is valid JavaScript but not valid JSON.",
          "Comments — JSON has no comment syntax. A // line inside JSON breaks the parser.",
        ],
      },
      {
        type: "p",
        text: "The error message tells you the character position where parsing failed. If you are staring at a large payload, paste it into a validator that points at the exact line instead of hunting by eye.",
      },
      { type: "h2", text: "Minifying and sorting keys" },
      {
        type: "p",
        text: "Going the other direction, call JSON.stringify with no spacing argument to get the most compact form. That is what you want before storing JSON in a URL, a cookie, or a database field where every byte counts:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `const pretty = '{\n  "a": 1,\n  "b": 2\n}';\nconst minified = JSON.stringify(JSON.parse(pretty));\nconsole.log(minified); // {"a":1,"b":2}`,
      },
      {
        type: "p",
        text: "If you diff JSON files in version control, sorted keys make the diff readable. Pass a replacer array of sorted keys, or sort the object yourself before stringifying. In real projects, most JSON formatting happens in two places: your editor, where a formatter extension keeps config files tidy, and your debugging workflow, where you format API responses to actually read them. Both use exactly the techniques above. For a quick one-off check, you do not need any of this code at all.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "How do I pretty-print JSON in one line? Use JSON.stringify with a spacing argument: JSON.stringify(data, null, 2) gives two-space indentation. The second argument is a replacer, so pass null when you do not need one.",
          "Why does JSON.parse fail on trailing commas? JSON is stricter than JavaScript object literals. Trailing commas, single quotes, unquoted keys, and comments are all invalid JSON even though JavaScript allows them.",
          "Does formatting change the data? No. Whitespace between tokens is ignored by parsers, so pretty-printed and minified JSON represent exactly the same value. Only the byte size and readability change.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Paste any JSON into the [JSON Formatter](https://byte-kit.dev/tools/json-formatter) to validate, beautify, or minify it instantly in your browser, with nothing uploaded. If you need the same data in another shape, the [JSON / YAML / CSV converter](https://byte-kit.dev/tools/json-yaml-csv) converts it to YAML or CSV in one click. And if the JSON you are formatting came from an API token, read [What Is a JWT? How to Decode One Safely](/posts/what-is-jwt-decode-safely) next — JWT payloads are JSON, and the same formatting skills apply.",
      },
    ],
  },
  {
    slug: "what-is-jwt-decode-safely",
    title: "What Is a JWT? How to Decode One Safely",
    excerpt:
      "A JWT is three Base64 segments separated by dots. Learn what each part does, how to decode the payload, and what never to trust.",
    date: "2026-10-14",
    readingTime: "4 min read",
    author: "Shayan",
    category: "JWT & Security",
    content: [
      {
        type: "p",
        text: "If you have ever logged into a web app and inspected the network requests, you have probably seen a long token that starts with eyJ. That is a JWT, a JSON Web Token: the standard way APIs carry proof that you are logged in. Understanding its structure takes five minutes and saves you from a whole category of security mistakes.",
      },
      { type: "h2", text: "Anatomy: three parts, two dots" },
      {
        type: "p",
        text: "A JWT has exactly three segments separated by dots: header.payload.signature. Each segment is Base64URL-encoded, which is Base64 with URL-safe characters and no padding. Decoding the first two segments is just Base64 decoding — no secret required:",
      },
      {
        type: "code",
        lang: "text",
        code: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9   <- header\n  .eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSIsImlhdCI6MTUxNjIzOTAyMn0   <- payload\n  .SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c   <- signature`,
      },
      {
        type: "p",
        text: "The header says which algorithm signed the token, usually HS256 or RS256. The payload carries claims, which are statements about the user and the token. The signature is what makes the token trustworthy — it is computed from the header, the payload, and a secret key that only the server knows.",
      },
      { type: "h2", text: "What lives in the payload" },
      {
        type: "p",
        text: "Decoding the payload above gives you plain JSON with claims like these:",
      },
      {
        type: "code",
        lang: "json",
        code: `{\n  "sub": "1234567890",\n  "name": "Ada",\n  "iat": 1516239022,\n  "exp": 1516242622\n}`,
      },
      {
        type: "p",
        text: "The standard claims are sub (subject, usually the user ID), iat (issued at), and exp (expiry), both as Unix timestamps in seconds. Custom claims like name or role are common too. If you need to read a payload like this, the same formatting rules from [How to Format JSON in JavaScript](/posts/how-to-format-json-in-javascript) apply — it is JSON all the way down.",
      },
      { type: "h2", text: "Decoding is not verifying" },
      {
        type: "p",
        text: "This is the critical distinction. Anyone can decode a JWT and read its payload — that is by design. Decoding proves nothing. Verifying means recomputing the signature with the secret key and confirming the token was not tampered with. Only the server can do that. Never trust a decoded payload on the client: a user can edit their own token in seconds and give themselves admin: true. Your server must verify the signature on every request.",
      },
      { type: "h2", text: "How to decode one safely" },
      {
        type: "p",
        text: "JWTs often contain user IDs, emails, or roles. Pasting a production token into a random website hands that data to a stranger, and some sites log everything pasted into them. The safe rule is simple: decode tokens locally, in your own browser, where the token never leaves your device. A local decoder can show you the header and payload instantly without sending anything anywhere.",
      },
      {
        type: "p",
        text: "Two more habits that prevent real incidents: never put secrets, passwords, or API keys in a payload — it is readable by anyone who holds the token. And check exp before trusting a token: if Date.now() / 1000 is past the exp value, the token is expired and should be rejected, even if its signature is valid. On the storage side, prefer httpOnly cookies over localStorage for tokens in browsers: any JavaScript on the page, including a compromised third-party script, can read localStorage, while httpOnly cookies are invisible to JavaScript entirely.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Can anyone read my JWT payload? Yes. The payload is Base64URL-encoded, not encrypted, so anyone holding the token can decode and read it. Never put passwords or secrets in a JWT payload.",
          "What is the difference between decoding and verifying a JWT? Decoding just reads the header and payload. Verifying checks the signature against the issuer key and confirms claims like expiry, which is the only step that proves the token is genuine.",
          "Where should I store a JWT in a web app? In an httpOnly cookie set by the server is the safer default, because JavaScript cannot read it, which limits damage from cross-site scripting. localStorage is readable by any script on the page.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Paste a token into the [JWT Decoder](https://byte-kit.dev/tools/jwt-decoder) to see its header and payload decoded locally — nothing is uploaded. Since JWTs are Base64 under the hood, the [URL & Base64 Encoder](https://byte-kit.dev/tools/url-base64) is handy when you need to encode or decode the individual segments by hand.",
      },
    ],
  },
  {
    slug: "how-to-convert-heic-to-jpg",
    title: "How to Convert HEIC Photos to JPG",
    excerpt:
      "iPhones save photos as HEIC, and half the web still wants JPG. Here are the fastest ways to convert — including one that never uploads your photos.",
    date: "2026-10-14",
    readingTime: "4 min read",
    author: "Shayan",
    category: "Images & Media",
    content: [
      {
        type: "p",
        text: "You take a photo on your iPhone, transfer it to your Windows PC, and it will not open. Or you try to upload it to a website and get an unsupported format error. The file ends in .heic. This is normal, it is fixable in seconds, and you do not need to install anything sketchy to do it.",
      },
      { type: "h2", text: "What HEIC is, and why Apple uses it" },
      {
        type: "p",
        text: "HEIC (High Efficiency Image Container) is the format iPhones have used by default since iOS 11. It is based on the HEVC video codec and stores the same quality as JPG at roughly half the file size, plus extras like Live Photos and depth data. The trade-off is compatibility: Apple devices handle it natively, but Windows, many web uploaders, and older software do not. JPG is the format everything accepts.",
      },
      { type: "h2", text: "Option 1: stop shooting in HEIC" },
      {
        type: "p",
        text: "If you would rather never deal with this again, change the setting once. On your iPhone, go to Settings, then Camera, then Formats, and choose Most Compatible. New photos will save as JPG. Your existing photos stay HEIC, so you will still need to convert the ones you already have.",
      },
      { type: "h2", text: "Option 2: convert on your device" },
      {
        type: "p",
        text: "On a Mac, open the photo in Preview, choose File, then Export, and pick JPEG as the format. On Windows 10 or 11, the Photos app can open HEIC files if the HEIF Image Extensions from the Microsoft Store are installed, and then you can save a copy as JPG. Both work fine for one or two photos, but they get tedious for a whole album.",
      },
      { type: "h2", text: "Option 3: convert in the browser, without uploading" },
      {
        type: "p",
        text: "The fastest option for a batch of photos is a converter that runs entirely in your browser. Your photos are decoded locally and never sent to a server, which matters: family photos are not something to hand to a random conversion site. Drop the .heic files in, pick JPG, PNG, or WebP as the target, and download the results.",
      },
      {
        type: "p",
        text: "One practical tip: converting HEIC to JPG and then re-saving that JPG again and again degrades quality, because JPG is lossy. Convert once, keep the original HEIC as your archive copy, and use the JPG for sharing or uploading. For a whole album, convert in one batch rather than file by file, and keep the filenames identical apart from the extension — that way the converted set stays in the same order as the originals and nothing gets lost.",
      },
      { type: "h2", text: "After converting, shrink the file" },
      {
        type: "p",
        text: "A JPG straight out of a modern iPhone is often 3–6 MB — too big for email attachments and slow on web pages. After converting, compressing it to a sensible quality and size usually cuts the file by 60–80% with no visible difference. That is a separate step from converting, and it is worth doing for anything you publish or send.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Why will my HEIC photo not open on Windows? Windows does not support HEIC out of the box — you need the HEIF Image Extensions from the Microsoft Store, or convert the photo to JPG first. Converting is the more reliable option because JPG opens everywhere.",
          "Does converting HEIC to JPG lose quality? A little, because JPG is lossy — but at high quality settings the difference is not visible. Convert once, keep the original HEIC as your archive copy, and use the JPG for sharing and uploading.",
          "Can I stop my iPhone saving HEIC photos? Yes — go to Settings, then Camera, then Formats, and choose Most Compatible. New photos will save as JPG, though photos you already took stay HEIC until you convert them.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Drop your photos into the [HEIC Converter](https://byte-kit.dev/tools/heic-converter) to convert them to JPG, PNG, or WebP locally in your browser. Then run the results through the [Image Compressor](https://byte-kit.dev/tools/image-compressor) to shrink them for sharing. One privacy note: HEIC files carry location data (GPS, device, timestamps), and browser-based conversion re-encodes the image, which strips that metadata. That is good for sharing — but 'date taken' will not carry over to the JPG. For the full breakdown, read [How to Remove EXIF Data from Photos Before Sharing](/posts/how-to-remove-exif-data-from-photos).",
      },
    ],
  },
  {
    slug: "px-to-rem-why-it-matters",
    title: "PX to REM: Why It Matters and How to Convert",
    excerpt:
      "Pixels ignore your users' font-size settings. REM units respect them. Learn the conversion, when REM wins, and when PX is still fine.",
    date: "2026-10-14",
    readingTime: "4 min read",
    author: "Shayan",
    category: "CSS & Design",
    content: [
      {
        type: "p",
        text: "Most CSS you write uses px: 16px font, 24px padding, 8px gap. It works, and it looks fine on your screen. But px has a quiet flaw: it is absolute. It ignores the font-size preference of the person reading your site. REM units fix that, and converting between the two is one division.",
      },
      { type: "h2", text: "What REM actually is" },
      {
        type: "p",
        text: "REM stands for root em. One rem equals the font size of the root element, the html tag. Browsers default that to 16px, so 1rem = 16px, 1.5rem = 24px, and 0.5rem = 8px. The formula is simple:",
      },
      {
        type: "code",
        lang: "text",
        code: `rem = px / root font-size\n\n24px / 16 = 1.5rem\n32px / 16 = 2rem\n12px / 16 = 0.75rem`,
      },
      {
        type: "p",
        text: "Unlike em, which compounds relative to the parent element and gets confusing fast, rem always refers to the root. That makes it predictable: 1.5rem means the same thing everywhere in your stylesheet.",
      },
      { type: "h2", text: "Why REM matters: accessibility" },
      {
        type: "p",
        text: "Here is the scenario that makes REM worth adopting. A user with low vision goes into their browser settings and sets their default font size to 20px or 24px. Every rem-based size on your page scales up with that setting: text gets bigger, spacing grows to match, and the layout stays coherent. Pixel-based sizes do not budge. Your 16px text stays 16px no matter what the user asked for.",
      },
      {
        type: "p",
        text: "Browser zoom is not the same thing. Zoom scales everything, including px. But many users do not know about zoom, or use the font-size setting instead, and users on mobile rely on system text-size settings that only affect relative units. Designing in rem respects the settings people actually use.",
      },
      { type: "h2", text: "Converting in practice" },
      {
        type: "p",
        text: "In a stylesheet, the conversion looks like this. The two blocks below produce the same result at the default 16px root size, but only the rem version adapts when the user changes their font size:",
      },
      {
        type: "code",
        lang: "css",
        code: `/* Pixels: fixed, ignores user font-size setting */\n.card {\n  padding: 24px;\n  font-size: 16px;\n  border-radius: 8px;\n}\n\n/* REM: scales with the user's font-size setting */\n.card {\n  padding: 1.5rem;\n  font-size: 1rem;\n  border-radius: 0.5rem;\n}`,
      },
      {
        type: "p",
        text: "If your project changes the root font size, the conversion changes with it. With html set to 18px, 24px becomes 24 / 18 = 1.333rem. If you use 62.5% on the root — a common trick that makes 1rem = 10px — then 24px is simply 2.4rem. Whatever base you choose, keep it consistent across the project. Component libraries and design systems usually pick one convention and document it, because mixing bases across a codebase turns every conversion into a guessing game.",
      },
      { type: "h2", text: "When PX is still the right call" },
      {
        type: "p",
        text: "REM is not a religion. Borders, hairline dividers, and box shadows usually belong in px: a 1px border should stay 1px even when the user scales their text, or it starts looking chunky. Media query breakpoints are also typically written in px or em, since rem in media queries behaves inconsistently across browsers. The practical rule: use rem for anything that scales with text — font sizes, padding, margins, gaps — and px for fixed details.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "How do I convert px to rem? Divide by the root font size, which is 16px by default in browsers. So 24px is 1.5rem, and 14px is 0.875rem. If your CSS changes the root size, divide by that value instead.",
          "Should borders and shadows also use rem? Usually not. Hairline borders, fixed icon sizes, and shadow offsets are visual details that should stay constant, so px is fine there. Use rem for text, spacing, and layout that should scale with user settings.",
          "Does using rem break pixel-perfect designs? It makes sizes follow the user font-size setting, which is the point for accessibility. At the default setting the rendered sizes match your px values exactly.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Convert any value with the [PX to REM Converter](https://byte-kit.dev/tools/px-to-rem) — set your root size and get the rem value instantly. Spacing is one half of consistent design tokens; the other half is color, so the [Color Converter](https://byte-kit.dev/tools/color-converter) covers HEX, RGB, and HSL in one place. More practical guides: [How to Convert HEIC Photos to JPG](/posts/how-to-convert-heic-to-jpg).",
      },
    ],
  },
  {
    slug: "how-to-remove-exif-data-from-photos",
    title: "How to Remove EXIF Data from Photos Before Sharing",
    excerpt:
      "Every photo you share can carry your GPS location, device, and timestamps in hidden EXIF metadata. Learn what it contains and how to strip it.",
    date: "2026-10-14",
    readingTime: "4 min read",
    author: "Shayan",
    category: "Images & Media",
    content: [
      {
        type: "p",
        text: "You post a photo of your new apartment, your kid's school, or your car. The image looks harmless. But embedded inside the file is a block of hidden metadata called EXIF, and it may include the exact GPS coordinates where the photo was taken. Anyone who downloads the image can read it. Stripping EXIF before sharing takes seconds, and it is one of the simplest privacy habits you can build.",
      },
      { type: "h2", text: "What EXIF actually contains" },
      {
        type: "p",
        text: "EXIF, the Exchangeable Image File Format, is metadata your camera or phone writes into every photo automatically. Depending on the device, it can include:",
      },
      {
        type: "list",
        items: [
          "GPS coordinates — latitude and longitude, often accurate to a few meters.",
          "Device model and software version — e.g. iPhone 15, iOS 18.2.",
          "Date and time the photo was taken, down to the second.",
          "Camera settings — aperture, shutter speed, ISO, focal length.",
          "Orientation and thumbnail data.",
        ],
      },
      {
        type: "p",
        text: "Some platforms strip EXIF automatically — social networks like Instagram and Facebook generally do. But messaging apps, email, forums, marketplaces, and direct file sharing often do not. Assume the metadata travels with the file unless you removed it yourself.",
      },
      { type: "h2", text: "Why it matters" },
      {
        type: "p",
        text: "GPS coordinates in a photo are the big one. A single photo of your home, your workplace, or your children's school can reveal the location to anyone who receives it. Timestamps matter too: a photo with a precise time and place is a record of where you were. Device information is lower-stakes but still useful to someone profiling you. None of this is theoretical — EXIF-based location leaks have shown up in news stories, court cases, and privacy research for years.",
      },
      { type: "h2", text: "How to strip EXIF" },
      {
        type: "p",
        text: "The method depends on where you share from. On an iPhone, you can share a photo without its location: in the Photos app, tap Share, then Options, and turn off Location. That removes the GPS data but leaves other metadata. On Windows, right-click a photo, open Properties, go to the Details tab, and choose Remove Properties and Personal Information. On a Mac, Preview can export a copy without EXIF by re-exporting the image.",
      },
      {
        type: "p",
        text: "The cleanest method, and the one that works for any photo from any device, is to re-encode the image. When an image is re-encoded — decoded to raw pixels and saved again — the metadata is not carried over, because it was never part of the pixels. A tool that strips metadata this way in your browser never sees your photo leave your device, which is the whole point: you should not upload a photo full of location data to a site just to remove the location data.",
      },
      { type: "h2", text: "What stripping does not remove" },
      {
        type: "p",
        text: "EXIF stripping is not invisibility. It removes the hidden metadata, not anything visible in the image: street signs, house numbers, license plates, faces, and reflections are all still there. If a photo shows your address on a package, no metadata tool fixes that. Check the visible content too. Also note that screenshots usually contain no EXIF at all, since they are generated by the OS rather than a camera — but they can still show sensitive content on screen.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Does removing EXIF data reduce photo quality? Stripping metadata does not touch the pixels. Tools that re-save the image may recompress it, so prefer a strip-only option when quality matters.",
          "Do social media sites remove EXIF for me? Most large platforms strip location data from uploaded photos, but not all do, and messaging apps vary. Removing it yourself before sharing is the only way to be sure.",
          "What else can reveal where a photo was taken? The image itself. Landmarks, signs, reflections, and shadows can identify a place even with metadata gone, so check the content as well as the data.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Drop any photo into the [EXIF Remover](https://byte-kit.dev/tools/exif-remover) to strip its metadata locally — the image is re-encoded in your browser and nothing is uploaded. If the photo is an iPhone HEIC file, convert it first with the [HEIC Converter](https://byte-kit.dev/tools/heic-converter), then strip it. And if your photos are HEIC in the first place, see [How to Convert HEIC Photos to JPG](/posts/how-to-convert-heic-to-jpg) for the full conversion walkthrough.",
      },
    ],
  },
  {
    slug: "how-to-check-if-jwt-is-expired",
    title: "How to Check If a JWT Is Expired (the exp Claim)",
    excerpt:
      "A JWT carries its expiry in the exp claim — seconds since the Unix epoch. Decode the payload, compare exp with the current time, and watch out for the seconds-vs-milliseconds trap.",
    date: "2026-10-15",
    readingTime: "5 min read",
    author: "Shayan",
    category: "JWT & Security",
    content: [
      {
        type: "p",
        text: "A JWT is expired when its exp claim — the expiry timestamp in seconds since the Unix epoch — is smaller than the current time in seconds. Decode the payload (it is only base64-encoded, not encrypted), read exp, and compare it with the current time: exp < Math.floor(Date.now() / 1000) means the token is expired. The single biggest gotcha is units: exp is in seconds, but JavaScript's Date.now() returns milliseconds. Compare them directly and every token looks expired.",
      },
      { type: "h2", text: "What exp actually is" },
      {
        type: "p",
        text: "exp is one of the registered claims defined by the JWT standard (RFC 7519). Its value is a NumericDate: the number of seconds since 1970-01-01T00:00:00Z, not counting leap seconds. On or after that moment, the token must not be accepted for processing. Note that exp is optional — a token without an exp claim never expires according to this check. Whether you accept such tokens is a policy decision: strict systems reject tokens with no exp outright.",
      },
      { type: "h2", text: "The one-line check" },
      {
        type: "p",
        text: "A JWT has three dot-separated parts: header, payload, signature. The payload is base64url-encoded JSON, so decoding it takes one line. Note the two character replacements — JWT uses base64url, which swaps + and / for - and _.",
      },
      {
        type: "code",
        lang: "javascript",
        code: `function isExpired(token) {\n  const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");\n  const payload = JSON.parse(atob(b64));\n  if (typeof payload.exp !== "number") return false; // no expiry claim\n  return payload.exp < Math.floor(Date.now() / 1000);\n}\n\nisExpired(token); // true → expired, do not accept`,
      },
      { type: "h2", text: "The milliseconds trap" },
      {
        type: "p",
        text: "This is the bug behind most reports of a token saying expired right after login, and it is the same ×1000 mix-up that haunts every Unix timestamp. Date.now() returns milliseconds; exp is in seconds. Compare them raw and exp is always a thousand times smaller than now — so every token reads as long expired.",
      },
      {
        type: "code",
        lang: "javascript",
        code: `// WRONG: seconds vs milliseconds — always true, every token "expired"\n1699999999 < Date.now(); // true\n\n// RIGHT: same units on both sides\npayload.exp < Math.floor(Date.now() / 1000); // seconds vs seconds\npayload.exp * 1000 < Date.now();             // ms vs ms`,
      },
      {
        type: "p",
        text: "Quick way to tell which unit a timestamp is in: count the digits. Around 2026, seconds look like 1790000000 (10 digits) and milliseconds look like 1790000000000 (13 digits). If you see 13 digits where you expected 10, divide by 1000.",
      },
      { type: "h2", text: "exp vs iat vs nbf" },
      {
        type: "p",
        text: "JWT defines three time claims, and all three are NumericDate values in seconds:",
      },
      {
        type: "list",
        items: [
          "exp (Expiration Time) — do not accept the token on or after this time.",
          "iat (Issued At) — when the token was created; useful for computing age.",
          "nbf (Not Before) — do not accept the token before this time.",
        ],
      },
      {
        type: "p",
        text: "Most auth libraries validate exp (and nbf) automatically. Hand-rolled checks usually remember exp and forget nbf — if your tokens carry both, check both.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Can I check expiry without the secret? Yes. The payload is only encoded, not encrypted, so anyone holding the token can read exp. But reading exp and trusting the token are different things: checking exp tells you whether it is stale, verifying the signature (which needs the secret or public key) tells you whether it is genuine. Do both.",
          "What if exp is missing? The token has no expiry by this check. Decide a policy: many systems reject tokens without exp because a forever-token is a liability if leaked.",
          "Should I allow clock skew? Yes — 30 to 60 seconds of leeway is standard, because the issuing server's clock and yours rarely agree exactly. Auth libraries expose this as leeway or clockTolerance.",
          "Why does a fresh token say expired? Three usual causes: the seconds-vs-milliseconds bug above, the server clock running ahead of yours, or displaying the epoch in the wrong timezone — the claim itself is UTC, so convert before blaming the token.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Paste the token into the [JWT Decoder](https://byte-kit.dev/tools/jwt-decoder) — the payload is decoded in your browser with nothing uploaded, and exp is shown as a readable date so you can see at a glance whether it is stale. New to how JWTs are put together? Start with [What Is a JWT? How to Decode One Safely](/posts/what-is-jwt-decode-safely).",
      },
    ],
  },
  {
    slug: "convert-yaml-to-json",
    title: "How to Convert YAML to JSON: Python, Node, yq, and Online (Without Uploading Secrets)",
    excerpt:
      "Convert YAML to JSON with Python's yaml.safe_load, Node's js-yaml, or yq -o=json — plus what gets lost in the trip (comments, anchors, yes/no coercion) and how to convert in your browser without uploading secrets.",
    date: "2026-10-15",
    readingTime: "6 min read",
    author: "Shayan",
    category: "JSON & Data",
    content: [
      {
        type: "p",
        text: "Short answer: parse the YAML and dump it as JSON. In Python that is yaml.safe_load followed by json.dumps; in Node it is js-yaml's load plus JSON.stringify; on the command line it is yq -o=json. For a one-off conversion, paste the YAML into an in-browser converter — nothing leaves your device, which matters when the file holds API keys or database passwords. The conversion itself is mechanical; the surprises are in what YAML allows and JSON does not: comments, anchors, multi-document files, and plain values like yes that silently become booleans.",
      },
      { type: "h2", text: "Pick your method" },
      {
        type: "list",
        items: [
          "Python — you already have it and PyYAML installed: yaml.safe_load + json.dumps. Best for scripts and CI pipelines.",
          "Node — js-yaml is the standard: yaml.load + JSON.stringify. Best when the project is already JavaScript.",
          "yq — the jq of YAML: yq -o=json file.yaml. Best for shell pipelines and Kubernetes manifests.",
          "Online converter — paste and convert in the browser. Best for one-offs, especially when the file contains secrets.",
          "PowerShell — has no built-in YAML cmdlet, so do not plan around one: install yq via winget or use Python.",
        ],
      },
      { type: "h2", text: "Python" },
      {
        type: "code",
        lang: "python",
        code: `import yaml, json\n\nwith open("config.yaml") as f:\n    data = yaml.safe_load(f)  # never yaml.load without a Loader — safe_load blocks arbitrary code execution\n\nprint(json.dumps(data, indent=2))`,
      },
      {
        type: "p",
        text: "Use safe_load, not load. Plain yaml.load can construct arbitrary Python objects from a malicious file — safe_load only builds plain dicts, lists, strings, and numbers. If a teammate's config.yaml came from the internet, this one-word difference is a real security boundary.",
      },
      { type: "h2", text: "Node.js" },
      {
        type: "code",
        lang: "javascript",
        code: `import yaml from "js-yaml";\nimport { readFileSync } from "node:fs";\n\nconst data = yaml.load(readFileSync("config.yaml", "utf8"));\nconsole.log(JSON.stringify(data, null, 2));`,
      },
      { type: "h2", text: "yq on the command line" },
      {
        type: "code",
        lang: "bash",
        code: `# one file to stdout\nyq -o=json config.yaml\n\n# one file to disk\nyq -o=json config.yaml > config.json\n\n# every manifest in a directory (the Kubernetes habit)\nfor f in manifests/*.yaml; do\n  yq -o=json "$f" > "\${f%.yaml}.json"\ndone`,
      },
      { type: "h2", text: "What gets lost in conversion" },
      {
        type: "p",
        text: "JSON is a smaller language than YAML, so some things cannot survive the trip. Nothing errors — they just quietly disappear or change shape:",
      },
      {
        type: "list",
        items: [
          "Comments — JSON has no comments, so every # note is dropped silently.",
          "Anchors and aliases (&base / *base) — they are resolved and duplicated into plain repeated values in the JSON output.",
          "Multi-document files (--- separators) — JSON has a single root. Most tools emit one JSON object per document or take the first; check before you trust the output.",
          "Date and bool coercion — YAML 1.1 treats yes, no, on, and off as booleans, and unquoted 2026-10-15 as a date. If a value must stay a string, quote it in the YAML before converting.",
        ],
      },
      { type: "h2", text: "The two errors everyone hits" },
      {
        type: "code",
        lang: "text",
        code: `# PyYAML\nfound character '\\t' that cannot start any token\n\n# js-yaml\nbad indentation of a mapping entry`,
      },
      {
        type: "p",
        text: "YAML forbids tabs for indentation — both of these errors mean a tab slipped in. Replace tabs with spaces (2 is the convention) and the parse succeeds. The other classic is the yes-becomes-true coercion above: a config value of on: yes arrives in your JSON as true, and your string comparison silently fails. Quote it: on: \"yes\".",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Can I convert without installing anything? Yes — paste the YAML into an in-browser converter. The parsing happens in your tab, so nothing is uploaded; that is the whole point when the file contains secrets.",
          "Is it safe to paste a kubeconfig into an online converter? Only if it runs entirely in your browser with no upload. Never paste secrets into a server-side converter — assume anything you send is logged.",
          "What about JSON to YAML? The reverse is safe and lossless for data: yq -o=yaml file.json, or yaml.dump(JSON.parse(text)) in Node with js-yaml.",
          "Why did my on: yes become true? YAML 1.1 boolean coercion: yes, no, on, and off are booleans in PyYAML and js-yaml's default schema. Quote the value to keep it a string.",
          "Do I need yq or will jq work? jq reads JSON, not YAML. Pipe them together — yq -o=json file.yaml | jq '.spec.replicas' — when you want jq's querying on YAML input.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Paste the YAML into the [JSON / YAML / CSV Converter](https://byte-kit.dev/tools/json-yaml-csv) — it converts entirely in your browser, so configs with secrets never leave your device. If the JSON it produces looks wrong, [How to Format JSON in JavaScript](/posts/how-to-format-json-in-javascript/) shows how to validate and pretty-print it.",
      },
    ],
  },
  {
    slug: "invisible-characters-breaking-your-code",
    title: "Invisible Characters Are Breaking Your Code: How to Find and Remove Them",
    excerpt:
      "Zero-width spaces and hidden Unicode characters sneak in through copy-paste and silently break string comparisons, logins, and builds. Here is how to spot and strip them.",
    date: "2026-10-16",
    readingTime: "5 min read",
    author: "Shayan",
    category: "JavaScript",
    content: [
      {
        type: "p",
        text: "The code looks perfect. The string looks right. The test still fails. Before you question your sanity, consider that the bug might be a character you literally cannot see: a zero-width space that rode in on a copy-paste from a doc, a chat message, or a website. Invisible Unicode characters are one of the most annoying classes of bugs in programming, precisely because everything renders normally while nothing matches.",
      },
      { type: "h2", text: "The usual suspects" },
      {
        type: "list",
        items: [
          "Zero-width space (U+200B) — the most common. Copy-paste from web pages, Notion, Google Docs, or chat apps drops these into identifiers, passwords, and config values.",
          "Zero-width joiner and non-joiner (U+200C, U+200D) — these glue emoji sequences together; outside emoji they are invisible noise.",
          "Byte-order mark (U+FEFF) — sits at the very start of files saved as UTF-8 with BOM. Breaks shebangs, JSON parsers, and CSV headers.",
          "Word joiner (U+2060) and soft hyphen (U+00AD) — inserted by word processors and rich-text editors to control line breaks.",
          "Bidirectional control characters (U+202A to U+202E) — the dangerous ones. They can reorder how code displays in an editor, making malicious code look benign. This is the 'Trojan Source' attack (CVE-2021-42574); most linters and compilers now flag it.",
        ],
      },
      { type: "h2", text: "How to find them" },
      {
        type: "p",
        text: "Your eyes will not help — you need to inspect the code points, not the glyphs. In JavaScript, search for the known ranges, or dump the string as code points to see exactly what is in there:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `// Detect the common invisible characters\nconst invisible = /[\\u200B-\\u200D\\u2060\\uFEFF\\u00AD]/;\ninvisible.test("pass\\u200Bword"); // true — a zero-width space hides after "pass"\n\n// See the code points, not the glyphs\n[..."na\\u200Bme"].map((ch) => "U+" + ch.codePointAt(0).toString(16).toUpperCase());\n// ["U+6E", "U+61", "U+200B", "U+6D", "U+65"] — the culprit is obvious now`,
      },
      { type: "h2", text: "The string-comparison trap" },
      {
        type: "p",
        text: "This is the failure mode that costs people hours: two strings that render identically but are not equal. \"admin\" and \"admin\\u200B\" look the same in a log, in a diff, and in a database row — but === says false. Login forms, API keys pasted from dashboards, and unique constraints in databases all break this way. When a comparison fails and the two values look identical, check the code points before you rewrite the logic.",
      },
      { type: "h2", text: "How to remove them" },
      {
        type: "p",
        text: "Once you know which characters to target, removal is one line. Strip the usual suspects with a regex, and treat the bidirectional controls separately — they have no legitimate use in source code or config, so flagging them is better than silently deleting them:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `// Strip the usual suspects, keep normal text\nconst clean = (s) => s.replace(/[\\u200B-\\u200D\\u2060\\uFEFF\\u00AD]/g, "");\nclean("pass\\u200Bword"); // "password"\n\n// Bidirectional controls: warn loudly instead of silently stripping\nconst hasBidi = /[\\u202A-\\u202E\\u2066-\\u2069]/.test(s);\nif (hasBidi) throw new Error("Refusing input with bidi control characters");`,
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Why does my code fail after copying from a chat or document? Rich-text sources insert characters like zero-width spaces, smart quotes, and non-breaking spaces that look identical to normal characters but are different bytes, so parsers and string comparisons reject them.",
          "How do I find invisible characters quickly? Turn on whitespace rendering in your editor, or search for the common culprits: zero-width space U+200B, zero-width non-joiner U+200C, byte order mark U+FEFF, and non-breaking space U+00A0.",
          "Why do two identical-looking strings compare as not equal? Because they are not identical at the byte level. One carries an invisible character the other does not, and equality checks compare exact code points, not appearance.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Paste suspicious text into the [Invisible Character Cleaner](https://byte-kit.dev/tools/invisible-character-cleaner) — it highlights every hidden character it finds and strips them locally in your browser, nothing uploaded. If the invisible characters are inside a pattern you are debugging, the [Regex Tester](https://byte-kit.dev/tools/regex-tester) shows matches live so you can see exactly where they sit.",
      },
    ],
  },
  {
  slug: "hex-to-rgb-how-conversion-works",
  title: "HEX to RGB: How the Conversion Actually Works",
  excerpt:
    "A hex color is just three base-16 numbers for red, green, and blue. Split it into pairs, convert each pair to decimal, and you have RGB — plus the shorthand and alpha traps.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "CSS & Design",
  content: [
    {
      type: "p",
      text: "Short answer: a hex color like #FF5733 is three numbers written in base 16 — FF red, 57 green, 33 blue. Split the hex into pairs, convert each pair from hexadecimal to decimal (0–255), and you get rgb(255, 87, 51). Same color, different notation. Everything else on this page is detail around that one idea.",
    },
    { type: "h2", text: "Why base 16 at all" },
    {
      type: "p",
      text: "Hex exists because one byte — a value from 0 to 255 — is exactly two hexadecimal digits, no more and no less. A color channel is one byte, so a full RGB color is always exactly six hex digits, tidy and fixed-width. Decimal cannot do that: 255, 87, and 51 take different numbers of characters and need separators to read. That is the whole reason designers inherit a programmer's number format — #FF5733 is not three numbers crammed together for style, it is three bytes written in their most compact exact form. Once you see it as bytes, the conversion stops being a trick and becomes a translation: each pair of hex digits is one byte, and converting the pair to decimal is just writing the same byte in the other base.",
    },
    { type: "h2", text: "The 30-second conversion" },
    {
      type: "p",
      text: "Take #FF5733 and split it after the #: FF | 57 | 33. Each pair is a hexadecimal number — two base-16 digits. Convert each pair with (first digit × 16) + second digit, where A=10 through F=15:",
    },
    {
      type: "list",
      items: [
        "FF → 15 × 16 + 15 = 255 (red)",
        "57 → 5 × 16 + 7 = 87 (green)",
        "33 → 3 × 16 + 3 = 51 (blue)",
      ],
    },
    {
      type: "p",
      text: "So #FF5733 is rgb(255, 87, 51). In code, the whole thing is six lines:",
    },
    {
      type: "code",
      lang: "javascript",
      code: `function hexToRgb(hex) {
  hex = hex.replace("#", "");
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return { r, g, b };
}
hexToRgb("#FF5733"); // { r: 255, g: 87, b: 51 }

function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
}
rgbToHex(255, 87, 51); // "#ff5733"`,
    },
    { type: "h2", text: "Three worked examples to check your eye" },
    {
      type: "list",
      items: [
        "#000000 → rgb(0, 0, 0): every pair is 00, so every channel is off — black.",
        "#FFFFFF → rgb(255, 255, 255): every pair is FF = 255, every channel at full — white.",
        "#808080 → rgb(128, 128, 128): 80 hex is 8 × 16 = 128, exactly halfway — mid grey. Notice 80 is not '80%'; it is 128 of 255, which is why hex midpoints confuse people who read them as percentages.",
        "#1E90FF → rgb(30, 144, 255): 1E = 1 × 16 + 14 = 30, 90 = 9 × 16 = 144, FF = 255 — a strong blue with a little red and a lot of green, which matches the steel-blue you see.",
      ],
    },
    {
      type: "p",
      text: "Run those four through the formula until the pattern is automatic and you will never need a converter for reading colors again — only for writing them quickly.",
    },
    { type: "h2", text: "Shorthand and alpha: the two variants" },
    {
      type: "p",
      text: "Three-digit hex like #F00 is shorthand — each digit is doubled, so #F00 means #FF0000 (pure red). Eight-digit hex like #FF573380 adds an alpha channel as the last pair: 00 is fully transparent, FF is fully opaque. To get the CSS 0–1 alpha, divide by 255 — 80 hex is 128 decimal, so #FF573380 is rgba(255, 87, 51, 0.5).",
    },
    {
      type: "code",
      lang: "javascript",
      code: `// Expand 3-digit shorthand first
function expand(hex) {
  hex = hex.replace("#", "");
  return hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
}
expand("F00"); // "FF0000"

// 8-digit hex → rgba()
const alpha = parseInt("80", 16) / 255; // 0.5019…
"rgba(255, 87, 51, " + alpha.toFixed(2) + ")"; // "rgba(255, 87, 51, 0.50)"`,
    },
    { type: "h2", text: "When you actually need RGB" },
    {
      type: "p",
      text: "For plain CSS, hex is fine and shorter. RGB earns its keep in three places: canvas and WebGL APIs, which hand you decimal channel arrays (getImageData returns 0–255 values); color math like blending or darkening, which is arithmetic on channels; and transparency — rgba(255, 87, 51, 0.5) works everywhere, while 8-digit hex still trips up older browsers and some design tools.",
    },
    {
      type: "p",
      text: "There is a fourth place that matters more every year: design systems. The moment a color needs variations — a hover state 10% darker, a background at 8% opacity over white — someone has to do arithmetic, and arithmetic happens in decimal channels. That is also exactly the conversion the glassmorphism recipes need: [How to Create the Glassmorphism Effect with CSS](/posts/glassmorphism-css-effect) builds its tints as rgba() values, and every one of them starts life as a hex code from a palette that has to be converted pair by pair, alpha included.",
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "Reading hex pairs as percentages. Cause: 80 looks like 80%. Fix: a pair is a byte — 80 hex is 128/255, almost exactly 50%. If you need a percentage of full intensity, divide the decimal value by 255.",
        "Dropping the leading zero on the way back. Cause: converting 5 to hex gives '5', and joining naively produces a five-digit color. Fix: padStart(2, '0') on every channel, as in the rgbToHex function above — a channel under 16 is where this bites.",
        "Converting a 4-digit hex as if it were shorthand RGB. Cause: #RGBA exists too — four digits are red, green, blue, alpha, each doubled. Fix: check the length before converting: 3 = RGB shorthand, 4 = RGBA shorthand, 6 = RGB, 8 = RGBA.",
        "Assuming uppercase matters. Cause: worrying that #ff5733 differs from #FF5733. Fix: it does not — hex digits are case-insensitive everywhere in CSS and code. Pick one style for your codebase and stop thinking about it.",
      ],
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "parseInt without a radix: parseInt(\"FF\") returns NaN, because without the second argument it parses as decimal. Always write parseInt(pair, 16).",
        "Forgetting the #: split \"#FF5733\" into pairs without removing it first and every channel shifts — all three values come out wrong.",
        "Using shorthand raw: #F00 is not red=15, green=0, blue=0 — it is #FF0000. Double each digit before converting.",
        "Reading alpha as 0–100: in 8-digit hex the alpha pair is 00–FF like any other channel. FF means 255/255 = 1, fully opaque. Divide by 255 for the CSS value.",
        "Assuming the color changed: conversion only renames the value. If the swatch looks different after converting, the bug is in your code, not the math.",
      ],
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "Is #FFF the same as #FFFFFF? Yes — shorthand doubles each digit, so F becomes FF in all three channels. The shorthand only exists for colors whose pairs are doubled digits (#FF0000 → #F00); a color like #FF5733 has no shorthand, because 57 and 33 cannot be written as one doubled digit.",
    },
    {
      type: "p",
      text: "Why do my converted colors look identical but the numbers seem off by one? Rounding in the alpha channel, almost always: 0.5 × 255 is 127.5, which rounds to 128 (80 hex) going one way and reads back as 0.502 going the other. The RGB channels themselves never round — pairs convert exactly — so a one-step difference lives in alpha, and it is far below anything an eye can detect.",
    },
    {
      type: "p",
      text: "What about HSL — should I convert to that instead? Different tool for a different job. HSL describes a color the way humans talk about it (hue, saturation, lightness), which makes it the right format for generating variations of a color in code. But screens are driven in RGB, design tools hand you hex, and the conversion on this page is the bridge between the two worlds you actually live in.",
    },
    {
      type: "p",
      text: "Does converting change how the color prints or displays? No. Hex and RGB are two spellings of one value; every spelling reaches the screen as the same three channel intensities. If a converted color genuinely looks different somewhere, the cause is a color-profile or a bug — never the arithmetic.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Paste any hex into the [Color Converter](https://byte-kit.dev/tools/color-converter) — it shows the RGB, HSL, and a live preview instantly, all in your browser with nothing uploaded.",
    },
  ],
},
{
  slug: "how-to-convert-image-to-base64",
  title: "How to Convert an Image to Base64 (Data URI)",
  excerpt:
    "A data URI embeds an image's bytes directly in HTML or CSS as data:image/png;base64,... — perfect for tiny icons, terrible for photos. Here is when to use it and when to skip it.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "Images & Media",
  content: [
    {
      type: "p",
      text: "Short answer: a data URI is the image's raw bytes, base64-encoded, pasted straight into your HTML or CSS as data:image/png;base64,iVBORw0KGgo.... You can make one with an online converter or in the browser with FileReader.readAsDataURL. It saves an HTTP request but inflates the image by about 33% — so it is a win for tiny icons and a loss for photos.",
    },
    { type: "h2", text: "What a data URI actually is" },
    {
      type: "p",
      text: "The format is data:[mime type];base64,[encoded bytes]. The mime type tells the browser what the bytes are — image/png, image/jpeg, image/webp, or image/svg+xml — and everything after the comma is the base64 payload. The browser decodes it exactly as if it had downloaded a file, except there is no download: the bytes are already in the document.",
    },
    { type: "h2", text: "Why base64 costs exactly 33%" },
    {
      type: "p",
      text: "Base64 exists to carry binary data through channels that only accept text, and its price is fixed by arithmetic, not implementation. It encodes every 3 bytes of input as 4 characters from a 64-character alphabet — so the output is always 4/3 the input, a 33.3% overhead, before you count the data: prefix. A 3 KB icon becomes 4 KB of text: a fair trade for removing a request. A 300 KB photo becomes 400 KB of text welded into your HTML: the same trade, at a scale where it stops being fair. There is no smarter base64 that avoids this — the ratio is the format. Every decision in this post is really the question of whether avoiding one request is worth a guaranteed one-third size increase on that image, and the answer flips somewhere around a few tens of kilobytes.",
    },
    { type: "h2", text: "Make one in the browser" },
    {
      type: "p",
      text: "No server needed. FileReader.readAsDataURL reads a file and hands you the complete data URI, prefix included:",
    },
    {
      type: "code",
      lang: "javascript",
      code: `function imageToDataUri(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// Wire it to a file input
const input = document.querySelector("#upload");
input.addEventListener("change", async (e) => {
  const uri = await imageToDataUri(e.target.files[0]);
  document.querySelector("#preview").src = uri; // "data:image/png;base64,..."
});`,
    },
    {
      type: "p",
      text: "The same string drops into CSS as a background — background-image: url(\"data:image/png;base64,...\") — which is where data URIs earn their keep most often: tiny repeating textures, custom bullets, and icons that belong to one component and nowhere else. In HTML it goes straight into an img src. Both work identically, because to the browser the data URI simply is the image.",
    },
    { type: "h2", text: "When it helps" },
    {
      type: "list",
      items: [
        "Tiny icons and logos: saving one HTTP request outweighs the 33% size penalty when the file is a few kilobytes.",
        "Email signatures: many email clients block external images until the reader allows them — an embedded data URI renders immediately.",
        "Single-file HTML: demos, reports, and saved pages that must work with no external assets.",
        "Blur-up placeholders: embed a tiny low-res preview that shows instantly while the full image loads.",
      ],
    },
    { type: "h2", text: "The caching problem, in detail" },
    {
      type: "p",
      text: "The trap list below names it briefly; here is why it deserves the emphasis. A linked image is cached on its own schedule: change your page a hundred times and the browser fetches the logo once. A data-URI image has no separate existence — it is part of the HTML or CSS file, so it is downloaded again every time that file changes or its cache expires, and it inflates the file that every single page view must load before anything renders. Worse, the image cannot be shared across pages: the same embedded logo in ten pages is ten downloads. This is why the size threshold matters more than the technique — under a few kilobytes, none of this costs anything real; at photo sizes, you have built a system where your heaviest assets ride inside your most-refetched file. Modern HTTP/2 and HTTP/3 also weakened the original argument: multiplexed connections made extra requests cheap, which moved the break-even point down, not up.",
    },
    { type: "h2", text: "Prefer plain SVG for icons" },
    {
      type: "p",
      text: "If the icon is a vector, skip base64 entirely and inline the SVG as plain text. It is smaller than the base64 version, you can style it with CSS (fill, stroke, currentColor), and there is nothing to decode. Base64 only wins when the source is already a raster image you cannot replace. And if the SVG itself is a bloated editor export, shrink it first — [How to Reduce SVG File Size](/posts/how-to-reduce-svg-file-size) covers the SVGO pipeline that routinely cuts 30–70% before the icon goes anywhere near your markup.",
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "Embedding the hero photo. Cause: applying a small-icon technique at photo scale. Fix: photos stay as files, always — the 33% tax plus the caching loss makes embedded photos the worst of both worlds.",
        "The wrong mime type in the prefix. Cause: copying a data URI and swapping the image without updating data:image/png to match. Fix: the mime type must describe the actual bytes; browsers are forgiving until the day they are not.",
        "Forgetting the comma or the ;base64 marker. Cause: hand-trimming the string. Fix: a data URI is data: + mime + ;base64, + payload — generate it with a tool or FileReader rather than editing it by hand.",
        "Base64-encoding an SVG instead of inlining it. Cause: treating all images alike. Fix: SVG is already text — inline it raw (URL-encoding only the few characters CSS requires) and keep CSS styling access that base64 throws away.",
      ],
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "The 33% bloat is real: base64 turns every 3 bytes into 4 characters. A 300 KB photo becomes 400 KB of text inside your HTML.",
        "No separate caching: the image is re-downloaded every time the HTML or CSS file changes, even if the image did not.",
        "Large data URIs delay rendering: the browser must parse all that text before it can lay out the page.",
        "Hard to edit: the image is buried in code, invisible to asset pipelines and image optimizers.",
      ],
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "What is the maximum size for a data URI image? There is no single spec limit — browsers accept data URIs of megabytes — but practical limits arrive much earlier: Internet Explorer historically capped them at 32 KB, and long before any hard limit, the render-blocking and caching costs make large ones a bad idea. Treat a few tens of kilobytes as the working ceiling and you will never meet the real one.",
    },
    {
      type: "p",
      text: "Do data URIs work in CSS and email? In CSS, yes, everywhere modern. In email, mostly — Gmail and most major clients render embedded images, which is why signatures use them — but Outlook has historically been patchy, and some clients strip or block them. Test in the clients your audience actually uses before relying on it for anything important.",
    },
    {
      type: "p",
      text: "Is a data URI slower to decode than a file? The decode itself is fast; the cost is upstream. The browser cannot start on the image until the containing HTML or CSS has downloaded and parsed past it, and the 33% larger payload travels over the network as text. For small images that sequencing is exactly the win — no separate request — and for large ones it is exactly the loss.",
    },
    {
      type: "p",
      text: "Can I convert a data URI back to an image file? Yes — everything after the comma is ordinary base64. Decode it, save the bytes with the extension the mime type names, and you have the original file back, byte for byte. Nothing is lost in either direction; base64 is a transport encoding, not a compression.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Drop an image into the [Image to Base64](https://byte-kit.dev/tools/image-to-base64) converter and copy the data URI — everything runs in your browser, nothing is uploaded.",
    },
  ],
},
{
  slug: "uuid-v4-vs-uuid-v7",
  title: "UUID v4 vs v7: Which Should You Use?",
  excerpt:
    "UUID v4 is 122 bits of pure randomness; v7 starts with a millisecond timestamp so IDs sort by creation time. Use v4 by default, v7 for database primary keys.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "JWT & Security",
  content: [
    {
      type: "p",
      text: "Short answer: use v4 for everyday unique IDs and v7 for database primary keys. A v4 UUID is 122 bits of randomness with no order at all; a v7 UUID starts with a 48-bit Unix timestamp in milliseconds, so IDs sort by creation time. Both are standardized in RFC 9562 (2024), and you can tell them apart by the 13th hex digit — a 4 means v4, a 7 means v7.",
    },
    { type: "h2", text: "What is inside each version" },
    {
      type: "p",
      text: "A v4 UUID fills 122 of its 128 bits with random data from a cryptographic generator. There is no timestamp, no machine identifier, nothing to read — that is the point. A v7 UUID spends its first 48 bits on the current Unix time in milliseconds, then fills the remaining 74 bits with randomness. Collisions are a non-issue for both: v4 has about 5.3 × 10³⁶ possible values, and v7 has about 1.9 × 10²² unique values per millisecond on top of the timestamp separating every millisecond.",
    },
    {
      type: "p",
      text: "The anatomy is worth one look, because it explains the version digit everyone quotes. A UUID is written as five groups — 8-4-4-4-12 hex digits. The version lives in the first digit of the third group, and the variant in the first digit of the fourth. In a v7, the entire first group and half of the second are the timestamp, which is why sorting v7 strings alphabetically sorts them chronologically: the time is literally the prefix. In a v4, those same positions are random, which is why v4 strings sort into noise. Same container, opposite philosophies — one spends its most significant bits on when, the other refuses to say anything at all.",
    },
    { type: "h2", text: "The database problem v7 solves" },
    {
      type: "p",
      text: "PostgreSQL, MySQL, and most relational databases index primary keys with B-trees, which love sequential inserts: each new row appends to the end of the index. A v4 primary key lands at a random position on every insert, causing page splits and a fragmented index that degrades write throughput and cache locality at scale. A v7 primary key starts with a timestamp, so new IDs are monotonically increasing and inserts append cleanly — the write pattern databases want, with no central coordinator the way auto-increment needs.",
    },
    {
      type: "p",
      text: "Two practical corollaries follow. First, storage: a UUID stored as a 36-character string costs 36+ bytes per row and per index entry, while stored as a native UUID or binary(16) it costs 16 — at a hundred million rows, that difference is gigabytes, and it also makes comparisons faster. Every major database has a native UUID type or an accepted binary pattern; use it instead of varchar. Second, v7's ordering only helps if the database actually compares the raw bytes in order — store it as text in a case-mixed or non-standard format and you can quietly throw the benefit away.",
    },
    { type: "h2", text: "Generate one in JavaScript" },
    {
      type: "p",
      text: "v4 is built into every modern browser and Node.js — no library needed. v7 is newer, so it still needs a library:",
    },
    {
      type: "code",
      lang: "javascript",
      code: `// v4 — built in, no install
crypto.randomUUID(); // "3b241101-e2bb-4d53-af18-1c9a2d80a910"

// v7 — needs the uuid package (v11+)
import { v7 as uuidv7 } from "uuid";
uuidv7(); // "018f3f5e-1c2d-7a9b-8f10-3c4d5e6f7a8b"`,
    },
    { type: "h2", text: "What about v1, v5, and ULIDs" },
    {
      type: "p",
      text: "The family is bigger than the headline pair. v1 also embeds a timestamp — but pairs it with the generating machine's MAC address, which leaks hardware identity; v7 exists largely to give v1's time-ordering without that leak. v5 is deterministic: the same namespace and name always hash to the same UUID, which is the right tool for deriving stable IDs from natural keys. And outside the UUID standard entirely, ULIDs and similar formats offer the same time-ordered idea in a more compact, case-insensitive encoding — worth knowing about, though v7's standardisation means databases and libraries increasingly speak it natively. For completeness: if you are generating identifiers people will type or read aloud, none of these are friendly, and a shorter random code is the better tool — the same generator family that makes [strong passphrases](/posts/password-vs-passphrase) is the right neighbourhood to look in.",
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "Storing UUIDs as varchar(36) in a busy table. Cause: the string form is what code prints, so it becomes the column type. Fix: native UUID or binary(16) storage — smaller, faster to compare, and it preserves v7's byte ordering.",
        "Using a UUID as an unguessable secret. Cause: 'nobody can guess 122 random bits' feels airtight. Fix: uniqueness is not authorisation — tokens need expiry, revocation, and storage as hashes. A leaked UUID in a URL is a capability you cannot take back; design accordingly.",
        "Sorting v7 as formatted text in the application. Cause: string sort mostly works — until a library emits uppercase or a different grouping. Fix: sort on the stored binary value, or normalise to lowercase canonical form before comparing; the guarantee lives in the bytes.",
        "Generating v4 with a non-cryptographic random source. Cause: Math.random()-based UUID snippets copied from old tutorials. Fix: use crypto.randomUUID() or a maintained library — predictable 'random' UUIDs collide and leak in ways that only surface at scale.",
      ],
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "Leaking creation time: a v7 ID embeds a millisecond timestamp, so anyone can read roughly when the resource was created. If that reveals something sensitive, stick with v4.",
        "Expecting exact ordering: IDs generated in the same millisecond share a timestamp, so v7 gives time grouping, not a strict sequence. Need exact order? Keep an explicit timestamp or sequence column.",
        "Using UUIDs as secrets: UUIDs are unique, not unguessable-by-design. For access tokens, use a random byte string from a CSPRNG with an expiry and a way to revoke it.",
        "Migrating existing v4 keys: the v7 win is for new tables. Rewriting the primary keys of a live table is rarely worth the trouble.",
      ],
    },
    { type: "h2", text: "The rule of thumb" },
    {
      type: "p",
      text: "v4 by default — ad-hoc identifiers, idempotency keys, filenames, anything where order does not matter. v7 for database primary keys and records you want roughly time-ordered without a separate timestamp column. And if you need the same input to always produce the same ID, that is v5, not v4 or v7.",
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "Can two v4 UUIDs ever collide? In the same sense that a shuffled deck can deal the same hand twice: the space is 2^122, and the birthday bound says you would need roughly 2.7 × 10^18 UUIDs — billions per second for a century — before a collision becomes likely. Systems fail from many things; this will not be one of them. Generate freely and do not add uniqueness checks against a central registry 'just in case' — that reintroduces the coordination UUIDs exist to avoid.",
    },
    {
      type: "p",
      text: "Does v7 reveal how many records I create? Indirectly, yes: anyone holding two of your IDs can see the time between them, and a public sequence of IDs reveals your creation rate and total volume over time. Competitors have inferred business metrics from exactly this. It is the same trade as auto-increment IDs, softened — but if record timing or volume is sensitive, that is a real argument for v4 on anything public-facing.",
    },
    {
      type: "p",
      text: "Should API resources use v4 or v7 in URLs? v4, usually. The database benefit of v7 is internal; the URL is a public surface where the timestamp leak lives. A common pattern is both: v7 as the internal primary key, and the same value exposed — or a v4 public identifier alongside — depending on how much the timing matters. Decide per resource, not per habit.",
    },
    {
      type: "p",
      text: "My framework only generates v4 — is that fine? For almost every application, yes. The v7 advantage is a write-scaling optimisation that matters at high insert rates into indexed tables. A small or medium application will never feel v4's index fragmentation; switch when you have the scale to measure it, or when you are starting a table fresh and v7 costs you nothing.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Generate UUID v4s and secure passwords with the [Password & UUID Generator](https://byte-kit.dev/tools/password-uuid-generator) — everything runs locally in your browser.",
    },
  ],
},
{
  slug: "how-to-reduce-svg-file-size",
  title: "How to Reduce SVG File Size",
  excerpt:
    "Most SVG bloat is decimal precision, editor metadata, and unused definitions. Run SVGO and you will typically cut 30–70% with zero visual change.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "Images & Media",
  content: [
    {
      type: "p",
      text: "Short answer: run SVGO — npx svgo logo.svg -o logo.min.svg — and you will typically cut 30–70% with zero visual change. Most SVG bloat is not the artwork: it is decimal precision with six places, editor metadata from Illustrator or Figma, and gradient definitions nothing references.",
    },
    { type: "h2", text: "Where the bloat actually comes from" },
    {
      type: "p",
      text: "Open a freshly exported SVG in a text editor and the surprise is how little of the file is drawing. A typical design-tool export carries the editor's own bookkeeping: XML comments naming the generator, namespaced attributes only that editor understands, layer names, and sometimes the entire editing history's worth of unused swatches, gradients, and symbols left over from earlier drafts. Then comes the drawing itself, written the way a machine writes it — every coordinate spelled out to five or six decimal places, every shape in its own group, transforms stacked on transforms. None of that is malice; the export is optimised for re-opening in the editor, not for your visitors' bandwidth. Optimisation is simply translating the file from editor-speak to browser-speak: same picture, none of the diary entries. Knowing this tells you where the wins are ranked — precision first, metadata second, structure third — which is the order the rest of this post follows.",
    },
    { type: "h2", text: "SVGO in one command" },
    {
      type: "p",
      text: "SVGO is the standard optimizer: a pipeline of plugins that each remove one category of bloat. You do not even need to install it — npx runs it once and forgets it:",
    },
    {
      type: "code",
      lang: "bash",
      code: `# Optimize a single file
npx svgo logo.svg -o logo.min.svg

# A typical Illustrator export:
# logo.svg      → 38.4 KB
# logo.min.svg  → 11.2 KB  (70.8% smaller, looks identical)`,
    },
    { type: "h2", text: "Precision is the #1 lever" },
    {
      type: "p",
      text: "The single biggest source of bloat is numeric precision. A path point written as 12.345678 is visually identical to 12.35 at any normal size, but costs four extra characters — multiplied across hundreds of points. SVGO's floatPrecision option controls this: 2 decimals is a safe starting point, 1 is fine for simple icons, and detailed illustrations may need 3. If curves start looking wobbly, you went too far.",
    },
    {
      type: "p",
      text: "It helps to see why the waste is so large. Precision costs are multiplicative: an illustration with 400 path points, each with two coordinates per command and several commands per path, can carry thousands of numbers. Trimming four surplus characters from each of 3,000 numbers removes 12 KB of pure nothing — often a third of the whole file — while moving no point by more than a hundredth of a pixel at display size. That asymmetry is why precision outranks everything else: it is the only optimisation whose savings scale with the artwork's complexity while its visual risk stays near zero, right up until the moment curves start to wobble, which is your signal to stop.",
    },
    { type: "h2", text: "The easy wins SVGO handles" },
    {
      type: "list",
      items: [
        "Editor metadata: Illustrator, Inkscape, and Figma namespaces plus generator comments — useful to the editor, dead weight on the web.",
        "Unused definitions: gradients, filters, and clip paths that nothing in the file references.",
        "Collapsed groups: nested <g> elements with no meaningful attributes get merged away.",
        "Shortened IDs and cleaned path data: absolute coordinates become relative where shorter, and redundant commands are dropped.",
      ],
    },
    { type: "h2", text: "Worked example: one logo, three stages" },
    {
      type: "p",
      text: "Here is a realistic run on a company logo exported from a design tool, optimised in stages so you can see which lever does what:",
    },
    {
      type: "list",
      items: [
        "As exported: 38.4 KB. The file opens with generator comments and editor namespaces, the paths carry six-decimal coordinates, and two gradients sit in the definitions unused — leftovers from an earlier colour direction.",
        "After SVGO defaults: 14.9 KB. Metadata gone, unused definitions removed, groups collapsed, IDs shortened. Nothing about the picture has changed; this stage is pure bookkeeping removal, and it is where most of the win lives for typical logos.",
        "After precision tuning (floatPrecision 2): 11.2 KB. The final quarter comes from the coordinates alone. At 1 decimal it would reach about 10.1 KB, but two curves start to flatten at small sizes — the correct call is to stop at 2 and bank the 71% total saving.",
        "After the server's brotli compression: roughly 3.5 KB on the wire. This last number is the one your visitors actually pay, and it is why the server step at the end of this post is not optional garnish — it multiplies everything before it.",
      ],
    },
    {
      type: "p",
      text: "The habit to take from the example is the staging: run the safe defaults first, then tune precision as its own step, checking the render after each. When something does break — and eventually something will — you know exactly which stage broke it.",
    },
    { type: "h2", text: "Dedupe repeated shapes with <use>" },
    {
      type: "p",
      text: "When the same shape repeats — icon sets, dot patterns, repeated logos — define it once in <defs> and reference it. The savings compound with every duplicate:",
    },
    {
      type: "code",
      lang: "html",
      code: `<defs>
  <circle id="dot" r="5" fill="#F00" />
</defs>
<use href="#dot" x="10" y="10" />
<use href="#dot" x="30" y="10" />
<use href="#dot" x="50" y="10" />`,
    },
    { type: "h2", text: "When smaller is the wrong goal" },
    {
      type: "p",
      text: "Two situations deserve a warning. First, an SVG with a photograph inside it is not really a vector file — it is a JPEG or PNG wrapped in XML, usually base64-encoded, which makes it about 33% larger than the image alone. No optimiser fixes that; the fix is to take the photo out and serve it as a proper WebP or JPEG, keeping SVG for genuine vector artwork. Second, if the SVG is your site's favicon or a logo you will re-edit next month, the optimised file is a delivery artifact, not a source — exactly the masters rule from image conversion. This matters practically for icons: [How to Create a Favicon for Your Website](/posts/how-to-create-a-favicon) covers why a bloated editor-export SVG makes a poor favicon, and the cure is the pipeline on this page run before the icon set is generated, not after.",
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "Optimising the file you still need to edit. Cause: running SVGO on the master because it is the copy at hand. Fix: keep the editor source untouched in your project, and treat the optimised output as a build artifact — regenerate it on every export, never hand-edit it.",
        "Stripping the viewBox for a few bytes. Cause: an aggressive preset removes it along with width and height. Fix: the viewBox is what makes an SVG scale; keep removeViewBox off. A scalable graphic that cannot scale has lost its reason to exist.",
        "One precision setting for every file. Cause: a single config copied across a whole project. Fix: icons tolerate 1 decimal, logos are safe at 2, detailed illustrations may need 3. Precision is per-artwork judgement, not a global constant.",
        "Assuming the savings end at the file. Cause: checking the .svg size and stopping. Fix: measure what the server sends — with gzip or brotli enabled, text-heavy SVGs shrink dramatically again in transit (see the worked example). An uncompressed server can quietly undo half your optimisation.",
        "Converting text to paths just to shrink the file. Cause: outlined text has no font dependency, which feels tidy. Fix: outlined text is usually larger, is invisible to screen readers and search engines, and cannot be selected or restyled. Keep real text unless the file is a logo, where letterforms are artwork.",
      ],
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "Letting SVGO strip the viewBox: without a viewBox the SVG cannot scale responsively. Keep removeViewBox off unless the SVG is sized only by width and height attributes.",
        "Rounding too aggressively: floatPrecision 1 on a detailed illustration turns smooth curves wobbly. Start at 2 and drop to 1 only for simple icons.",
        "Optimizing your only copy: minified SVGs are miserable to edit. Keep the source file and optimize on export.",
        "Merging paths across different styles: mergePaths only saves when adjacent paths share the same fill — merging across opacities or strokes changes how it renders.",
        "Skipping the visual check: always compare before and after in a browser, at 1x and 2x zoom, before shipping.",
      ],
    },
    { type: "h2", text: "Compress on the server too" },
    {
      type: "p",
      text: "SVG is text, and text compresses extremely well — gzip or brotli on the server shrinks the transfer size far beyond what SVGO alone does. Most hosts and CDNs enable this for text formats automatically, but SVG is occasionally missed because its MIME type (image/svg+xml) sits in the image family — it is worth one check in your server config or your browser's network panel, where the transferred size column tells you the truth. The two steps stack: SVGO removes what the file does not need, compression removes the redundancy in what remains, and together they routinely take an exported SVG to a tenth of its starting weight. It is the same layered thinking as serving modern raster formats — [WebP vs JPEG](/posts/webp-vs-jpeg) covers that side — with SVG's version being, if anything, easier wins.",
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "Is SVGO safe — can it break my artwork? With default settings, almost never: the default plugins remove bookkeeping, not drawing. The breakages people hit come from aggressive options — stripping the viewBox, collapsing groups that CSS or JavaScript hooks into, or rounding precision too far. The professional habit is simple: optimise a copy, open before and after side by side at high zoom, and only then ship. Thirty seconds of looking beats any guarantee.",
    },
    {
      type: "p",
      text: "My SVG is still large after SVGO — why? Three usual suspects. An embedded raster image (a photo inside the SVG) dwarfs everything else and SVGO cannot shrink it. Thousands of genuinely distinct path points — a detailed map or illustration — have a real floor set by the artwork itself. Or heavy use of filters and gradients, which are legitimately part of the drawing. Diagnose by opening the file and looking for a base64 blob; that is suspect number one nine times out of ten.",
    },
    {
      type: "p",
      text: "Should I inline SVG into the HTML instead of linking a file? For small icons used once, inlining is often best: no extra request, and CSS can style the shapes directly. For anything reused across pages, a linked file wins because the browser caches it once. Either way, optimise first — inlined bloat is paid on every page load, with no cache to save you.",
    },
    {
      type: "p",
      text: "Does SVG size affect SEO? Only through speed, the same as every other asset: smaller files load faster, and page experience follows. There is no direct ranking bonus for a small SVG — but a 200 KB unoptimised logo repeated on every page of a site is a real, self-inflicted weight, and removing it is one of the cheapest speed improvements available.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Drop an SVG into the [SVG Optimizer](https://byte-kit.dev/tools/svg-optimizer) to strip the bloat in your browser — no install, no upload.",
    },
  ],
},
{
  slug: "how-to-create-a-favicon",
  title: "How to Create a Favicon for Your Website",
  excerpt:
    "One square source image, four sizes, three link tags: 16 and 32px for tabs, 180px for Apple touch icons, 192 and 512px for PWAs.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "Images & Media",
  content: [
    {
      type: "p",
      text: "Short answer: start from one square source image and export it at 16x16 and 32x32 for browser tabs, 180x180 for Apple touch icons, and 192x192 plus 512x512 if you ship a PWA. Link the files in your HTML head and keep a favicon.ico at your site root. That covers nearly every browser and device with three link tags.",
    },
    { type: "h2", text: "The sizes you actually need" },
    {
      type: "list",
      items: [
        "16x16 and 32x32 — browser tabs and bookmarks. The 32px version covers high-density displays.",
        "180x180 — apple-touch-icon.png, used when someone adds your site to their iOS home screen.",
        "192x192 and 512x512 — referenced from your web app manifest for installable PWAs.",
        "favicon.ico at the site root — browsers still request this file automatically, so ship it even when you link everything explicitly.",
      ],
    },
    { type: "h2", text: "ICO vs PNG vs SVG" },
    {
      type: "p",
      text: "ICO is a container format that can hold several sizes in one file, which is why favicon.ico remains the safest default for tabs. PNG is the right choice for the apple-touch-icon and the PWA icons — it is universally supported and easy to generate. SVG scales infinitely and stays tiny for simple marks, but not every browser supports SVG favicons, so always ship a PNG or ICO fallback alongside it.",
    },
    { type: "h2", text: "How a browser actually finds your favicon" },
    {
      type: "p",
      text: "It helps to know the order a browser follows, because three of the mistakes at the end of this post come from assuming the browser reads your HTML first. It does not — not quite. When a browser loads a page, it first looks at the <link rel=\"icon\"> tags in your HTML head and uses the best match for the size it needs. If it finds no link tag, or the linked file fails to load, it falls back to requesting /favicon.ico from your site root automatically — that request happens even on pages that never mention a favicon, which is why a missing root file shows up as 404 noise in server logs. Bookmarks, history entries, and the new-tab page each re-check the icon on their own schedule, and each one caches what it finds separately, so a tab can show the new icon while a bookmark still shows the old one for days. The practical rule follows from that order: link your icons explicitly, and still ship the root favicon.ico as the safety net, because some requests will never read your HTML at all.",
    },
    { type: "h2", text: "Worked example: the complete file set from one 512px source" },
    {
      type: "p",
      text: "Start with a single square source image, at least 512x512, with your mark centred and nothing important near the edges. From that one file, export this set — it is the whole job, and every file below has a specific consumer:",
    },
    {
      type: "code",
      lang: "text",
      code: `/public
  favicon.ico            (contains 16, 32 and 48px — browser tabs, bookmarks)
  icon-32.png            (32x32 — high-density tabs)
  icon.svg               (vector — modern browsers, infinitely sharp)
  apple-touch-icon.png   (180x180, solid background — iOS home screen)
  icon-192.png           (192x192 — PWA manifest)
  icon-512.png           (512x512 — PWA manifest, install prompt)
  site.webmanifest       (tells the browser the PWA icons exist)`,
    },
    {
      type: "p",
      text: "Link them in your HTML head like this:",
    },
    {
      type: "code",
      lang: "html",
      code: `<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="icon" href="/icon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">`,
    },
    {
      type: "p",
      text: "And the manifest itself is short — it is just a list of the two PWA sizes plus the name and colours the install prompt shows:",
    },
    {
      type: "code",
      lang: "json",
      code: `{
  "name": "My Website",
  "short_name": "My Site",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ],
  "theme_color": "#111827",
  "background_color": "#ffffff",
  "display": "standalone"
}`,
    },
    {
      type: "p",
      text: "Walk through the choices, because each line is a decision you will face on your own site. The ICO file holds three sizes inside one file, so an old browser that only understands ICO still gets a crisp icon at whatever size it asks for. The PNG at 32px is there for the browsers that prefer a raster icon over the ICO container. The SVG is listed before the PNG so a modern browser picks the sharp vector version, while an older one skips the type it does not understand and falls through to the PNG — that fallback order is the whole point of listing all three. The Apple touch icon is a separate link with no sizes attribute, because iOS ignores the generic icon links and looks for this one by name. And the manifest is linked last because only installable PWAs need it; a plain site can skip the manifest and the two PWA icons entirely and still be fully covered by the first four lines.",
    },
    { type: "h2", text: "Second variant: SVG-first, with a dark-mode icon" },
    {
      type: "p",
      text: "If your mark is a simple shape — a letter, a geometric logo, a single bold symbol — the modern setup flips the order: SVG first, PNG as the fallback, and a second SVG that only loads in dark mode, so a dark logo stays visible on a dark tab bar instead of vanishing into it:",
    },
    {
      type: "code",
      lang: "html",
      code: `<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="icon" href="/icon-dark.svg" type="image/svg+xml"
      media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
    },
    {
      type: "p",
      text: "Two things to get right here. First, the dark-mode icon only swaps where the browser supports the media attribute on icon links — Chrome and Firefox do, and everywhere else the first SVG simply stays, so the dark variant is a progressive enhancement, never a dependency. Second, do not make the dark icon by inverting the whole mark; redraw or recolour only the parts that need it, because a blind invert turns a carefully chosen brand colour into its opposite. If your mark is photographic, detailed, or relies on gradients, skip the SVG-first route entirely and stay with the PNG set from the worked example above — SVG only wins when the artwork is simple enough to stay legible at 16 pixels.",
    },
    { type: "h2", text: "Designing for 16 pixels (the part most people skip)" },
    {
      type: "p",
      text: "A favicon is not a small logo — it is a 16-pixel symbol, and most failures happen because the source image was designed at full size and shrunk without a second thought. Design for the smallest size first: one bold shape, high contrast, no text, no thin lines, and nothing important within the outer 10% of the square, because browsers crop and round the edges more aggressively than you expect. Test the real thing, not the source file: open your site, shrink the tab until only the icon shows, and check it against a light tab bar and a dark one. If you cannot tell what it is at arm's length from your screen, simplify it — remove a detail, thicken a stroke, or drop a second colour — and test again. Two related choices matter here as well. For the format question, [PNG vs JPG: Which Format to Use](/posts/png-vs-jpg-which-format-to-use) covers why PNG is the right raster choice for icons (lossless, with transparency), and if your source is an SVG logo, [How to Reduce SVG File Size](/posts/how-to-reduce-svg-file-size) shows how to strip the editor metadata out of it before it becomes your favicon — a 200 KB exported SVG with embedded fonts is a real thing, and it will slow every first paint that loads it.",
    },
    { type: "h2", text: "The minimal HTML" },
    {
      type: "p",
      text: "Place the files at your site root and add this to your <head>:",
    },
    {
      type: "code",
      lang: "html",
      code: `<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "The new favicon will not show up. Cause: aggressive caching — browsers hold onto favicons for weeks, and a hard refresh often does not clear the icon cache. Fix: bump a query string (/favicon.ico?v=2) and check in a fresh browser profile or a private window, which has no cached icon to cling to.",
        "The icon looks fine in the tab but black on an iPhone home screen. Cause: the apple-touch-icon has transparent areas, and iOS fills transparency with black. Fix: export the 180x180 with a solid background baked in, exactly as the traps list below says — do not rely on the PNG's alpha channel here.",
        "A full logo becomes a smudge in a tab. Cause: the source was designed at 512px and shrunk without simplifying. Fix: design for 16px first (see the section above) — one shape, no text, thick strokes — and test it in a real narrow tab.",
        "404 noise for /favicon.ico in the server logs. Cause: the root file is missing and browsers request it automatically. Fix: ship a real favicon.ico at the root even when you link everything explicitly.",
        "SVG-only setup shows no icon for some visitors. Cause: not every browser supports SVG favicons, and Safari is the notable holdout. Fix: always ship the ICO or PNG fallback alongside the SVG, as in both examples above.",
        "The PWA install prompt shows a generic icon. Cause: the manifest is linked but the 192px or 512px icon is missing, misnamed, or the wrong size. Fix: check the manifest's src paths against the real filenames, and confirm both icons are exactly the sizes the manifest claims — a 512px file declared as 192px will be rejected silently.",
      ],
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "Aggressive caching: browsers hold onto favicons for weeks. After an update, bump a query string (/favicon.ico?v=2) so visitors actually see the new icon.",
        "Transparency on apple-touch-icon: iOS fills transparent areas with black. Export the 180x180 with a solid background.",
        "Detail that dies at 16px: a full logo becomes a smudge in a tab. Design for the smallest size first — one bold shape, high contrast, no text.",
        "Missing root favicon.ico: browsers request /favicon.ico on their own. If it is not there, you get 404 noise in your server logs.",
        "SVG-only setups: fine where supported, but without a PNG or ICO fallback some visitors get no icon at all.",
      ],
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "Do I still need favicon.ico in 2026? Yes. Modern browsers prefer SVG or PNG when you link them, but the root favicon.ico is still the automatic fallback for bookmarks, history, older browsers, and any request that never reads your HTML. It costs one small file to keep, and removing it buys you nothing but 404s.",
    },
    {
      type: "p",
      text: "Why won't my updated favicon show up? Because favicons are cached far more aggressively than pages — weeks, not minutes, and a normal hard refresh often leaves the icon cache alone. Bump the query string on the link (?v=2), then check in a private window or a fresh browser profile. If it shows there, the file is fine and the old cache just needs time to expire for returning visitors.",
    },
    {
      type: "p",
      text: "Can I use an emoji as my favicon? You can, and it is a legitimate shortcut for a personal site: an SVG file containing a single emoji character renders as a favicon in browsers that support SVG icons. It is not a substitute for a real brand mark on a business site, and it still needs the PNG or ICO fallback for browsers without SVG support — but for a quick project it works, and it is sharp at every size by definition.",
    },
    {
      type: "p",
      text: "Does a favicon help SEO? Not directly — Google does not rank pages higher for having a favicon. Indirectly, it matters: Google shows your favicon next to your result in mobile search, and a missing or broken icon makes the result look unfinished, which costs clicks. It is a trust signal for humans, not a ranking factor for the crawler.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Upload your logo to the [Favicon Generator](https://byte-kit.dev/tools/favicon-generator) — it exports every size plus the HTML snippet, all in your browser with nothing uploaded.",
    },
  ],
},
{
  slug: "how-to-convert-json-to-csv",
  title: "How to Convert JSON to CSV (Python, jq, and Online)",
  excerpt:
    "JSON converts cleanly to CSV when it is an array of flat objects — here is the Python, pandas, and jq for it, plus what to do with nested data.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "JSON & Data",
  content: [
    {
      type: "p",
      text: "Short answer: JSON converts cleanly to CSV when it is an array of flat objects — each object becomes a row, each key becomes a column. In Python it is ten lines with the csv module, and on the command line it is a single jq invocation. The only real work is nested data, which CSV cannot represent directly.",
    },
    { type: "h2", text: "The shape that converts cleanly" },
    {
      type: "p",
      text: "CSV is two-dimensional: rows and columns, nothing else. The JSON shape that maps onto it without decisions is an array of objects with the same flat keys:",
    },
    {
      type: "code",
      lang: "javascript",
      code: `[
  { "id": 1, "name": "Alice", "role": "admin" },
  { "id": 2, "name": "Bob", "role": "editor" }
]
// becomes:
// id,name,role
// 1,Alice,admin
// 2,Bob,editor`,
    },
    {
      type: "p",
      text: "Everything difficult about this conversion lives in the gap between that ideal shape and real JSON. Real API responses nest objects inside objects, hide arrays inside records, and let different records carry different keys. None of that makes conversion impossible — it makes it a set of decisions instead of a single command. The sections below are those decisions, in the order you will meet them: flatten or not, which columns exist, and what to do with lists.",
    },
    { type: "h2", text: "Python: csv.DictWriter" },
    {
      type: "p",
      text: "For flat records, the standard library is all you need. This assumes the data is a list of dicts with uniform keys:",
    },
    {
      type: "code",
      lang: "python",
      code: `import json, csv

with open("data.json") as f:
    data = json.load(f)

with open("out.csv", "w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=data[0].keys())
    writer.writeheader()
    writer.writerows(data)`,
    },
    { type: "h2", text: "When records do not share the same keys" },
    {
      type: "p",
      text: "The snippet above trusts the first record to name every column, and real data breaks that trust quietly: if record one lacks a field that record forty has, that field never becomes a column and its values vanish without an error. The robust version collects the union of all keys first, in first-seen order, and hands that to the writer. Missing values then become empty cells — which is the truth about the data — instead of disappearing entirely:",
    },
    {
      type: "code",
      lang: "python",
      code: `fieldnames = []
for row in data:
    for key in row:
        if key not in fieldnames:
            fieldnames.append(key)

writer = csv.DictWriter(f, fieldnames=fieldnames, restval="")
writer.writeheader()
writer.writerows(data)`,
    },
    { type: "h2", text: "Nested data: pandas json_normalize" },
    {
      type: "p",
      text: "When objects contain objects, flatten them first. json_normalize turns nested keys into dot-notation columns:",
    },
    {
      type: "code",
      lang: "python",
      code: `import pandas as pd

data = [
    {"id": 1, "user": {"name": "Alice", "city": "NYC"}},
    {"id": 2, "user": {"name": "Bob", "city": "SF"}},
]

df = pd.json_normalize(data, sep=".")
df.to_csv("out.csv", index=False)
# id,user.name,user.city
# 1,Alice,NYC
# 2,Bob,SF`,
    },
    { type: "h2", text: "Arrays inside records: join or explode" },
    {
      type: "p",
      text: "Flattening handles nested objects; arrays need a different decision, because a cell cannot hold a list. You have exactly two honest options. Join the values into one cell with a separator that is not a comma — tags: [\"a\", \"b\"] becomes a|b — which keeps one row per record and is right when the list is a property of the record, like tags or categories. Or explode the array into multiple rows, one per element, repeating the record's other values on each row — right when each element is really its own fact, like one row per item in an order. What you must not do is let a tool silently stringify the array into a cell like \"['a', 'b']\": it looks converted, but no spreadsheet or parser downstream can use it, and the failure only shows up later, in someone else's hands.",
    },
    { type: "h2", text: "The jq one-liner" },
    {
      type: "p",
      text: "On the command line, jq handles the whole job — headers included:",
    },
    {
      type: "code",
      lang: "bash",
      code: `jq -r '(.[0] | keys_unsorted) as $k | $k, map([.[ $k[] ]])[] | @csv' data.json > out.csv`,
    },
    {
      type: "p",
      text: "The @csv filter is doing the unglamorous work that makes this safe: it quotes values containing commas, quotes, or newlines exactly the way the CSV standard requires. That is the difference between a converter and a string join — and it is why hand-rolled conversions that split on commas in a text editor produce files that fall apart the first time a value contains one.",
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "Trusting the first record for the columns. Cause: fieldnames taken from data[0] alone. Fix: build the union of keys across every record first (snippet above) — silent column loss is the worst failure mode because nothing looks wrong.",
        "Stringifying nested objects into cells. Cause: converting without flattening, so a cell ends up holding \"{'name': 'Alice'}\". Fix: flatten with json_normalize or jq's paths first; a cell should hold a value, not a data structure.",
        "Opening the CSV in Excel and seeing one giant column. Cause: your locale's Excel expects semicolons. Fix: it is the delimiter setting, not your data — import via Data → From Text/CSV, or export with the separator your audience's Excel expects.",
        "Losing leading zeros. Cause: Excel and Sheets reinterpret values like 00742 as numbers and trim them. Fix: for ID-like columns, this is a spreadsheet display behaviour, not a conversion error — the CSV itself is correct; format the column as text on import if the zeros matter.",
        "Huge files converted in a browser tab. Cause: pasting a 200 MB JSON into an online tool. Fix: anything over a few megabytes belongs in the Python or jq route, which stream through the file instead of holding it in a web page.",
      ],
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "Nested objects don't fit: CSV has no nesting. Flatten with json_normalize first, or the converter joins the object into a single unreadable cell.",
        "Non-uniform keys: if some records have fields others lack, collect every key across all records before writing — otherwise columns silently disappear.",
        "Commas inside values: a value like \"Boston, MA\" must be quoted. DictWriter, pandas, and @csv all do this automatically; a hand-rolled string join does not.",
        "Forgetting newline=\"\" in Python: on Windows, the csv module without it writes a blank line after every row.",
        "Excel showing one column: in some locales Excel expects semicolons, not commas. If everything lands in a single column, the delimiter is the problem — not your data.",
      ],
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "Can CSV convert back to JSON losslessly? Only if the CSV never flattened anything. A flat table round-trips fine — every cell becomes a string, so numbers and booleans come back as text unless the tool infers types. But flattened dot-notation columns and joined arrays do not un-flatten themselves; the structure you decided away during conversion stays decided. Keep the original JSON as the master, exactly like keeping original images when you convert formats.",
    },
    {
      type: "p",
      text: "What if my JSON is one big object, not an array? Then there is no table yet — a single object is one row at most. Usually the array you want lives inside it, under a key like results, data, or items; extract that array and convert it. If the object is genuinely a key-value map, converting it as two columns (key, value) is the honest shape.",
    },
    {
      type: "p",
      text: "Why do my numbers come out as text when I convert back? Because CSV has no types — every cell is characters, and 42, true, and 2026-01-01 are all just strings that a reader may interpret. If a downstream tool needs real types, agree the interpretation explicitly (or keep a JSON Schema for the data) instead of hoping each tool guesses the same way.",
    },
    {
      type: "p",
      text: "Can I convert YAML the same way? Yes — YAML is a superset of JSON, so the path is YAML to JSON first, then everything on this page applies unchanged. [Convert YAML to JSON](/posts/convert-yaml-to-json) covers that first step.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Paste your JSON into the [JSON / YAML / CSV](https://byte-kit.dev/tools/json-yaml-csv) — it converts in your browser with nothing uploaded, and shows you exactly how nested fields get flattened.",
    },
  ],
},
{
  slug: "glassmorphism-css-effect",
  title: "How to Create the Glassmorphism Effect with CSS",
  excerpt:
    "Five CSS properties make the frosted-glass look: a translucent background, backdrop-filter blur and saturate, a thin light border, rounded corners, and a soft shadow.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "CSS & Design",
  content: [
    {
      type: "p",
      text: "Short answer: glassmorphism is five CSS properties on a panel — a translucent rgba() background, backdrop-filter with blur() and saturate(), a thin light border, rounded corners, and a soft shadow — placed over a colorful background. The blur does the frosted-glass work; everything else sells the illusion.",
    },
    { type: "h2", text: "The recipe" },
    {
      type: "code",
      lang: "css",
      code: `.glass {
  background: rgba(255, 255, 255, 0.15);
  -webkit-backdrop-filter: blur(12px) saturate(160%);
  backdrop-filter: blur(12px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}`,
    },
    {
      type: "p",
      text: "Each property has a job: the translucent background lets the page show through; blur() frosts whatever sits behind the panel (not the panel's own content); saturate() keeps the blurred colors vivid instead of washing out to grey; the 1px light border catches the edge like the rim of real glass; and the radius plus shadow lift the panel off the page. The -webkit- prefix is still needed for older Safari versions.",
    },
    { type: "h2", text: "How backdrop-filter actually works" },
    {
      type: "p",
      text: "Most developers meet backdrop-filter for the first time in a glassmorphism recipe, and it helps to know exactly what it does, because three of the common failures below come from misunderstanding it. A normal filter changes the element itself — its text, its images, everything inside it. backdrop-filter does the opposite: it leaves the element's own content completely alone and instead processes everything that has already been painted behind the element, in the area the element covers. That is why the text on a glass panel stays sharp while the photo underneath it goes soft. It is also why the panel must be at least partly transparent: if the background is fully opaque, there is nothing to see the processed backdrop through, and the filter has no visible effect at all. Finally, the backdrop is live. If the background scrolls, animates, or plays video, the frosted area updates with it — pretty, but not free, which is why the performance note at the end of this post matters.",
    },
    { type: "h2", text: "It only works over a real background" },
    {
      type: "p",
      text: "On a flat solid color the blur has nothing to frost, so the effect vanishes and you are left with a grey translucent box. Glassmorphism needs a gradient, a photo, or a pattern behind it. Test your panel over the busiest background your page has — if the glass reads there, it reads anywhere.",
    },
    { type: "h2", text: "Worked example: a glass pricing card, step by step" },
    {
      type: "p",
      text: "Here is the recipe used for something real: a pricing card floating over a gradient hero section. The HTML is deliberately plain — one wrapper that carries the background, and one card:",
    },
    {
      type: "code",
      lang: "html",
      code: `<section class="hero">
  <div class="glass-card">
    <h3>Pro plan</h3>
    <p class="price">$12 / month</p>
    <p>Everything in Starter, plus unlimited projects and priority support.</p>
    <a class="button" href="/signup">Start free trial</a>
  </div>
</section>`,
    },
    {
      type: "code",
      lang: "css",
      code: `.hero {
  /* The background IS the effect — without it there is nothing to frost */
  background: linear-gradient(135deg, #6a5cff 0%, #e14eca 55%, #ffb86b 100%);
  padding: 64px 24px;
  display: grid;
  place-items: center;
}

.glass-card {
  max-width: 340px;
  padding: 28px;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.14);
  -webkit-backdrop-filter: blur(14px) saturate(160%);
  backdrop-filter: blur(14px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 20px;
  box-shadow: 0 12px 40px rgba(31, 8, 64, 0.35);
}`,
    },
    {
      type: "p",
      text: "Walk through the choices, because each one is a decision you will face on your own design. The gradient runs from violet through pink to warm orange — three clearly different colors, so the blur has something interesting to mix at every point under the card. The card's background alpha is 0.14, near the low end of the usable range: low enough that the frosted gradient clearly shows, high enough that white text stays readable over the brightest part of the gradient. The blur is 14px rather than the 12px in the basic recipe, because the gradient's color bands are wide and a stronger blur stops the boundary between pink and orange showing as a hard line through the card. The shadow color is a deep violet-black at 0.35 alpha instead of plain black, which ties the shadow to the background's own colors and looks noticeably softer. If you change one thing at a time in a live editor — alpha first, then blur — you will see within a minute which of these values your own background wants; there is no universal perfect set, only a perfect set for the image behind your panel.",
    },
    { type: "h2", text: "Second variant: dark glass" },
    {
      type: "p",
      text: "Not every design sits on a bright gradient. For a dark photo or a dark-mode dashboard, flip the tint from white to black and raise the alpha slightly, because dark glass needs more tint to separate from a dark backdrop:",
    },
    {
      type: "code",
      lang: "css",
      code: `.glass-dark {
  background: rgba(15, 15, 25, 0.35);
  -webkit-backdrop-filter: blur(16px) saturate(140%);
  backdrop-filter: blur(16px) saturate(140%);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
}`,
    },
    {
      type: "p",
      text: "Note what stayed the same: the border is still light — a dark panel with a dark border disappears — and the shadow got stronger, not weaker, because on a dark background the shadow is the only thing separating the panel from what's behind it. This variant is the one to reach for on media players, video overlays, and dark navigation bars, where a white-tinted panel would fight the content.",
    },
    { type: "h2", text: "Tuning the four values that matter" },
    {
      type: "list",
      items: [
        "Blur (8–20px). Below about 8px the backdrop stays recognizable and the panel reads as a window, not frosted glass. Above 20px you pay more performance for almost no visual difference. Start at 12px and move in 2px steps.",
        "Background alpha (0.10–0.25 for light glass). This is your readability dial. If text gets hard to read, raise the alpha before you touch anything else — it is almost always the real problem.",
        "Saturate (140–180%). Blur desaturates by nature. Anything under about 140% and bright backgrounds start to look dusty; over 180% and colors can turn neon.",
        "Border alpha (0.25–0.4). The border is the edge highlight. Too faint and the panel bleeds into the background; too strong and it looks like an outlined box instead of glass.",
      ],
    },
    {
      type: "p",
      text: "If your tint colors start as hex codes, [How HEX to RGB Conversion Works](/posts/hex-to-rgb-how-conversion-works) shows how to turn them into the rgba() values these recipes need — the last of the four numbers is simply the alpha above, written as a decimal.",
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "The panel is just a grey translucent box. Cause: nothing colorful behind it, or the background is on the panel itself instead of behind it. Fix: put the gradient, photo, or pattern on a parent element (or the page) and keep the panel transparent.",
        "The blur does nothing at all. Cause: an ancestor has overflow: hidden plus a transform or filter creating a different rendering context — or the background alpha is 1, so no backdrop shows through. Fix: lower the alpha first; if it still fails, move the panel out of the transformed ancestor.",
        "Colors look washed out and dusty. Cause: blur without saturate(). Fix: add saturate(150–180%) to the same backdrop-filter line — this is the single most skipped step in the whole technique.",
        "It works in Chrome but not Safari. Cause: the -webkit- prefixed line is missing. Fix: always ship both lines, prefixed first, exactly as in the recipe above.",
        "Text fails contrast checks. Cause: a changing background means changing contrast — fine over the dark corner, unreadable over the bright one. Fix: raise the panel alpha, add a very subtle dark text-shadow, or place a soft dark gradient behind the text area. Test over the brightest and darkest parts of the backdrop, not the average.",
        "Scrolling stutters on phones. Cause: too many backdrop-filter panels — it is one of the most expensive effects a browser paints, and it repaints whenever the backdrop moves. Fix: keep glass to a handful of hero elements, and never put it on long scrolling lists or dozens of cards. The shadow values matter here too — [CSS Box Shadow Explained](/posts/css-box-shadow-explained) covers how shadow size and blur drive paint cost.",
      ],
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "Skipping saturate(): blur() alone washes colors out to grey. saturate(150–180%) is what keeps frosted glass vivid.",
        "Forgetting -webkit-backdrop-filter: older Safari versions need the prefix — without it the panel is just a translucent box there.",
        "Text that fails contrast: a translucent panel over a changing background can drop below readable contrast. Test over the brightest and darkest parts of the backdrop, or add a subtle text shadow.",
        "Too many blurred panels: backdrop-filter is one of the more expensive CSS properties. A few panels are fine; dozens will make scrolling stutter, especially on low-end phones.",
        "Glass over a flat background: with nothing colorful behind it there is no frosted effect — just a grey box.",
      ],
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "Does glassmorphism work in all browsers? Yes, in every modern browser — Chrome, Edge, Firefox, and Safari all support backdrop-filter today. Older Safari versions need the -webkit- prefix shown in the recipe, which is why it is still worth shipping both lines. The safe approach is graceful degradation: design the panel so it still looks acceptable as a plain translucent box if the filter is ever ignored.",
    },
    {
      type: "p",
      text: "Is glassmorphism bad for accessibility? It can be, if you let the background decide your contrast. The effect itself is not the problem — the problem is text sitting on an unpredictable backdrop. Keep body text large or bold where you can, hold the panel alpha high enough that the worst-case area of your background still gives you readable contrast, and never put small, low-contrast text on glass. If your audience includes low-vision users, offer a solid-background alternative in your reduced-transparency styles.",
    },
    {
      type: "p",
      text: "What is the difference between glassmorphism and a simple transparent overlay? A transparent overlay only tints what is behind it — the backdrop stays perfectly sharp, so text and shapes behind the panel fight with the panel's own content. Glassmorphism adds blur and saturation to that backdrop, which pushes it into the background and lets the panel read as one solid object. The blur is the whole difference.",
    },
    {
      type: "p",
      text: "Can I animate glass panels? Yes, but animate transform and opacity only — sliding or fading a finished panel is cheap. Animating the blur radius itself forces the browser to redo the expensive backdrop work on every frame and will stutter on most phones.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Dial in the blur, tint, and border on the [Glassmorphism Generator](https://byte-kit.dev/tools/glassmorphism-generator) and copy the finished CSS — it runs entirely in your browser.",
    },
  ],
},
{
  slug: "how-to-convert-avif-to-jpg",
  title: "How to Convert AVIF to JPG",
  excerpt:
    "AVIF files are 30–50% smaller than JPG but won't open everywhere — here's how to convert them (including batch) and what happens to transparency.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "Images & Media",
  content: [
    {
      type: "p",
      text: "Short answer: open the .avif in a browser-based converter and download the JPG — no install, nothing uploaded. On a Mac you can also open it in Preview and use File → Export → JPEG. The only real decisions are the JPG quality (80–90 is the sweet spot) and the background color, because JPG has no transparency.",
    },
    { type: "h2", text: "What AVIF is, and why you have one" },
    {
      type: "p",
      text: "AVIF is an image format built on the AV1 video codec — the compression technology behind modern video streaming, applied to still images. It stores photos 30–50% smaller than JPG at the same visual quality, which is why CDNs serve it and some cameras and apps save in it. Chrome, Firefox, and Safari all open AVIF now, so the files usually arrive quietly — a download or a saved image that picked the format the site served.",
    },
    {
      type: "p",
      text: "The reason you are holding one is almost always someone else's bandwidth bill. Websites serve AVIF because it is the smallest widely supported photo format, and your browser happily saved the file in the format it received. Nothing went wrong — the file is healthy and the picture inside it is full quality. You are not fixing a broken image; you are translating a modern one into the lingua franca every other tool still speaks.",
    },
    { type: "h2", text: "Why convert to JPG at all" },
    {
      type: "p",
      text: "Because the rest of the world hasn't caught up. Older desktop editors, upload forms that whitelist file extensions, office software, and print pipelines often don't recognize .avif — the file won't open, or the form rejects it outright. JPG is the universal fallback: everything reads it, everywhere.",
    },
    { type: "h2", text: "The three ways to convert" },
    {
      type: "list",
      items: [
        "Browser converter: drop the file in, pick a JPG quality, download. The conversion runs locally in your browser — nothing is uploaded, which matters for personal photos.",
        "Mac Preview: open the .avif, then File → Export and choose JPEG. Built in on recent macOS, no extra software needed.",
        "Windows: the Photos app needs the AV1 Video Extension from the Microsoft Store to open AVIF at all. If you'd rather not install it, the browser route skips the problem entirely.",
      ],
    },
    { type: "h2", text: "On the command line, for a whole folder" },
    {
      type: "p",
      text: "For dozens of files, a converter page gets tedious. ImageMagick handles AVIF on recent builds, and ffmpeg always can — one command converts an entire folder, keeping names:",
    },
    {
      type: "code",
      lang: "bash",
      code: `# ImageMagick, one file at a time (works in a loop for folders)
magick photo.avif -quality 88 photo.jpg

# ffmpeg — reliable AVIF support everywhere
ffmpeg -i photo.avif -q:v 3 photo.jpg`,
    },
    {
      type: "p",
      text: "Whichever route you take, the quality dial deserves one sentence of care: JPG quality is not shared between tools. A browser converter's 88, ImageMagick's -quality 88, and ffmpeg's -q:v 3 are three different scales that land in roughly the same visual place — which is why the check that matters is opening one converted photo and looking at it, not memorising numbers.",
    },
    { type: "h2", text: "What you lose in the conversion (and what you don't)" },
    {
      type: "p",
      text: "Converting AVIF to JPG is a one-way step down the format ladder, and it is worth knowing exactly which rungs you pass. You lose the size advantage — expect the JPG to be roughly 1.5–2× the AVIF's bytes at matched quality, because that efficiency was the AVIF's whole point. You can lose HDR and wide-gamut colour: AVIF supports 10-bit colour and HDR, JPG is 8-bit, so a vivid phone photo may flatten slightly. And you lose transparency, covered in the traps below. What you do not lose is the picture: at quality 85–90 the JPG is visually the same photograph, and for the purposes conversion exists for — opening, uploading, printing, sending — that is the trade working as intended. Keep the AVIF originals if the photos matter; the JPG is a compatibility copy, not a replacement master.",
    },
    { type: "h2", text: "Batch it — and a fallback for the web" },
    {
      type: "p",
      text: "Converting one file at a time gets old fast. Queue every AVIF at once and download the results as a single ZIP. And if you're putting images on a website rather than converting for compatibility, you may not need to convert at all — serve AVIF with a JPG fallback and let the browser choose:",
    },
    {
      type: "code",
      lang: "html",
      code: `<picture>
  <source srcset="photo.avif" type="image/avif">
  <img src="photo.jpg" alt="A photo that works everywhere">
</picture>`,
    },
    {
      type: "p",
      text: "This is the same layered strategy as [WebP vs JPEG](/posts/webp-vs-jpeg): newest format first for browsers that support it, universal format underneath for everything else. And when the job is many files at once rather than one stubborn download, [How to Convert Multiple PNGs to JPG at Once](/posts/batch-convert-png-to-jpg) covers the batch discipline — copies first, one quality setting, check three files before trusting the rest.",
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "Deleting the AVIF after converting. Cause: treating the JPG as the new original. Fix: the JPG is a lossy compatibility copy of a more efficient master — keep the AVIF, especially for photos you care about.",
        "Converting at quality 100 'to be safe'. Cause: assuming the top of the scale preserves the AVIF's quality. Fix: the conversion already re-encodes; 100 just makes the file enormous without recovering anything. 85–90 is the honest ceiling.",
        "Blaming the converter for a washed-out photo. Cause: the AVIF held HDR or 10-bit colour that JPG physically cannot store. Fix: nothing is broken — it is a format limit. If the colour matters, keep that image as AVIF or PNG and convert a copy for sharing.",
        "Renaming .avif to .jpg. Cause: hoping the extension is the only difference. Fix: the bytes inside are still AVIF and most tools will now fail harder, because they trust the extension. Convert properly — it takes seconds.",
      ],
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "Transparency silently becomes a color: JPG has no alpha channel, so transparent pixels get filled — usually white. If your AVIF has transparency that matters (a logo, an icon), pick the background fill deliberately — or convert to PNG instead.",
        "Quality 100: enormous files with no visible gain over 90. 80–90 is the sweet spot.",
        "Converting one file at a time: queue every AVIF and download a single ZIP instead of repeating the same steps per file.",
        "Converting for a website: you may not need to — serve AVIF with a JPG fallback (see below) and let the browser choose.",
      ],
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "Why won't my AVIF open in Photoshop or my editor? Because support arrived unevenly: browsers adopted AVIF early (it saves them bandwidth), while desktop editors added it late or behind plugins. Your file is fine — the editor is behind. Converting to JPG is the pragmatic bridge until the tool catches up, which is a matter of versions, not years.",
    },
    {
      type: "p",
      text: "Is AVIF better than WebP too? On pure compression, usually yes — AVIF is typically another 20% smaller than WebP at matched quality. WebP's counter-argument is speed and maturity: it encodes far faster and opens in more tools. For converting a file that will not open, though, the contest is irrelevant — JPG is the destination because everything reads it.",
    },
    {
      type: "p",
      text: "Will converting AVIF to JPG reduce quality noticeably? At 85–90, no — not in normal viewing. You are re-encoding a lossy format into another lossy format, so a purist zooming to 200% can find differences, but the practical quality was set by the original AVIF encode, and a high-quality JPG preserves nearly all of it.",
    },
    {
      type: "p",
      text: "Can I convert JPG back to AVIF later? You can, and websites do it routinely — but from the JPG, not from memory of the AVIF. Each generation keeps only what the last format kept. That is the same masters rule as every conversion on this site: convert from the best surviving original, never from a copy of a copy.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Drop your .avif files into the [AVIF Converter](https://byte-kit.dev/tools/avif-converter) — batch conversion, quality control, and a background fill for transparency, all in your browser with nothing uploaded.",
    },
  ],
},
{
  slug: "css-box-shadow-explained",
  title: "How to Use CSS box-shadow (Every Value Explained)",
  excerpt:
    "box-shadow takes offset-x, offset-y, blur, spread, color, and an optional inset — here's what each value does, plus copy-paste recipes and the traps.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "CSS & Design",
  content: [
    {
      type: "p",
      text: "Short answer: box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); — horizontal offset, vertical offset, blur radius, color. That's 90% of what you'll ever write. The full syntax adds an optional spread radius and an inset keyword, and you can stack several shadows with commas.",
    },
    { type: "h2", text: "Each value, in plain English" },
    {
      type: "list",
      items: [
        "offset-x (required): how far the shadow sits left or right of the element. Positive pushes it right.",
        "offset-y (required): how far it sits up or down. Positive pushes it down.",
        "blur-radius (optional): how soft the shadow's edge is. 0 gives a hard, crisp edge.",
        "spread-radius (optional): how much the shadow grows or shrinks beyond the element's box. Positive makes it bigger all around.",
        "color (optional): any CSS color. Leave it out and the shadow uses your text color — which surprises everyone the first time.",
        "inset (optional): flips the shadow inside the element instead of outside it.",
      ],
    },
    {
      type: "code",
      lang: "css",
      code: `.card {
  /* offset-x | offset-y | blur | spread | color */
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.15);
}`,
    },
    { type: "h2", text: "Why real shadows need two layers" },
    {
      type: "p",
      text: "Look at any shadow in the physical world and it has two parts: a small, darker, sharper shadow right where the object meets the surface, and a larger, fainter, softer one spreading beyond it. A single box-shadow can only imitate one of those, which is why one-shadow cards look flat and fake no matter how you tune the numbers. CSS lets you stack shadows with commas — and the standard professional recipe is exactly the physical one: a tight contact shadow (small offset, small blur, higher opacity) layered over an ambient shadow (larger offset, large blur, low opacity). Every recipe in this post is built that way, and once you see shadows as two layers with two jobs, the values stop being guesswork: contact shadows stay small because contact is small, ambient shadows grow as the element's imagined height grows.",
    },
    { type: "h2", text: "Stacking multiple shadows" },
    {
      type: "p",
      text: "Separate shadows with commas — the first one in the list renders on top. Layering a small tight shadow under a large soft one is how you get depth that looks real instead of a single grey smudge:",
    },
    {
      type: "code",
      lang: "css",
      code: `.card {
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.08),
    0 8px 24px rgba(0, 0, 0, 0.12);
}`,
    },
    { type: "h2", text: "Inset: shadows on the inside" },
    {
      type: "p",
      text: "Put inset first and the shadow draws inside the element's frame — pressed buttons, sunken form fields, inner depth on cards:",
    },
    {
      type: "code",
      lang: "css",
      code: `.button:active {
  /* shadow moves inside: the button looks pressed */
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.25);
}`,
    },
    { type: "h2", text: "An elevation scale you can steal" },
    {
      type: "p",
      text: "Interfaces need consistency more than they need any single perfect shadow: a card, a dropdown, and a modal should read as three heights of the same system. A simple three-step scale, each step two layers, covers nearly everything:",
    },
    {
      type: "code",
      lang: "css",
      code: `/* Low — cards, list items */
.raised-1 {
  box-shadow: 0 1px 2px rgba(0,0,0,0.07), 0 4px 12px rgba(0,0,0,0.06);
}
/* Medium — dropdowns, popovers */
.raised-2 {
  box-shadow: 0 2px 4px rgba(0,0,0,0.08), 0 12px 28px rgba(0,0,0,0.10);
}
/* High — modals, dialogs */
.raised-3 {
  box-shadow: 0 4px 8px rgba(0,0,0,0.10), 0 24px 48px rgba(0,0,0,0.14);
}`,
    },
    {
      type: "p",
      text: "Notice the pattern as height grows: the ambient layer's offset and blur grow a lot, its opacity grows a little, and the contact layer barely changes. That is the physics showing through — a higher object casts a wider, softer shadow, while its contact point stays a contact point. Shadows also pair naturally with translucency: a floating panel with a soft shadow over a blurred backdrop is the core of [How to Create the Glassmorphism Effect with CSS](/posts/glassmorphism-css-effect), and it only reads as glass because the shadow sells the height.",
    },
    { type: "h2", text: "Two recipes to copy" },
    {
      type: "code",
      lang: "css",
      code: `/* Subtle card lift */
.card {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.16);
}

/* Soft glow */
.glow {
  box-shadow: 0 0 24px rgba(59, 130, 246, 0.45);
}`,
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "One shadow doing both jobs. Cause: a single mid-blur, mid-opacity shadow asked to be contact and ambient at once. Fix: split it into two layers — tight and dark underneath the element's edge, wide and faint beyond it — as in the stacking section.",
        "Pure black shadows at high opacity. Cause: defaulting to rgba(0,0,0,0.4) or stronger. Fix: real shadows on white surfaces rarely exceed about 0.15–0.2 total. On colored backgrounds, tint the shadow toward the background's hue instead of using neutral black, which reads as dirt.",
        "Shadow on the wrong element. Cause: applying the shadow to a wrapper while the visible card is a child with its own background. Fix: the shadow follows the box of the element it is declared on — put it on the element whose edges the user actually sees.",
        "Animating the shadow for hover on long lists. Cause: box-shadow is paint-expensive, and animating it on dozens of rows repaints constantly. Fix: animate transform and opacity where you can, and reserve shadow transitions for individual interactive elements like cards and buttons.",
        "Negative spread surprises. Cause: spread shrinks the shadow before blur is applied, and large negative values can make it vanish entirely. Fix: that vanishing is sometimes the goal — a shadow visible only at the bottom uses a negative spread equal to the blur — but reach for it deliberately, not by accident.",
      ],
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "Color left out: with no color, the shadow takes your text color. Black text gives a black shadow — usually not what you wanted. Set the color explicitly.",
        "Blur of 0 looks broken: box-shadow: 4px 4px 0 black is a hard offset block, not a soft shadow. A valid style, but rarely the one people meant.",
        "Clipped by overflow: a parent with overflow: hidden cuts the shadow off at its edges. If your shadow vanishes, check the ancestors.",
        "No layout space: shadows paint outside the element without moving anything — neighbors won't make room, so large blurs can overlap surrounding content.",
        "Heavy blurs everywhere: big blur radii on dozens of elements cost paint performance. Keep decorative shadows modest.",
      ],
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "What is the difference between box-shadow and drop-shadow()? box-shadow follows the element's rectangular box — a transparent PNG inside it still casts a rectangle. The filter function drop-shadow() follows the actual alpha shape of the content, so the same PNG casts a shadow shaped like the image. Use box-shadow for cards and panels, drop-shadow() for irregular shapes and icons — and note drop-shadow() has no spread or inset.",
    },
    {
      type: "p",
      text: "Can a shadow appear on only one side? Yes, with the negative-spread technique: set the spread to the negative of the blur radius and offset toward the side you want — the shadow shrinks on the other three sides until only the offset side escapes. box-shadow: 0 10px 12px -8px rgba(0,0,0,0.2) gives a bottom-only shadow, a common trick under sticky headers.",
    },
    {
      type: "p",
      text: "Why does my shadow look different in dark mode? Because a dark shadow on a dark background is nearly invisible — depth in dark interfaces usually comes from lighter edges and background steps, not shadows. Many design systems reduce shadow opacity drastically or drop shadows entirely in dark mode and let a subtle border do the separating.",
    },
    {
      type: "p",
      text: "Does border-radius affect the shadow? Yes — the shadow follows the element's border box including its rounded corners, which is exactly why card shadows look right without extra work. Change the radius and the shadow's corners follow automatically.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Dial in the exact shadow visually with the [Box Shadow Generator](https://byte-kit.dev/tools/box-shadow-generator) — offsets, blur, spread, and color with a live preview, then copy the CSS straight into your stylesheet.",
    },
  ],
},
{
  slug: "batch-convert-png-to-jpg",
  title: "How to Convert Multiple PNGs to JPG at Once",
  excerpt:
    "Drop a folder of PNGs into a batch converter at quality 80–90 and watch gigabytes become megabytes — with the transparency and quality traps to avoid.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "Images & Media",
  content: [
    {
      type: "p",
      text: "Short answer: drop the whole folder into a batch converter, set JPG quality to 80–90, and download the results as a ZIP. A screenshot folder measured in gigabytes comes back as megabytes — for photos and screenshots, JPG runs 60–90% smaller than PNG with no visible difference.",
    },
    { type: "h2", text: "Why the files shrink so much" },
    {
      type: "p",
      text: "PNG is lossless: it stores every pixel exactly, which is perfect for sharp graphics but wasteful for photos. JPG is lossy: it throws away visual detail your eyes barely register. On screenshots and photographs the two look identical at quality 85 — but the JPG is a fraction of the size.",
    },
    {
      type: "p",
      text: "The deeper reason is how the two formats treat a photograph. A photo is mostly smooth gradients — skies, skin, shadows — where neighbouring pixels are almost the same colour. PNG still records every one of those pixels faithfully, plus exact data for noise and grain you cannot even see. JPG instead describes the image in blocks and keeps only the changes your eye actually notices, discarding fine colour variation first. That is why the savings are so uneven across image types: a photograph might shrink by 90%, while a flat two-colour logo barely shrinks at all — the logo has almost no invisible detail to throw away. Knowing this tells you in advance which folders are worth batch-converting: photos, screenshots, scans, and anything camera-made. Line art, icons, and UI graphics gain little and lose their crisp edges, so they are the ones to leave as PNG.",
    },
    { type: "h2", text: "What the quality number actually does" },
    {
      type: "p",
      text: "The quality slider is not a percentage of the original quality kept — it is a dial for how aggressively the encoder discards detail, and the scale is not linear. Between 100 and 90 the file size falls fast while the image barely changes. Between 90 and 75 you get the big size wins with differences most people cannot spot without zooming in side by side. Below 70 the encoder starts making visible decisions for you: blocky patches in skies, ringing halos around text, and smearing in faces. Two consequences follow. First, converting the same PNG at quality 85 twice in a row is harmless — the damage people blame on JPG comes from re-encoding an already-encoded JPG, where each save discards detail from an already-thinned image. Second, the right quality depends on what is in the picture, not on a universal best number — which is exactly what the sweet-spot list below is for.",
    },
    { type: "h2", text: "The quality sweet spot" },
    {
      type: "list",
      items: [
        "90 and up: screenshots with small text. Keeps letter edges crisp.",
        "80–85: photos. Visually identical to the original, much smaller files.",
        "Below 70: only when a file has to squeeze under an upload limit. Expect visible artifacts.",
        "100: pointless. Enormous files, no visible gain over 90.",
      ],
    },
    { type: "h2", text: "Worked example: a 240-screenshot folder, before and after" },
    {
      type: "p",
      text: "Here is the job this post is really about, with realistic numbers. Say your screenshots folder has grown to 240 PNGs totalling 1.8 GB — a few months of saving screens at full resolution, each one between 3 and 12 MB. The goal is a shareable, emailable set of JPGs without losing the text readability that made you take screenshots in the first place.",
    },
    {
      type: "list",
      items: [
        "Step 1 — Copy, never convert the originals. Duplicate the folder first (Screenshots-backup), because everything below is one-way: detail a JPG throws away cannot be recovered.",
        "Step 2 — Pick quality 88. Screenshots are text-heavy, so they sit above the photo range: 88 keeps letter edges clean while still cutting most of the size. This is the one decision that matters; everything else is mechanics.",
        "Step 3 — Convert the whole copy in one run. In a browser batch tool you drop the folder, set 88, and download one ZIP. On the command line, the ImageMagick one-liner at the end of this post does the same thing in place.",
        "Step 4 — Check three files before trusting the batch: the smallest text you can find, a photo-like screenshot, and anything with a transparent background. Zoom to 100% on each. If the text is clean, the other 237 are fine — a batch is consistent by nature.",
        "Result: the 240 JPGs come to roughly 190–230 MB — about an 88% reduction. The folder now fits in an email-friendly ZIP, uploads in seconds instead of minutes, and at normal viewing size nobody can tell which set is which.",
      ],
    },
    {
      type: "p",
      text: "If your numbers look very different — say the folder only shrank 20% — the usual cause is that the PNGs were mostly flat graphics rather than photos or screenshots. That is the image-type effect from the first section, not a broken converter.",
    },
    { type: "h2", text: "The transparency trade" },
    {
      type: "p",
      text: "JPG has no alpha channel, so anything transparent gets filled with a solid color — usually white. That's fine for screenshots and photos, which have no transparency anyway. But logos and icons with transparent backgrounds come back with a white box around them. If transparency matters, keep the PNG.",
    },
    {
      type: "p",
      text: "One refinement worth knowing: the fill colour is a choice, not a law. If the converted images are headed for a specific background — a dark website, a presentation slide, a document — convert against that colour instead of default white. A logo flattened onto your site's actual background colour looks intentional; the same logo in a white box on a dark page looks like a mistake. Most batch tools fill with white silently, which is why the white-box problem surprises people; if your tool offers a background or matte colour, set it to wherever the images will live. And if an image will ever be used on more than one background, it should not be a JPG at all — keep the PNG master and export a flattened copy per destination.",
    },
    { type: "h2", text: "Doing it on the command line" },
    {
      type: "p",
      text: "For hundreds of files, nested folders, or a job you repeat every month, a one-line command beats any upload box. ImageMagick is free on Windows, macOS, and Linux, and this is the whole recipe:",
    },
    {
      type: "code",
      lang: "bash",
      code: `# ImageMagick: convert every PNG in the folder at quality 85
mogrify -format jpg -quality 85 *.png
# Originals are kept — new .jpg files appear alongside them`,
    },
    {
      type: "p",
      text: "Two habits make the command safe at scale. Work on a copy of the folder until you trust your quality setting — mogrify writes the new JPGs alongside the PNGs and never touches the originals, but a wrong glob in the wrong folder is still a mess to clean up. And keep the quality in the command the same as the quality you tested with: a batch you verified at 88 and then ran at 75 is a different batch. If your images live in subfolders, convert one folder at a time rather than reaching for a recursive command you have not tested — five careful runs beat one clever one.",
    },
    { type: "h2", text: "Keep it local" },
    {
      type: "p",
      text: "Screenshots often contain personal information — chats, account numbers, open tabs. A converter that runs entirely in your browser never uploads them anywhere. You can prove it: load the page, switch to airplane mode, and convert. If it still works, your files never left your device.",
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "Converting the only copy. Cause: working directly on the original folder to save a step. Fix: duplicate first, convert the copy, delete the PNGs only after you have opened a few JPGs and checked them. Storage is cheaper than a lost original.",
        "Quality copied from a photo guide for screenshots. Cause: 80 is right for photos but softens small text. Fix: screenshots with text get 88–92; photos get 80–85; never use one number for both.",
        "Re-converting your own JPGs later. Cause: treating a converted JPG as a new master and converting it again for a different size or quality. Fix: always go back to the PNG original — every JPG generation loses more detail than the one before.",
        "A white box around every logo. Cause: transparent PNGs flattened onto the default white. Fix: set the fill to the destination background colour, or keep logos as PNG — they are small anyway and gain almost nothing from conversion.",
        "Expecting icons to shrink. Cause: flat graphics have no invisible detail for JPG to discard, so the saving is tiny and the edges go fuzzy. Fix: leave icons, logos, and line art as PNG; batch-convert the photos and screenshots where the gigabytes actually are.",
        "Losing track of which is the master. Cause: originals and converted files mixed in one folder with similar names. Fix: keep one clearly named masters folder of PNGs and export JPGs from it; the masters folder is the one you back up.",
      ],
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "White boxes on logos: converting a transparent PNG fills the alpha with white. Check the results before you ship them.",
        "Re-compressing JPGs: every JPG save throws away more detail. Always convert from the original PNG — never JPG to JPG to JPG.",
        "Tiny PNGs barely shrink: flat-color graphics and icons are already small. Batch conversion pays off on photos and screenshots, not 2 KB icons.",
        "Forgetting the originals: conversion is one-way for the discarded detail. Keep the PNGs until you're sure the JPGs are good.",
      ],
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "Can I convert JPG back to PNG to get the quality back? No. Converting a JPG to PNG gives you a bigger file with exactly the same detail the JPG kept — the discarded information is gone, and the PNG just stores the lossy result losslessly. This is why the masters rule matters: the PNG original is the only version that still has everything.",
    },
    {
      type: "p",
      text: "What quality should I use for screenshots with text? 88–92. Text is the first thing JPG damages, because sharp letter edges are exactly the high-contrast detail the encoder smooths away. At 90, screenshot text stays crisp at a fraction of the PNG size; the same screenshot at 75 will look tired when you zoom in.",
    },
    {
      type: "p",
      text: "Does converting remove photo metadata? Usually, yes — most converters drop EXIF data (camera model, location, timestamps) when they re-encode, which is a privacy plus for sharing but a loss if you relied on that data for organising your library. Another reason to keep the PNG or original masters untouched in their own folder.",
    },
    {
      type: "p",
      text: "JPG or WebP for a whole folder? WebP usually beats JPG by another 25–35% at the same visual quality, and [WebP vs JPEG](/posts/webp-vs-jpeg) walks through the trade-offs. The catch is compatibility: JPG still opens everywhere — every editor, every upload form, every old device — which is why it remains the safe default for files you send to other people. The same logic applies to newer formats generally; [How to Convert AVIF to JPG](/posts/how-to-convert-avif-to-jpg) covers going the other direction when a file will not open at all.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Drop a whole folder into the [Batch Image Converter](https://byte-kit.dev/tools/batch-image-converter) — set the quality, convert everything at once, and download the results as a ZIP, all in your browser with nothing uploaded.",
    },
  ],
},
{
  slug: "how-to-write-better-ai-prompts",
  title: "How to Write Better AI Prompts (a Reusable Template)",
  excerpt:
    "Most bad AI output comes from vague input — the Role + Goal + Context + Output formula fixes it with four lines of structure.",
  date: "2026-10-17",
  readingTime: "5 min read",
  author: "Shayan",
    category: "AI",
  content: [
    {
      type: "p",
      text: "Short answer: bad AI output is almost always vague input. Use the Role + Goal + Context + Output formula — tell the model who it is, what you want, what it needs to know, and what the answer should look like. Four short lines of structure are the difference between a generic paragraph and exactly the thing you asked for.",
    },
    { type: "h2", text: "The formula" },
    {
      type: "p",
      text: "Each part fixes one failure mode. Role sets the perspective and vocabulary — a senior copywriter writes differently than a generic assistant. Goal states the one concrete thing you want; keep it to one goal per prompt, because three requests get three half-answers. Context is the material the model cannot guess: your audience, your constraints, your examples. Output pins down the shape of the answer — length, format, tone — so you don't get an essay when you needed bullets.",
    },
    { type: "h2", text: "The template" },
    {
      type: "p",
      text: "Copy this, fill in the brackets, and you have a solid prompt for almost any task:",
    },
    {
      type: "list",
      items: [
        "Role: You are a [job title or expert type, e.g. senior technical writer].",
        "Goal: [One concrete task, e.g. rewrite this paragraph for clarity.]",
        "Context: [Audience, background, and any material — paste it here.]",
        "Output: [Format and length, e.g. 150 words, three bullets, friendly tone.]",
      ],
    },
    { type: "h2", text: "Weak vs strong: the same task" },
    {
      type: "p",
      text: "Watch what the formula does to one task — writing a product description for wireless headphones:",
    },
    {
      type: "list",
      items: [
        "Weak: \"Write a product description for our headphones.\" You get a generic paragraph that could describe any headphones ever made.",
        "Strong: \"Role: you are a copywriter for an audio brand. Goal: write a product description for wireless headphones. Context: the audience is commuters; key features are 40-hour battery and noise cancelling; tone is casual. Output: 80 words, one headline, three bullets.\" You get a description shaped to the brief.",
      ],
    },
    { type: "h2", text: "Constraints sharpen output" },
    {
      type: "p",
      text: "The Output line does most of the work. Models fill whatever space you leave open, so close it: give a word count, a format, and a tone. \"Under 200 words\", \"as a two-column table\", \"no jargon\" — each constraint removes a whole class of bad output. And when the first answer is close but not right, don't rewrite the prompt from scratch. Iterate with a follow-up instead: \"Shorter. Drop the second bullet. Make the opening more direct.\" Follow-ups build on context the model already has, which is faster and usually better than starting over.",
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "Skipping context: the model cannot know your audience, your product, or your constraints. If you didn't say it, it guessed — and guesses are generic.",
        "Three goals in one prompt: ask for a summary, a critique, and a rewrite at once and you get three shallow answers. One prompt, one goal.",
        "No output format: without a length and a shape, you get whatever length the model feels like. \"Brief\" is not a length — use a number.",
        "Rewriting instead of iterating: if the answer is 80% right, a follow-up (\"make it shorter and friendlier\") beats a brand-new prompt.",
        "Prompting in a vacuum: paste the actual material — the paragraph, the data, the example you like. The model works with what you give it.",
      ],
    },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "How long should a good prompt be? As long as the task needs and no longer. A clear role, the task, the input, constraints, and the output format usually fit in a short paragraph; extra filler dilutes the instructions that matter.",
          "Does giving examples really help? Yes. One or two examples of the output you want, called few-shot prompting, often improves format and tone more reliably than describing them in words.",
          "Why does the AI ignore part of my prompt? Long prompts bury key constraints, and conflicting instructions force the model to choose. Put the most important rules first and last, state them plainly, and remove anything that contradicts them.",
        ],
      },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Build your next prompt with the [Prompt Template Generator](https://byte-kit.dev/tools/prompt-template-generator) — fill in the Role, Goal, Context, and Output slots and copy the finished prompt, all in your browser.",
    },
  ],
},
{
  slug: "webp-vs-jpeg",
  title: "WebP vs JPEG: Which Image Format Should You Use?",
  excerpt:
    "WebP is 25–35% smaller than JPEG at the same quality and works in 97%+ of browsers — but JPEG still wins for email, print, and legacy software.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "Images & Media",
  content: [
    {
      type: "p",
      text: "Short answer: for images on the web, use WebP — it is 25–35% smaller than JPEG at the same visual quality, supports transparency and animation, and works in 97%+ of browsers. Keep JPEG for email attachments, print, and old software that only speaks JPEG.",
    },
    { type: "h2", text: "Why WebP wins on the web" },
    {
      type: "p",
      text: "WebP was built for the web; JPEG was built in 1992 for maximum compatibility. At the same visual quality, a WebP photo runs 25–35% smaller than the JPEG, which means faster page loads and less bandwidth. WebP also does two things JPEG simply cannot: transparency (an alpha channel, like PNG) and animation (as a lighter GIF replacement). Browser support is no longer the catch it once was — every current browser has supported WebP for years, covering over 97% of users.",
    },
    { type: "h2", text: "How WebP actually gets smaller" },
    {
      type: "p",
      text: "JPEG compresses a photo by chopping it into 8×8 blocks and approximating each one, largely independently of its neighbours. WebP, which Google built from video-codec technology, predicts each block from the blocks around it and only stores the difference between the prediction and reality — and in a photograph, neighbouring areas predict each other very well. Better predictions mean less data left to store, which is where most of the 25–35% saving comes from. WebP also has two distinct modes JPEG cannot match. Lossy WebP is the JPEG competitor described above. Lossless WebP is a PNG competitor: it stores every pixel exactly, usually 20–30% smaller than the equivalent PNG, and both modes can carry an alpha channel. One format quietly covers the jobs of three — JPEG for photos, PNG for graphics with transparency, and even GIF for short animations — which is why it became the web's default delivery format.",
    },
    { type: "h2", text: "When JPEG still wins" },
    {
      type: "p",
      text: "Compatibility is JPEG's superpower. Email clients, printers, and plenty of desktop software either don't render WebP or handle it badly. If the image has to open correctly anywhere — an email attachment, a print shop, a client's decade-old CMS — JPEG is the safe choice. JPEG is also the better archival format: keep your originals as JPEG or PNG, and treat WebP as the delivery format you generate from them.",
    },
    { type: "h2", text: "Side by side" },
    {
      type: "list",
      items: [
        "File size: WebP is 25–35% smaller than JPEG at the same visual quality.",
        "Transparency: WebP yes (alpha channel); JPEG no.",
        "Animation: WebP yes; JPEG no.",
        "Browser support: WebP covers 97%+ of users; JPEG effectively 100%.",
        "Email and print: JPEG — WebP support in email clients is unreliable.",
        "Legacy software: JPEG — old editors and viewers may not open WebP at all.",
      ],
    },
    { type: "h2", text: "Worked example: one photo-heavy page, measured" },
    {
      type: "p",
      text: "Percentages are easy to nod at, so here is a concrete page: a blog post with 12 photographs, exported as JPEGs at quality 82, totalling 4.8 MB of images. The same 12 photos converted to WebP at matched visual quality come to about 3.3 MB — a saving of roughly 1.5 MB, or 31%, right in the expected range. What does 1.5 MB buy? On a mid-range phone over a typical 4G connection, that is around a second off the time the page's main image finishes loading — and the largest image on the page is exactly what Google's Largest Contentful Paint measures. Multiply it out and the bandwidth side matters too: a page viewed 50,000 times a month saves about 75 GB of transfer. Nothing else on the page changed — same photos, same layout, same quality slider position. Format choice is one of the few optimisations that is pure win on the web, with the only cost being the fallback discipline in the next section.",
    },
    { type: "h2", text: "The rule of thumb" },
    {
      type: "p",
      text: "Serve WebP on your website, keep JPEG as the fallback. The <picture> element makes this automatic — browsers that understand WebP get it, and everything else silently gets the JPEG:",
    },
    {
      type: "code",
      lang: "html",
      code: `<picture>
  <source srcset="photo.webp" type="image/webp">
  <img src="photo.jpg" alt="A photo" width="1200" height="800">
</picture>`,
    },
    {
      type: "p",
      text: "Two details in that snippet do quiet work. The JPEG lives on the img tag, not in a source, so the fallback is the default rather than an afterthought — anything that ignores the picture element entirely still gets a working image. And the width and height attributes stay on the img, so the browser reserves the right space before the image loads and the page does not jump around. If you run a large site, the same negotiation can happen on the server or CDN instead — the server checks the browser's Accept header and serves WebP from the same URL — but for most sites the picture element is enough, and it has the advantage that you can see exactly what will happen by reading your own markup.",
    },
    { type: "h2", text: "Where AVIF fits" },
    {
      type: "p",
      text: "There is a newer format one step beyond WebP: AVIF typically shaves another 20% or so off WebP's file sizes, at the cost of slower encoding and slightly patchier tooling support. The sensible order for a website today is AVIF first, WebP as its fallback, JPEG as the universal fallback — the picture element stacks all three the same way. If you have files in AVIF that other software refuses to open, [How to Convert AVIF to JPG](/posts/how-to-convert-avif-to-jpg) covers going back to the safe format. And if your question is really about still images generally — which format for which job — [PNG vs JPG: Which Format to Use](/posts/png-vs-jpg-which-format-to-use) covers the two classics head to head.",
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "Replacing the originals with WebP. Cause: treating conversion as migration. Fix: WebP is generated, never archived — keep the JPEG or PNG masters and rebuild WebP from them any time, exactly like the masters rule in [How to Convert Multiple PNGs to JPG at Once](/posts/batch-convert-png-to-jpg).",
        "Converting a JPEG at quality 100 into a WebP at quality 100 and comparing sizes. Cause: comparing at matched numbers instead of matched appearance — quality scales are not shared between formats. Fix: compare at matched visual quality; that is the comparison the 25–35% figure comes from.",
        "Serving WebP with no fallback. Cause: assuming 97% support means 100%. Fix: the remaining few percent are real visitors — email clients, old browsers, embedded web views. The picture pattern above costs four lines; use it.",
        "Sending WebP where the file leaves the web. Cause: one format for everything. Fix: email, print, and downloads for other people stay JPEG; WebP is for your own pages, where you control the markup.",
        "Judging by one hero image. Cause: testing the format on a single photo and generalising. Fix: convert a representative set — photos, a graphic with transparency, something with text — because WebP's advantage varies by image type, and graphics behave differently from photos.",
      ],
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "Converting JPEG to WebP and deleting the original: WebP is a delivery format. Keep the JPEG or PNG original — you can't get quality back out of a converted file.",
        "Using WebP in email: most email clients won't display it. Attach the JPEG.",
        "Assuming smaller means worse: at the same quality setting, WebP's smaller file is the same picture. Compare at matched quality, not matched file size.",
        "Forgetting transparency needs: if your image needs an alpha channel, JPEG was never an option — that's WebP or PNG territory.",
      ],
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "Does converting JPEG to WebP lose quality? Converting any lossy file re-encodes it, so a JPEG-to-WebP conversion at matched quality loses a small additional amount — usually invisible, but real. The clean path is to generate the WebP from the highest-quality source you have (the original photo or PNG master), not from the JPEG you already compressed. That is the same masters rule as every other conversion: always work from the best surviving original.",
    },
    {
      type: "p",
      text: "Does Google rank WebP images better for SEO? Not directly — there is no WebP bonus in search rankings. The benefit is indirect and real: smaller images load faster, faster pages score better on page-experience measures like Largest Contentful Paint, and those do feed into rankings. You adopt WebP for speed; the SEO follows the speed.",
    },
    {
      type: "p",
      text: "Why can't I open WebP files on my computer? Because outside the browser, support is still uneven — some photo viewers, older editors, and Windows' built-in tools historically refused WebP or needed a codec installed. It is improving every year, but it is exactly why JPEG remains the format for files you hand to other people: it opens everywhere, every time.",
    },
    {
      type: "p",
      text: "Should I just skip WebP and use AVIF? Not yet, for most sites. AVIF is smaller again, but it encodes slowly and its fallback story still runs through WebP. Serving AVIF with a WebP fallback gets you both wins; serving AVIF alone bets your images on the newest format with the least tooling. Add AVIF on top of WebP, not instead of it.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Convert your images with the [Image & SVG Converter](https://byte-kit.dev/tools/image-svg-converter) — drop in a JPEG, get a WebP out, entirely in your browser with nothing uploaded.",
    },
  ],
},
{
  slug: "password-vs-passphrase",
  title: "Password vs Passphrase: What's Actually Stronger?",
  excerpt:
    "Length beats complexity: a passphrase of four random words is stronger in practice than P@ssw0rd! — and you can actually remember it.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "JWT & Security",
  content: [
    {
      type: "p",
      text: "Short answer: the passphrase wins. Password strength comes from entropy — roughly, length times unpredictability — and a passphrase of four or more random words has far more of it in practice than a short password full of symbols. Length beats complexity, every time.",
    },
    { type: "h2", text: "The math: length beats complexity" },
    {
      type: "p",
      text: "Every extra character multiplies the number of possible passwords. Widening the character set (adding symbols) helps a little; adding one more character multiplies the possibilities by the entire set size. Run the numbers and the gap is clear:",
    },
    {
      type: "code",
      lang: "javascript",
      code: `// Theoretical entropy: length × log2(pool size)
const entropy = (length, pool) => length * Math.log2(pool);

entropy(10, 94);   // random 10-char password: ≈ 66 bits (strong — but nobody memorizes these)
entropy(4, 7776);  // 4 random diceware words: ≈ 52 bits (strong AND memorable)

// The catch: "P@ssw0rd!" is not random. Attackers try dictionary words
// with predictable substitutions first, so its real entropy is a
// fraction of the theoretical 66 bits. Random words stay random.`,
    },
    { type: "h2", text: "How passwords actually get cracked" },
    {
      type: "p",
      text: "The entropy numbers only make sense against how guessing really happens, and there are two very different arenas. Online guessing is the slow one: an attacker typing into a login form faces rate limits, lockouts, and captchas, so they get maybe thousands of tries — only the truly common passwords (123456, password, your team's name) fall there. The dangerous arena is offline cracking. When a site's password database leaks, attackers take the hashes home and guess on their own hardware, where a single good graphics card tries billions of candidates per second against a fast hash. In that arena the attack order is always the same: leaked password lists first, then dictionary words, then dictionary words with every known mutation — capitalise the first letter, append a year, swap a for @ — and only at the end, true brute force. Your password's job is to still be standing when the cheap lists run out. That is precisely the job random words do well and decorated dictionary words do badly: the mutations are all in the cheap lists, and genuinely random combinations are only reachable by the brute force that takes centuries at 50-plus bits.",
    },
    { type: "h2", text: "Why P@ssw0rd fails" },
    {
      type: "p",
      text: "Leet-speak substitutions (a→@, e→3, o→0) feel clever, but password crackers have known every one of them for decades — they are baked into the dictionaries attackers try first. \"P@ssw0rd!\" is a dictionary word wearing a costume. A password's strength is not how strange it looks to you; it is how unpredictable it is to someone guessing systematically. Four genuinely random words have no pattern to exploit, which is exactly why they hold up.",
    },
    { type: "h2", text: "Worked example: build a passphrase properly" },
    {
      type: "p",
      text: "The method matters more than the words, so here is the whole process, the way the diceware system that popularised passphrases does it:",
    },
    {
      type: "list",
      items: [
        "Step 1 — Start from a word list, not your imagination. Diceware uses a fixed list of 7,776 words. Your brain is a terrible random generator: left to choose, you will pick common words in a meaningful order, and meaningful order is a pattern attackers model.",
        "Step 2 — Roll for each word. Physical dice or a trustworthy generator picks each word independently — say the roll produces cleft, apricot, blunder, tonic. Four words, no connection between them, nothing about you in any of them.",
        "Step 3 — Join them plainly. cleft-apricot-blunder-tonic is the passphrase. Separators are for your typing comfort, not security — hyphens, spaces, or nothing all keep the same entropy.",
        "Step 4 — Add a fifth word if this one guards something big. Each extra word multiplies the work by 7,776 again. Four words (~52 bits) shrug off the cheap lists; five (~65 bits) is the comfortable choice for a password-manager master password.",
        "Step 5 — Practise it by using it. Type it ten times while saying it, and it moves into muscle memory within a day or two — the memorability is the entire point. A nonsense story linking the words (an apricot falls into a cleft, what a blunder, pass the tonic) is a fine memory aid, as long as the story came after the random words, not before.",
      ],
    },
    {
      type: "p",
      text: "Compare the result with what most people actually do — take a pet's name, add their birth year and an exclamation mark — and the difference is not subtle. One is in the attacker's second dictionary pass. The other requires brute-forcing a space so large that the cheap passes never reach it.",
    },
    { type: "h2", text: "What to actually do" },
    {
      type: "p",
      text: "Generate a passphrase of four or more random words for the accounts you type by hand, use a password manager to generate and store a unique random password for everything else, and turn on two-factor authentication wherever it matters — email and banking first. You only need to memorize one strong master password; the manager remembers the rest.",
    },
    {
      type: "p",
      text: "In practice your whole life needs only two or three memorised passphrases: the manager's master password, your computer or phone login, and possibly your email if you ever need it before the manager is open. Everything else — every shop, forum, and service — gets a unique, machine-generated password you will never see or type. That split is what makes the system survivable: a breach at any one site hands the attacker a random string that unlocks nothing else, and your three memorised phrases are each strong enough to stand on their own. The same principle covers the other secrets a generator hands you — recovery codes and API keys deserve the manager too, not a notes file. (For the related question of random identifiers, [UUID v4 vs UUID v7](/posts/uuid-v4-vs-uuid-v7) covers how the same randomness logic applies to IDs.)",
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "Choosing your own 'random' words. Cause: the human brain picks favourites — short, common, personally meaningful words in a sensible order. Fix: dice or a generator picks; you only memorise. The moment you swap a rolled word for one you like better, the entropy math no longer applies.",
        "One great passphrase, used everywhere. Cause: it feels strong enough to share. Fix: strength does not survive reuse — a breach anywhere exposes it everywhere. Passphrases are for the two or three things you must type; everything else gets a unique generated password in the manager.",
        "Adding complexity rules to a passphrase. Cause: a site demands a capital, a digit, and a symbol. Fix: comply minimally — capitalise one word, append one digit — and move on. The words carry the strength; the decoration is just a toll you pay at the gate.",
        "Rotating passwords on a schedule. Cause: the old change-every-90-days advice. Fix: current guidance (NIST) is the opposite — leave a strong, unique password alone and change it when there is evidence of compromise. Forced rotation mostly produces predictable increments: Spring2026 becomes Summer2026.",
        "Typing your master passphrase into a 'strength checker' website. Cause: curiosity. Fix: never enter a real password — master or otherwise — into any website that is not its own login form. A strength estimate is not worth handing the secret to a stranger's server logs.",
      ],
    },
    { type: "h2", text: "The traps" },
    {
      type: "list",
      items: [
        "Complexity theater: \"P@ssw0rd!\" looks strong and is weak. Unpredictability is what matters, not the symbol count.",
        "Reusing one good password: a strong password used on ten sites is ten sites' worth of risk. One breach exposes all of them.",
        "Predictable \"random\" words: a passphrase only works if the words are actually random — song lyrics and famous quotes are in the dictionaries too.",
        "Skipping 2FA: even the strongest password can leak. Two-factor authentication means a stolen password alone is not enough.",
        "Storing passwords in plaintext notes: if you have to write them down, use a password manager — that is what it is for.",
      ],
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "Do I need symbols in a passphrase? Only when a site forces them, and they add little. A symbol appended to a word is one of the first mutations cracking tools try, so its real contribution is small; an extra random word contributes roughly thirteen bits, every time, with no exceptions. When a form demands complexity, satisfy it with the cheapest decoration — one capitalised word, one digit at the end — and let the words do the work.",
    },
    {
      type: "p",
      text: "How long does a four-word passphrase take to crack? Against the offline arena — billions of guesses per second against a fast hash — a truly random four-word diceware passphrase at ~52 bits lasts on the order of years to centuries depending on the hash the site used, and a five-word one moves firmly into forget-about-it territory. The honest caveat: those numbers assume the words were actually random. A self-chosen four-word phrase can fall in minutes, because attackers model human choices first.",
    },
    {
      type: "p",
      text: "What if a site limits passwords to 16 characters? Then the passphrase strategy does not fit, and you should not squeeze it — a truncated passphrase loses exactly the length that made it strong. Use a manager-generated random 16 characters instead, which at ~100 bits of pool is stronger than most passphrases anyway. Short limits are a machine-password job; passphrases are for the secrets a human has to carry.",
    },
    {
      type: "p",
      text: "Is a password manager itself a single point of failure? It is a single point of protection, which is a different thing. A reputable manager encrypts your vault with your master passphrase, so even its own servers never see your passwords in readable form. Protect that one point properly — a five-word passphrase plus two-factor on the manager account — and it is far safer than the realistic alternative, which is the same password recycled across forty sites.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Generate a strong passphrase or a random password with the [Password & UUID Generator](https://byte-kit.dev/tools/password-uuid-generator) — everything is created locally in your browser, nothing is sent or stored anywhere.",
    },
  ],
},
{
  slug: "how-to-encode-html-entities",
  title: "How to Encode HTML Entities (and Decode Them Back)",
  excerpt:
    "Encoding HTML means swapping & < > \" ' for &amp; &lt; &gt; &quot; &#x27; — the browser then shows them as text instead of parsing them as markup. Here is the one-liner, the decode trick, and the five traps.",
  date: "2026-10-17",
  readingTime: "7 min read",
  author: "Shayan",
    category: "JavaScript",
  content: [
    {
      type: "p",
      text: "Short answer: HTML-encoding text means replacing the five characters the browser treats as markup — & < > \" ' — with their entities: &amp; &lt; &gt; &quot; &#x27;. Once encoded, the browser displays them as text instead of parsing them. That is how you safely drop user input, code samples, or math like a < b into a page without breaking it — or opening a cross-site scripting (XSS) hole.",
    },
    { type: "h2", text: "Why these five characters are special" },
    {
      type: "p",
      text: "An HTML parser has an impossible job: the same stream of characters contains both the page's structure and its text, and the only thing separating the two is a handful of marker characters. When the parser meets a < it stops reading text and starts reading a tag. When it meets an & it expects an entity to follow. Quotes end attribute values. That design is exactly why user input is dangerous and why encoding works: a comment that contains the text <script> is not data to the parser, it is an instruction — unless you encode it. Encoding rewrites the markers into a form the parser displays but never obeys. The text on screen is identical; its power is gone. Every other character in your string can pass through untouched, which is why the entire technique comes down to five replacements.",
    },
    { type: "h2", text: "The five characters that matter" },
    {
      type: "list",
      items: [
        "& → &amp; — the ampersand itself; always encode this one first",
        "< → &lt; and > → &gt; — otherwise the browser reads them as tags",
        "\" → &quot; — needed when text lands inside an attribute value",
        "' → &#x27; (or &apos; in HTML5 — it is not valid in HTML4)",
      ],
    },
    { type: "h2", text: "Named vs numeric entities" },
    {
      type: "p",
      text: "Entities come in two spellings. Named entities like &copy;, &nbsp;, and &hearts; are readable but cover only about 250 common characters. Numeric entities spell the Unicode code point directly — &#169; in decimal, &#xA9; in hexadecimal — and are exhaustive: every character has one. Same rendered result, different trade-off: readability versus completeness.",
    },
    {
      type: "p",
      text: "In practice the split is simple. For the five structural characters, use the named forms where they exist (&amp;, &lt;, &gt;, &quot;) because anyone reading your HTML later will recognise them instantly. For everything else — symbols, emoji-adjacent characters, anything outside plain ASCII — numeric entities are the reliable route, because a named entity only works if that exact name exists in the HTML specification, and a typo'd name renders as literal text. If you are generating entities in code, generate numeric ones: one code path, no lookup table of names to get wrong.",
    },
    { type: "h2", text: "Encoding in JavaScript: the one-liner" },
    {
      type: "code",
      lang: "javascript",
      code: `const escapeHtml = (s) =>
  s.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#x27;",
  }[c]));

escapeHtml('<a href="x">Tom & Jerry</a>');
// "&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&lt;/a&gt;"`,
    },
    {
      type: "p",
      text: "The regex-plus-map version does the swap in a single pass, so replaced text is never rescanned — there is no ordering trap. If you write it as chained replaces instead (.replace(/&/g, \"&amp;\").replace(/</g, \"&lt;\")…), the & replace MUST come first, or the & inside your own &lt; gets encoded again and you end up with &amp;lt; — the classic double-encoding bug.",
    },
    { type: "h2", text: "Worked example: rendering a user comment safely" },
    {
      type: "p",
      text: "Here is the whole technique doing its real job. A visitor posts this comment on your blog:",
    },
    {
      type: "code",
      lang: "text",
      code: `Great post! <script>alert("pwned")</script> 5 > 3 & 2 < 4, right?`,
    },
    {
      type: "p",
      text: "If that string goes into the page as-is, the browser does not show a comment — it runs a script, on your page, in every other visitor's browser. That is stored XSS, the most damaging kind, because one attacker's input attacks everyone who reads it. Now run the same string through the encoder above and put the result in the page instead:",
    },
    {
      type: "code",
      lang: "text",
      code: `Great post! &lt;script&gt;alert(&quot;pwned&quot;)&lt;/script&gt; 5 &gt; 3 &amp; 2 &lt; 4, right?`,
    },
    {
      type: "p",
      text: "What your visitors see is the comment exactly as typed — script tags, maths and all — rendered as harmless text. Three things to notice. First, nothing was deleted or censored: encoding is not filtering, the user's words survive intact. Second, the maths needed encoding too — a raw < in \"2 < 4\" would have started a phantom tag and swallowed the rest of the sentence. Third, this only works because the encoding happened at the moment the text entered the HTML. The same string stored raw in your database is fine; the same string encoded twice is the double-encoding trap below. Encode at the boundary, once.",
    },
    { type: "h2", text: "The same job in other languages" },
    {
      type: "p",
      text: "Every server language ships this in its standard library, and you should use the built-in rather than a hand-rolled replace, because the built-ins also handle the ordering and the quote cases for you:",
    },
    {
      type: "code",
      lang: "python",
      code: `import html

html.escape('Tom & "Jerry" <3', quote=True)
# 'Tom &amp; &quot;Jerry&quot; &lt;3'
# quote=True is what adds the &quot; — needed for attribute values`,
    },
    {
      type: "code",
      lang: "php",
      code: `<?php
echo htmlspecialchars($comment, ENT_QUOTES, 'UTF-8');
// ENT_QUOTES encodes both " and ' — without it, ' passes through raw`,
    },
    {
      type: "p",
      text: "The pattern to spot across all three: the function is trivial, but the flags are where the bugs live. Python without quote=True leaves your attribute values open; PHP without ENT_QUOTES does the same for single quotes. Whichever language you are in, check what the default leaves unencoded before you trust it.",
    },
    { type: "h2", text: "Which encoding for which context" },
    {
      type: "p",
      text: "HTML text is only one of the places untrusted strings land, and each context has its own escaping — using the wrong one is the subtlest bug in this whole area, because the code looks protected while it is not:",
    },
    {
      type: "list",
      items: [
        "Between tags (element content): the five-character HTML encoding in this post.",
        "Inside an attribute value: HTML encoding, and the value must be quoted — encoding cannot save an unquoted attribute, because a space breaks out of it without any special character at all.",
        "Inside a URL: percent-encoding with encodeURIComponent, not entities — [encodeURI vs encodeURIComponent](/posts/encodeuri-vs-encodeuricomponent) covers exactly where each one applies.",
        "Inside a JavaScript string in a script block: neither of the above — JSON-encode the value and let the JSON parser's escaping handle it, and never place raw user text inside a script tag.",
        "Inside CSS: avoid putting untrusted text there at all; there is no generally safe CSS escaping for arbitrary strings.",
      ],
    },
    {
      type: "p",
      text: "The rule underneath the list: escaping is always relative to the parser that will read the text next. Identify the parser — HTML, URL, JavaScript, CSS — and use that parser's encoding, at the moment the text crosses into it.",
    },
    { type: "h2", text: "Decoding: the textarea trick" },
    {
      type: "code",
      lang: "javascript",
      code: `const decodeHtml = (s) => {
  const t = document.createElement("textarea");
  t.innerHTML = s;
  return t.value;
};

decodeHtml("&lt;strong&gt;hi&lt;/strong&gt;"); // "<strong>hi</strong>"`,
    },
    {
      type: "p",
      text: "A textarea parses entities but never executes scripts, which makes it the safe way to decode in the browser. (DOMParser works too — new DOMParser().parseFromString(s, \"text/html\").documentElement.textContent — but never feed decoded output straight back into innerHTML, or you have just undone all of your encoding.)",
    },
    { type: "h2", text: "Common mistakes and how to fix them" },
    {
      type: "list",
      items: [
        "Encoding when the data arrives instead of when it leaves. Cause: escaping at input time feels safer, but the database then holds encoded text that leaks into emails, PDFs, and APIs that never wanted it — and gets encoded a second time on the way into HTML. Fix: store raw, encode at the output boundary, once, per context.",
        "Chained replaces in the wrong order. Cause: replacing < before &, so the & in your own fresh &lt; gets encoded next. Fix: & first — or use the single-pass map version above and delete the ordering problem entirely.",
        "Encoding for HTML, then dropping the text into a URL or a script. Cause: assuming escaped is escaped. Fix: match the encoding to the parser that reads it next (see the context list above) — layers that nest get encoded per layer, innermost first.",
        "Hand-writing a replace for two characters only. Cause: handling < and > and forgetting quotes, so attribute values stay breakable. Fix: all five characters, every time — the one-liner above is short enough that there is no reason to trim it.",
        "Decoding user content and re-inserting it. Cause: decoding entities to display rich text, then using innerHTML for convenience. Fix: if you must show the text, use textContent, which displays it as text and re-applies the safety you just removed.",
      ],
    },
    { type: "h2", text: "The five traps" },
    {
      type: "list",
      items: [
        "Double-encoding: encoding twice turns & into &amp;amp;, which displays as the literal text \"&amp;\" instead of \"&\". Encode once, at the boundary where text enters HTML.",
        "&nbsp; is not a space: it is U+00A0, a non-breaking space. It will not match a regular space in ===, and in HTML it refuses to collapse like normal whitespace — that is its whole job.",
        "encodeURIComponent is for URLs, not HTML: it turns < into %3C, which the browser shows literally. Different context, different escaping.",
        "innerHTML with raw user input is an XSS hole: a string like <img src=x onerror=...> survives unless you encode & < > \" '. Either encode first, or skip the problem with textContent, which encodes for you automatically.",
        "Forgetting attribute quotes: a \" inside an attribute value breaks out of it — that is exactly why &quot; exists. Encode \" and ' whenever text lands inside an attribute.",
      ],
    },
    { type: "h2", text: "Frequently asked questions" },
    {
      type: "p",
      text: "Should I encode on input or on output? On output, always. The stored data should be the user's real text; encoding is a property of one specific destination (an HTML page), and the same text may later go to an email, a PDF, or an app that needs it raw. Teams that encode on input end up with databases full of &amp; and a second encoding bug waiting at every new output format.",
    },
    {
      type: "p",
      text: "Do I still need entities now that everything is UTF-8? For ordinary characters like © or é, mostly no — a page served as UTF-8 can carry them directly, and modern sites do. The five structural characters are different: they need encoding in every charset, forever, because their meaning to the parser has nothing to do with encoding declarations. UTF-8 retired the numeric-entity workaround for foreign text; it did nothing for & < >.",
    },
    {
      type: "p",
      text: "Is &apos; safe to use for the apostrophe? In HTML5, yes — it is a defined named entity. In HTML4 and XML-less contexts it historically was not, which is why &#x27; remains the safer habit: the numeric form works everywhere, in every version, with no spec-checking. Pick &#x27; and never think about it again.",
    },
    {
      type: "p",
      text: "Can encoding alone stop XSS? For text placed in element content and quoted attributes, yes — correct encoding is a complete defence there, and it is the defence every framework applies by default. It is not sufficient inside script blocks, event-handler attributes, or URLs with dangerous schemes like javascript: — those contexts need their own handling, which is why the context list above matters more than any single function.",
    },
    { type: "h2", text: "Try it" },
    {
      type: "p",
      text: "Encode or decode a whole block at once with [HTML Entity Encode Online](https://byte-kit.dev/tools/html-entity-encoder) — named and numeric entities in both directions, everything in your browser, nothing uploaded.",
    },
  ],
},
  {
    slug: "how-to-open-heic-files-on-windows",
    title: "How to Open HEIC Files on Windows",
    excerpt:
      "Windows cannot open iPhone HEIC photos out of the box. Convert them to JPG — the fastest option — or install Microsoft's HEIF codec; here is what each route costs you.",
    date: "2026-10-19",
    readingTime: "5 min read",
    author: "Shayan",
    category: "Images & Media",
    content: [
      {
        type: "p",
        text: "Short answer: convert the HEIC file to JPG. Windows 10 and 11 do not ship with HEIC support, so the Photos app just refuses the file. Converting takes seconds, works on any machine with a browser, and a JPG opens everywhere forever. The alternative is installing Microsoft's HEIF codec from the Microsoft Store — it teaches the Photos app to open HEIC directly, but it is a paid extension and it only fixes your own machine, not the files you send to other people.",
      },
      { type: "h2", text: "Why Windows cannot open HEIC" },
      {
        type: "p",
        text: "HEIC (High Efficiency Image Container) is the default photo format on iPhones since iOS 11. It stores roughly twice the quality per megabyte of JPEG by using the HEVC video codec's compression. Apple ships the decoder on every iPhone and Mac; Microsoft does not license it for Windows. The result: double-click an .heic file on Windows and Photos shows an error or asks you to install something. The file is not broken — your OS just lacks the decoder.",
      },
      { type: "h2", text: "Option 1: convert to JPG (recommended)" },
      {
        type: "p",
        text: "Converting sidesteps the codec problem entirely. The JPG you get opens in every app on every platform, emails cleanly, and uploads to every website. Do the conversion in the browser rather than installing a desktop tool: the file never leaves your device, nothing is installed, and it works the same on a work laptop where you cannot install anything anyway.",
      },
      {
        type: "p",
        text: "One thing to know: converting HEIC to JPG is a one-way format change. You keep the visible quality — the converter decodes the full image and re-encodes it — but you lose HEIC's smaller file size and any live-photo motion data. For sharing, archiving, and editing, that is a trade worth making.",
      },
      { type: "h2", text: "Option 2: install the HEIF codec" },
      {
        type: "p",
        text: "If you would rather open HEIC files directly, install HEIF Image Extensions from the Microsoft Store. Once installed, the Photos app opens .heic files like any other image, thumbnails appear in File Explorer, and you can edit them. Two catches: it is a paid extension (around $1, listed as HEIF Image Extensions — it has flipped between free and paid over the years, so check the current price), and if you also receive .heic video or live photos you need the separate HEVC Video Extensions too. This fixes your PC but does nothing for the people you send the files to.",
      },
      { type: "h2", text: "Option 3: sync through the cloud" },
      {
        type: "p",
        text: "If you use iCloud for Windows, your iPhone photos sync to the PC and iCloud handles the conversion silently — you see JPGs. Google Photos and OneDrive do the same: upload from the iPhone, download on Windows, and you get a format Windows understands. This is convenient but slow if you just need one file opened right now, and it routes your photos through a cloud account.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Do I lose quality converting HEIC to JPG? No visible loss. The conversion decodes the full-resolution image and re-encodes it at high quality. You lose file-size efficiency, not pixels.",
          "Can I convert a whole folder at once? A batch converter handles folders: drop in every .heic and get JPGs back. The single-file tool above works when you have one or two; look for batch mode for dozens.",
          "Why does my iPhone save HEIC in the first place? Because it halves your storage use. You can switch the camera to JPG in Settings → Camera → Formats → Most Compatible — but you will use roughly twice the space.",
          "What about HEIC files from a DSLR or Android? Same story: any .heic needs the codec or a conversion, regardless of which device created it.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Drop the file into the [HEIC Converter](https://byte-kit.dev/tools/heic-converter) — it decodes the HEIC in your browser and hands you back a JPG or PNG, nothing uploaded. Already converting regularly? [How to Convert HEIC Photos to JPG](/posts/how-to-convert-heic-to-jpg) covers the conversion side in more depth, including batch jobs.",
      },
    ],
  },
  {
    slug: "how-to-decode-base64",
    title: "How to Decode Base64 (Text, Images, Files, and the Common Errors)",
    excerpt:
      "Decoding Base64 is one line with atob() — until the text is not ASCII, the padding is missing, or the string is base64url. Here is the robust version for each case.",
    date: "2026-10-19",
    readingTime: "6 min read",
    author: "Shayan",
    category: "JSON & Data",
    content: [
      {
        type: "p",
        text: "Short answer: in the browser, atob() decodes Base64 to a string — atob(\"SGVsbG8=\") gives you \"Hello\". In Node.js, use Buffer.from(b64, \"base64\").toString(\"utf8\"). The one-liner breaks in three common situations: non-ASCII text comes back as mojibake, missing = padding throws, and base64url strings (the kind inside JWTs and URLs) use different characters. Handle those three and decoding works everywhere.",
      },
      { type: "h2", text: "The one-liner" },
      {
        type: "code",
        lang: "javascript",
        code: `// Browser\natob("SGVsbG8sIHdvcmxkIQ=="); // "Hello, world!"\n\n// Node.js\nBuffer.from("SGVsbG8sIHdvcmxkIQ==", "base64").toString("utf8"); // "Hello, world!"\n\n// Python\nimport base64\nbase64.b64decode("SGVsbG8sIHdvcmxkIQ==").decode("utf-8")  # "Hello, world!"`,
      },
      { type: "h2", text: "The Unicode trap" },
      {
        type: "p",
        text: "atob() returns a string where each character is one byte — Latin-1, not UTF-8. Decode Base64 that holds non-ASCII text and you get mojibake: the checkmark ✓ encodes to \"4pyT\", and atob(\"4pyT\") returns the three garbage characters \"âœ“\" instead of \"✓\". The fix is to treat the result as raw bytes and decode them as UTF-8:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `function b64decodeUnicode(b64) {\n  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));\n  return new TextDecoder().decode(bytes);\n}\n\nb64decodeUnicode("4pyT"); // "✓" — correct`,
      },
      {
        type: "p",
        text: "This is the same trap in reverse when encoding: btoa() throws InvalidCharacterError on any character above U+00FF. Node's Buffer and Python's base64 handle Unicode correctly out of the box — only the browser one-liner needs the TextDecoder wrapper.",
      },
      { type: "h2", text: "Padding and base64url" },
      {
        type: "p",
        text: "Standard Base64 output is always a multiple of 4 characters, padded with = at the end. Two variants break the naive decoder. First, many producers strip the padding (JWTs do this) — atob() then throws because the length is not a multiple of 4. Re-add it: b64 += \"=\".repeat((4 - (b64.length % 4)) % 4). Second, base64url swaps + and / for - and _ so the string survives inside URLs and filenames. Convert back before decoding:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `function b64urlDecode(b64url) {\n  let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");\n  b64 += "=".repeat((4 - (b64.length % 4)) % 4); // restore padding\n  return new TextDecoder().decode(\n    Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))\n  );\n}`,
      },
      { type: "h2", text: "Decoding images and files" },
      {
        type: "p",
        text: "Base64 images usually arrive as data URIs — data:image/png;base64,iVBORw0KGgo... The part after the comma is the payload; the part before it names the MIME type. Strip the prefix, decode to bytes, and wrap them in a Blob to get a real file back:",
      },
      {
        type: "code",
        lang: "javascript",
        code: `function dataUriToBlob(dataUri) {\n  const [header, b64] = dataUri.split(",");\n  const mime = header.match(/data:(.*?);/)[1];\n  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));\n  return new Blob([bytes], { type: mime });\n}\n\n// Show it: img.src = URL.createObjectURL(dataUriToBlob(uri));\n// Save it: a.href = URL.createObjectURL(blob); a.download = "image.png";`,
      },
      { type: "h2", text: "The errors you will actually see" },
      {
        type: "list",
        items: [
          "InvalidCharacterError (browser): the string contains a character outside the Base64 alphabet — often whitespace, line breaks, or a stray quote copied from JSON. Strip everything that is not A–Z a–z 0–9 + / = (or - _ for base64url) before decoding.",
          "Incorrect padding (Python): the = padding is missing or the length is not a multiple of 4. Add padding with b64 += \"=\" * (-len(b64) % 4).",
          "Mojibake instead of an error: you decoded UTF-8 bytes as Latin-1. Use the TextDecoder version above.",
          "Decoded output that is still unreadable: the payload may be gzipped or it may be double-encoded. Try decoding twice — if the second pass produces clean text, the producer encoded an already-encoded string.",
        ],
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Is Base64 encryption? No. It is an encoding — anyone can decode it. Never treat Base64 as a way to hide secrets; it only makes binary data survive text channels.",
          "How do I decode a huge Base64 string? atob() handles megabytes fine in practice, but for very large payloads decode in chunks or stream it — building one giant intermediate string is what runs out of memory, not the decoding itself.",
          "Why does my Base64 have no = at the end? The producer used unpadded base64url (common in JWTs and URL tokens). Re-add the padding as shown above.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Paste any Base64 string into the [URL & Base64 Encoder](https://byte-kit.dev/tools/url-base64) — it decodes text in your browser and flags the padding and character errors above before they bite. Going the other direction? [How to Encode Text to Base64](/posts/how-to-encode-text-to-base64) covers encoding, including the same Unicode trap from the other side.",
      },
    ],
  },
  {
    slug: "how-jwt-works-header-payload-signature",
    title: "How JWT Works: Header, Payload, Signature",
    excerpt:
      "A JWT is three Base64 strings separated by dots: a header, a payload of claims, and a signature. The signature proves who issued it — the encoding proves nothing.",
    date: "2026-10-19",
    readingTime: "6 min read",
    author: "Shayan",
    category: "JWT & Security",
    content: [
      {
        type: "p",
        text: "Short answer: a JWT (JSON Web Token) is three base64url-encoded parts joined by dots — header.payload.signature. The header names the signing algorithm, the payload carries claims (who you are, when the token expires), and the signature is a cryptographic checksum over the first two parts made with the issuer's secret or private key. Anyone can read the payload — it is only encoded, not encrypted. Only someone with the key can produce a valid signature, and that asymmetry is the entire security model.",
      },
      { type: "h2", text: "The three parts" },
      {
        type: "p",
        text: "A token looks like this: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c. Split on the dots and base64url-decode the first two parts and you get plain JSON. The third part is opaque bytes — the signature.",
      },
      { type: "h2", text: "Part 1: the header" },
      {
        type: "code",
        lang: "json",
        code: `{\n  "alg": "HS256",\n  "typ": "JWT"\n}`,
      },
      {
        type: "p",
        text: "The header is small on purpose: it says which algorithm signed the token (alg — HS256, RS256, ES256 are the common ones) and that this is a JWT (typ). Some tokens also carry kid, a key ID telling the verifier which of several keys to check against — useful when keys rotate. The header is not trusted on its own: a verifier must check that alg is one it expects, because accepting an attacker-chosen algorithm is exactly how the old alg:none attacks worked (more on that below).",
      },
      { type: "h2", text: "Part 2: the payload and its claims" },
      {
        type: "code",
        lang: "json",
        code: `{\n  "sub": "1234567890",\n  "name": "John Doe",\n  "iat": 1516239022,\n  "exp": 1516242622,\n  "iss": "https://auth.example.com",\n  "aud": "my-api"\n}`,
      },
      {
        type: "p",
        text: "The payload is a set of claims — name/value assertions about the subject. The JWT standard (RFC 7519) defines seven registered claims: iss (issuer), sub (subject — usually the user ID), aud (audience — who the token is for), exp (expiry, seconds since epoch), nbf (not-before), iat (issued-at), and jti (a unique token ID, handy for revocation lists). Everything else is a public or private claim — name, email, roles, permissions — namespaced by convention to avoid collisions. Keep payloads small: the whole token rides in an HTTP header on every request.",
      },
      { type: "h2", text: "Part 3: the signature" },
      {
        type: "p",
        text: "The signature is computed over the exact text of the first two parts: signature = SIGN(base64url(header) + \".\" + base64url(payload), key). With HS256 the key is a shared secret and both sides use HMAC-SHA256; with RS256 the issuer signs with its RSA private key and anyone verifies with the public key. Verification is just recomputation: the verifier re-signs the header and payload it received and compares the result with the signature on the token. Any change to even one character — a flipped claim, a swapped algorithm — produces a different signature and the token is rejected.",
      },
      { type: "h2", text: "Signed is not encrypted" },
      {
        type: "p",
        text: "This is the misunderstanding that causes real incidents. Base64url is an encoding, not encryption: the payload is readable by anyone who holds the token — paste it into any decoder and the claims are right there. The signature guarantees integrity and authenticity, not confidentiality. Never put passwords, SSNs, or anything sensitive in a payload. If the claims must be secret, that is a different token type (JWE, JSON Web Encryption) — a standard JWT is a signed postcard, not a sealed envelope.",
      },
      { type: "h2", text: "The alg:none trap" },
      {
        type: "p",
        text: "The classic JWT attack exploits verifiers that trust the header's alg field. An attacker takes a valid token, changes alg to \"none\", strips the signature, and edits the payload — say, promoting themselves to admin. A verifier that honors the header's algorithm choice accepts the unsigned token as genuine. The fix is on the verifier side and it is absolute: hardcode the expected algorithm, reject anything else, and reject unsigned tokens outright. Modern libraries do this by default; hand-rolled verification often does not.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Can I decode a JWT without the secret? Yes — decoding needs no key, because the payload is only encoded. But decoding is not verifying: reading the claims tells you what the token says, only signature verification tells you whether to believe it.",
          "How long should a token live? Access tokens: minutes to an hour. Long-lived tokens are a liability if leaked — pair a short access token with a refresh token instead of stretching exp.",
          "HS256 or RS256? HS256 with a shared secret is fine when one service both issues and verifies. RS256 fits microservices: the auth server holds the private key, every service verifies with the public key, and no service can mint tokens.",
          "Where do I store it? Not in localStorage if XSS is a threat model — any script on the page can read it. HttpOnly cookies are the safer default for browser apps.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Paste a token into the [JWT Decoder](https://byte-kit.dev/tools/jwt-decoder) to see the header, payload, and claims decoded in your browser — nothing uploaded, which matters when the token belongs to a real user. Then read [How to Check If a JWT Is Expired (the exp Claim)](/posts/how-to-check-if-jwt-is-expired) for the expiry check and the seconds-vs-milliseconds trap.",
      },
    ],
  },
  {
    slug: "how-to-validate-json-online",
    title: "How to Validate JSON Online",
    excerpt:
      "Validating JSON means checking it against the strict JSON grammar — no trailing commas, no comments, double quotes only. Here are the 7 errors that break everything and how to read the error message.",
    date: "2026-10-19",
    readingTime: "5 min read",
    author: "Shayan",
    category: "JSON & Data",
    content: [
      {
        type: "p",
        text: "Short answer: paste the text into a JSON validator — or run JSON.parse() on it. Valid JSON is stricter than the JavaScript object literals you write every day: keys and strings need double quotes, trailing commas are forbidden, comments are not allowed, and the whole document must be a single value. Nearly every validation failure is one of seven mistakes, and modern parsers point at the exact position.",
      },
      { type: "h2", text: "What valid JSON actually allows" },
      {
        type: "p",
        text: "The grammar is tiny: objects with double-quoted keys, arrays, strings in double quotes, numbers, true, false, and null. That is the whole language. Everything developers habitually write in config files and then wonder why the parser rejects — single-quoted strings, trailing commas, comments, unquoted keys, NaN, Infinity, undefined — is not JSON. If your data comes from a human-edited file, assume one of those is present.",
      },
      { type: "h2", text: "The 7 errors that break everything" },
      {
        type: "list",
        items: [
          "Trailing commas: {\"a\": 1,} — legal in JavaScript, fatal in JSON. The most common error in hand-written config.",
          "Single quotes: {'a': 1} — JSON strings take double quotes only. A quick find-and-replace fixes it only if no string contains an apostrophe; safer to re-quote properly.",
          "Unquoted keys: {a: 1} — every key must be a double-quoted string.",
          "Comments: // and /* */ are not part of JSON. (JSONC — JSON with Comments — is a VS Code / TypeScript-config dialect, not JSON; parsers will reject it.)",
          "Multiple top-level values: {\"a\":1} {\"b\":2} — one document, one value. Newline-separated records are JSON Lines, a different format.",
          "Control characters in strings: raw newlines or tabs inside a \"string\" must be escaped as \\n and \\t.",
          "NaN, Infinity, undefined: not JSON values. Use null, or encode them as strings if you must round-trip them.",
        ],
      },
      { type: "h2", text: "Reading the error message" },
      {
        type: "code",
        lang: "javascript",
        code: `JSON.parse('{"a": 1,}');\n// SyntaxError: Unexpected token '}', "{"a": 1,}" is not valid JSON\n\nJSON.parse('{"a": 1');\n// SyntaxError: Unterminated string in JSON at position 8`,
      },
      {
        type: "p",
        text: "Modern JavaScript engines quote the offending input and give you a position — count characters from the start (position 0) to land on the exact spot. The reported position is where the parser gave up, which is usually one token after the real mistake: a missing closing quote at position 8 gets reported a few characters later. When the position points at the very end of the input, suspect a missing closing brace or bracket.",
      },
      {
        type: "code",
        lang: "javascript",
        code: `function validateJson(text) {\n  try {\n    JSON.parse(text);\n    return { valid: true };\n  } catch (e) {\n    return { valid: false, error: e.message };\n  }\n}\n\nvalidateJson('{"a": 1,}');\n// { valid: false, error: 'Unexpected token ...' }`,
      },
      { type: "h2", text: "Valid syntax is not enough: validate the shape" },
      {
        type: "p",
        text: "Parsing tells you the JSON is well-formed; it says nothing about whether it has the fields your code needs. For that, validate against a schema: JSON Schema (with a validator like Ajv in JavaScript) lets you declare required fields, types, and formats, and get structured errors — \"age must be a number\" instead of a crash three functions later. Syntax validation catches typos; schema validation catches wrong data.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Can I validate a huge file? Yes, but do not paste multi-megabyte files into a browser tab casually — parsing blocks the page while it runs. For large files, validate from the command line: python -m json.tool file.json or jq empty file.json both parse and report errors without loading a UI.",
          "Is there a way to allow comments? Use JSONC only where the consumer supports it (VS Code settings, tsconfig). If the consumer is JSON.parse, strip comments first — or better, keep the source as JSONC and generate strict JSON from it.",
          "Why does my API return HTML instead of JSON? That is the classic fetch bug: the server returned an error page (or you hit the wrong URL) and your code tried to parse HTML as JSON. Covered in detail in the linked post below.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Paste the document into the [JSON Formatter & Validator](https://byte-kit.dev/tools/json-formatter) — it validates as you type, highlights the exact error position, and pretty-prints the fixed result, all in your browser. If the error mentions HTML where JSON should be, [Fix \"Unexpected token < is not valid JSON\"](/posts/fix-unexpected-token-not-valid-json) walks through that specific bug. Checking the response status first helps too — [HTTP Status Codes Explained](/posts/http-status-codes-explained) is the quick reference.",
      },
    ],
  },
  {
    slug: "png-vs-jpg-which-format-to-use",
    title: "PNG vs JPG: Which Image Format Should You Use?",
    excerpt:
      "Photos go JPG, graphics go PNG. One format is lossy and tiny, the other is lossless with transparency — pick by what is in the picture, not by habit.",
    date: "2026-10-19",
    readingTime: "5 min read",
    author: "Shayan",
    category: "Images & Media",
    content: [
      {
        type: "p",
        text: "Short answer: use JPG for photographs and PNG for graphics. JPG uses lossy compression tuned for the smooth gradients of photos — it shrinks a photo to a tenth of its size with no visible change. PNG is lossless and supports transparency, which makes it right for logos, screenshots, text, and UI elements — anything with sharp edges, where JPG's compression artifacts show up as ugly halos. Pick by what is in the picture.",
      },
      { type: "h2", text: "Lossy vs lossless, concretely" },
      {
        type: "p",
        text: "JPG compression (based on the discrete cosine transform) throws away high-frequency detail your eye barely registers in a photo — subtle texture, fine grain. At quality 80–85 a 5 MB photo becomes 400–600 KB and looks identical. PNG compression (DEFLATE, the same family as zip) throws away nothing: every pixel round-trips exactly. The price is size — a photographic PNG can be five to ten times larger than the same image as a JPG. Lossless is wasted on photos; lossy is destructive on graphics.",
      },
      { type: "h2", text: "Transparency decides for you" },
      {
        type: "p",
        text: "JPG has no alpha channel — every pixel is fully opaque, so transparent regions become white or black on conversion. If the image needs any transparency (a logo on a colored background, an icon, a watermark), PNG is the only choice of the two. This single constraint settles most real decisions: screenshots of UI with rounded corners, diagrams overlaid on pages, any asset that must composite — PNG.",
      },
      { type: "h2", text: "The decision list" },
      {
        type: "list",
        items: [
          "Photograph for a blog or portfolio → JPG at quality 80–85. Below 75, banding and blockiness creep into skies and skin; above 90, the file doubles for no visible gain.",
          "Screenshot with text or UI → PNG. JPG blurs text edges and adds ringing around every sharp line — the exact artifacts screenshots are full of.",
          "Logo, icon, or illustration → PNG (or SVG if it is vector — infinitely sharper and smaller).",
          "Image needing transparency → PNG, no contest.",
          "Photo where every byte matters → JPG progressive. Progressive JPGs render top-to-bottom in passes, so the page shows a blurry preview fast and sharpens — better perceived loading than baseline JPG.",
          "Simple graphic with few colors → PNG-8 (256 colors) instead of PNG-24 — often a third of the size with zero visible difference on flat illustrations.",
        ],
      },
      { type: "h2", text: "The 80–85 quality rule" },
      {
        type: "p",
        text: "JPG quality is a dial, not a preset. The useful range is narrow: 80–85 is the sweet spot for the web, where artifacts stay invisible and files stay small. Exporting at 100 does not mean lossless — JPG is always lossy — it just means enormous. And never re-save a JPG as a JPG repeatedly at low quality: each generation piles new artifacts on the old ones. Keep one high-quality master, export delivery copies from it.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "What about WebP and AVIF? Both beat JPG and PNG on size — WebP by 25–35%, AVIF by up to 50% — and both handle transparency. Use them for production sites with a JPG/PNG fallback; for files you email or hand to other people, JPG/PNG remain the universal choice.",
          "Why is my PNG screenshot 4 MB? PNG is lossless, so noisy content (photo backgrounds, gradients, anti-aliased text over texture) compresses badly. Either accept it, or convert photographic screenshots to JPG at quality 85.",
          "Does format affect SEO? Indirectly: page speed is a ranking factor, and images are usually the heaviest resource. Right format plus right quality is the cheapest performance win on most pages.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Converting a folder of PNG screenshots to JPGs? The [Batch Image Converter](https://byte-kit.dev/tools/batch-image-converter) does the whole folder in your browser at your chosen quality — nothing uploaded. For the step-by-step, see [How to Convert Multiple PNGs to JPG at Once](/posts/batch-convert-png-to-jpg); for the modern formats, [WebP vs JPEG](/posts/webp-vs-jpeg) covers when to skip both.",
      },
    ],
  },
  {
    slug: "how-to-fix-cors-no-access-control-allow-origin",
    title: "How to Fix 'CORS policy: No Access-Control-Allow-Origin header'",
    excerpt:
      "CORS is the browser blocking your fetch, not the server rejecting it. If you control the API, add the right header; if you don't, proxy through your own backend — never disable browser security.",
    date: "2026-10-24",
    readingTime: "6 min read",
    author: "Shayan",
    category: "JavaScript",
    content: [
      {
        type: "p",
        text: "Short answer: CORS (Cross-Origin Resource Sharing) is enforced by the browser, not by the server. When your JavaScript at https://app.example.com fetches https://api.other.com and the API's response lacks an Access-Control-Allow-Origin header, the browser refuses to hand the response to your code — even though the request itself succeeded. The fix depends on one question: do you control the API? If yes, send the header. If no, stop calling the API directly from the browser and route the request through your own backend.",
      },
      { type: "h2", text: "What CORS actually blocks" },
      {
        type: "p",
        text: "The same-origin policy says a page may only read responses from its own origin (same scheme, host, and port). CORS is the escape hatch: a server opts in to cross-origin reads by sending Access-Control-Allow-Origin. Without it, the browser still sends the request — your server logs will show it arriving — but the response is quarantined and your fetch rejects with a TypeError. That is why curl and Postman work fine while the browser fails: curl does not enforce CORS at all. A working curl request proves the API is alive; it proves nothing about browser access.",
      },
      { type: "h2", text: "Simple requests vs preflight" },
      {
        type: "p",
        text: "Not every request gets the same treatment. A simple request — GET, HEAD, or POST with only safelisted headers and a safelisted content type (text/plain, application/x-www-form-urlencoded, or multipart/form-data) — goes straight through, and the browser checks the header on the response. Anything else triggers a preflight: the browser first sends an OPTIONS request asking permission, and only sends the real request if the preflight response allows the method and headers. This is the trap most people fall into: you add Access-Control-Allow-Origin to your GET handler, but the preflight OPTIONS handler does not send it, so requests with a JSON body or an Authorization header still fail. Both responses need the headers, and the OPTIONS response must also include Access-Control-Allow-Methods and Access-Control-Allow-Headers.",
      },
      { type: "h2", text: "If you control the API" },
      {
        type: "list",
        items: [
          "Send Access-Control-Allow-Origin with the exact calling origin (https://app.example.com), not a wildcard, whenever the request uses credentials. Browsers reject a wildcard origin combined with credentials outright.",
          "Handle OPTIONS explicitly and return 204 with Access-Control-Allow-Origin, Access-Control-Allow-Methods (GET, POST, PUT, DELETE, whatever you actually support), and Access-Control-Allow-Headers (Content-Type, Authorization, and any custom header the client sends).",
          "If the client sends credentials (cookies, Authorization), add Access-Control-Allow-Credentials: true and set fetch's credentials option to 'include' — and remember the origin must then be specific, never *.",
          "Add Vary: Origin to responses when the allowed origin varies per request, so shared caches do not serve one origin's header to another.",
        ],
      },
      { type: "h2", text: "If you don't control the API" },
      {
        type: "p",
        text: "You cannot fix this from the frontend — no header, fetch option, or mode setting overrides the browser's enforcement, and mode: 'no-cors' only gives you an opaque response you cannot read, which is useless for JSON APIs. The correct fix is a same-origin proxy: your frontend calls your own backend (same origin, so no CORS), and your backend calls the third-party API (server-to-server, where CORS does not apply). In development, the framework dev-server proxy does the same job — Vite's server.proxy, Next.js rewrites, or webpack's devServer.proxy all forward /api/* to the real API without the browser ever seeing a cross-origin request.",
      },
      { type: "h2", text: "What not to do" },
      {
        type: "list",
        items: [
          "Do not install a browser extension that disables CORS and call the bug fixed — it only fixes your machine, and it disables a security boundary for every site you visit.",
          "Do not route production traffic through a public CORS proxy: your users' requests, and any tokens in them, flow through a server you do not control.",
          "Do not set Access-Control-Allow-Origin: * on an API that accepts credentials or serves private data — the wildcard is only safe for genuinely public, unauthenticated resources.",
        ],
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Can I fix CORS from the frontend alone? No. CORS headers must come from the server that serves the API. Frontend code cannot grant itself permission, and browser extensions that disable CORS only hide the problem on your machine.",
          "Is Access-Control-Allow-Origin star safe? It is fine for public, read-only data with no credentials. It cannot be combined with credentialed requests, and it should never be used on APIs that return private user data.",
          "Why does my request work in Postman but fail in the browser? Postman and curl are not browsers, so the same-origin policy does not apply to them. CORS is enforced by the browser to protect users, which is why only browser calls hit it.",
        ],
      },
      { type: "h2", text: "Why does curl work when the browser fails?" },
      {
        type: "p",
        text: "Because curl does not enforce CORS at all — it sends the request and shows you whatever comes back, with no origin check. The browser is the only party enforcing the policy, which is why a working curl request proves the API is reachable but says nothing about whether a web page is allowed to read its responses. And when the response does come back, the status line tells you what happened — [HTTP Status Codes Explained](/posts/http-status-codes-explained) covers what 200, 301, 404, and 500 actually mean.",
      },
    ],
  },
  {
    slug: "fix-err-ssl-protocol-error-localhost",
    title: "Fix 'ERR_SSL_PROTOCOL_ERROR' in Localhost",
    excerpt:
      "Your browser tried HTTPS and the TLS handshake failed. On localhost that almost always means the server is speaking plain HTTP, an HSTS entry is forcing HTTPS, or a local certificate is untrusted.",
    date: "2026-10-24",
    readingTime: "5 min read",
    author: "Shayan",
    category: "JavaScript",
    content: [
      {
        type: "p",
        text: "Short answer: ERR_SSL_PROTOCOL_ERROR means the browser started a TLS handshake and the other side did not complete it. On localhost, the usual story is a mismatch: the URL says https:// but the dev server on that port is speaking plain HTTP, or a stale HSTS entry is forcing HTTPS onto a server that never had it. Work through the causes in order — most localhost cases are fixed in under a minute once you know which one you have.",
      },
      { type: "h2", text: "Cause 1: the server is HTTP, the URL is HTTPS" },
      {
        type: "p",
        text: "This is the most common cause. Your dev server (Vite, Next.js, Express) defaults to plain HTTP, but you typed https://localhost:3000, or a bookmark or redirect sent you there. A plain-HTTP server cannot answer a TLS handshake, so Chrome reports ERR_SSL_PROTOCOL_ERROR. Fix: load http://localhost:3000 explicitly and check whether it works. If it does, the problem was never the server — it was the scheme.",
      },
      { type: "h2", text: "Cause 2: a cached HSTS entry forces HTTPS" },
      {
        type: "p",
        text: "If you ever visited that localhost origin over HTTPS with a valid certificate, the browser may have cached an HSTS policy for it, and now every http:// request is silently upgraded to https:// before it leaves — straight into the same handshake failure. Fix: open chrome://net-internals/#hsts, scroll to 'Delete domain security policies', enter localhost (and the port-specific host if you use one, like myapp.localhost), and delete it. Then reload over http://. Firefox has the same concept under SiteSecurityServiceState in its profile data, but the Chrome path covers the majority of cases.",
      },
      { type: "h2", text: "Cause 3: the local certificate is bad" },
      {
        type: "p",
        text: "If your dev server really does serve HTTPS (for example to test secure cookies or service workers), the certificate must be one the browser trusts, with a Subject Alternative Name matching the host. A self-signed certificate generated without a SAN for localhost, an expired certificate, or a certificate from an untrusted local CA all fail the handshake or the trust check. Fix: generate a trusted local certificate with mkcert — run mkcert -install once to trust its local CA, then mkcert localhost to create a certificate your browser accepts. Check the certificate's expiry if it worked before and stopped: local certificates commonly expire after a year or two.",
      },
      { type: "h2", text: "Cause 4: something in the middle" },
      {
        type: "list",
        items: [
          "A proxy, VPN, or antivirus web filter intercepting localhost traffic can break the handshake. Try with the proxy/VPN off and the filter paused to isolate it.",
          "The wrong process on the port: another service listening on the same port answers the handshake with garbage. Check what is actually listening (lsof -i :3000 or netstat) and kill the squatter.",
          "System clock far off: certificates have validity windows, and a clock set months wrong makes every certificate look expired or not-yet-valid. Fix the clock and retry.",
        ],
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Why does localhost work over HTTP but fail over HTTPS? Your dev server is almost certainly speaking plain HTTP. Pointing an https URL at it makes the browser attempt a TLS handshake the server cannot answer, which produces this error.",
          "How do I clear a cached HSTS entry for localhost? In Chrome, open chrome://net-internals/#hsts, query the domain, then delete it. This matters when a previous HTTPS setup taught the browser to force HTTPS on that host.",
          "Do I need HTTPS for local development? Only when testing features that require a secure context beyond localhost, such as some payment, camera, or service worker flows on a LAN address. Plain localhost already counts as secure for most APIs.",
        ],
      },
      { type: "h2", text: "What not to do" },
      {
        type: "p",
        text: "Do not train yourself to click through certificate warnings to reach a dev server and then carry that habit to real sites — a warning on a production domain means the connection may genuinely be intercepted. On localhost, fix the scheme, the HSTS entry, or the certificate instead; the warning is telling you something true. Once the page loads, if the server answers with an error instead, [HTTP Status Codes Explained](/posts/http-status-codes-explained) helps you read what it is telling you.",
      },
    ],
  },
  {
    slug: "fix-property-does-not-exist-on-type-typescript",
    title: "How to Fix 'Property does not exist on type' in TypeScript",
    excerpt:
      "TypeScript only knows the type you declared, not the shape at runtime. The fix is almost never 'any' — it's a better type, a narrowing check, or a corrected assumption about the data.",
    date: "2026-10-24",
    readingTime: "6 min read",
    author: "Shayan",
    category: "JavaScript",
    content: [
      {
        type: "p",
        text: "Short answer: TypeScript is structural — it checks your code against the declared type, not against whatever the value happens to contain at runtime. 'Property X does not exist on type Y' means the compiler cannot prove X is there. The right fix depends on which of four situations you are in: a typo or missing field, a value whose type is too narrow or too vague, a union type where only some members have the property, or stale third-party types. Reaching for any silences the error and hides the bug; fix the type instead.",
      },
      { type: "h2", text: "Situation 1: the property genuinely isn't there" },
      {
        type: "p",
        text: "Check the spelling first — userNmae vs userName is the most common cause of this error, and the compiler is right. Next, check the shape: if you build the object yourself, the property may genuinely be missing from the literal, or the API response may not include it in every case. If a field is sometimes absent, declare it optional (field?: string) and handle undefined at the use site with optional chaining or a default, instead of pretending it is always present.",
      },
      { type: "h2", text: "Situation 2: the type is too vague" },
      {
        type: "p",
        text: "JSON.parse returns any in older setups and unknown in stricter ones, and an API helper typed as returning object or Record<string, unknown> gives you no properties at all. The fix is to declare what you actually expect: define an interface for the response shape and annotate the result (const data = (await res.json()) as UserResponse is a claim — validate the shape at runtime first if the data comes from outside your control). For data you construct, prefer satisfies over as: it checks the value against the type without widening or lying about it.",
      },
      { type: "h2", text: "Situation 3: unions — the property exists on some members only" },
      {
        type: "p",
        text: "If the value is Cat | Dog and only Dog has breed, the compiler correctly refuses pet.breed — a Cat has no breed. Narrow first: check a discriminant field (pet.kind === 'dog'), use the in operator ('breed' in pet), or write a type guard function (function isDog(p: Pet): p is Dog). After narrowing, the property is available and the check is real, not asserted. The same pattern applies to API responses that vary by status: narrow on the status field before touching the payload.",
      },
      { type: "h2", text: "Situation 4: stale or missing library types" },
      {
        type: "p",
        text: "When the property exists at runtime but the installed types predate it, update the package and its @types package — the types may simply be old. If the library ships no types for a newer API, extend them locally with declaration merging (declare module 'lib' { interface Thing { newProp: string } }) rather than casting to any. And when a DOM or platform API is newer than your lib setting in tsconfig, raising lib (for example adding 'DOM.Iterable') is the correct fix, not a cast.",
      },
      { type: "h2", text: "The one fix to avoid" },
      {
        type: "p",
        text: "(value as any).property compiles and then fails at runtime in exactly the way the error was warning you about — with no stack clue, because you told the compiler to stop checking. If you must assert, assert to the narrowest correct type, and add a runtime check alongside it. A type error is the compiler doing its job; the goal is a type that matches reality, not silence.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Why does TypeScript say a property does not exist when it clearly does at runtime? Because TypeScript checks the declared type, not the runtime value. If the type does not include the property, access is an error even when the object actually has it.",
          "Should I just cast to any to make the error go away? Avoid it. Casting to any disables checking for the whole value and hides real bugs. Fix the type, narrow the union, or use a type guard so the compiler knows the shape.",
          "How do I add a property to a library type? Use declaration merging: declare the interface again in a .d.ts file with the extra property, and TypeScript combines the two declarations.",
        ],
      },
      { type: "h2", text: "Try it" },
      {
        type: "p",
        text: "Paste a sample API response into the [JSON to TypeScript](https://byte-kit.dev/tools/json-to-typescript) tool — it generates interfaces from the real shape, including optional fields for keys that are missing from some items, so the next version of your type matches the data instead of fighting it.",
      },
    ],
  },
  {
    slug: "http-status-codes-explained",
    title: "HTTP Status Codes Explained",
    excerpt:
      "The first digit tells you who is at fault: 2xx means success, 3xx means go elsewhere, 4xx means the client messed up, 5xx means the server did. The rest is detail.",
    date: "2026-10-24",
    readingTime: "7 min read",
    author: "Shayan",
    category: "JavaScript",
    content: [
      {
        type: "p",
        text: "Short answer: read the first digit. 1xx is informational, 2xx means the request succeeded, 3xx means redirect somewhere else, 4xx means the client sent something wrong, and 5xx means the server failed. That one digit answers the only question that matters first — whose fault is this, yours or the server's? — and the last two digits name the specific outcome.",
      },
      { type: "h2", text: "2xx: success" },
      {
        type: "list",
        items: [
          "200 OK — the standard success response. GET returned the resource, POST/PUT did the thing.",
          "201 Created — a new resource was created, usually with a Location header pointing at it. The correct response to a successful POST that creates something.",
          "204 No Content — success with deliberately no body. Common for DELETE and for updates where the client already has the state.",
        ],
      },
      { type: "h2", text: "3xx: redirection" },
      {
        type: "list",
        items: [
          "301 Moved Permanently — the resource lives at a new URL for good. Search engines transfer ranking to the new URL, so use 301 for permanent moves and 308 when the method and body must be preserved.",
          "302 Found (and 307 Temporary Redirect) — a temporary move. 302 historically lets clients change POST to GET on the redirect; 307 preserves the method. Use 307 when the distinction matters.",
          "304 Not Modified — not an error and not a redirect to follow: the client's cached copy is still fresh (from a conditional request with If-Modified-Since or If-None-Match), so the server sends no body. A 304 in your network tab usually means caching is working.",
        ],
      },
      { type: "h2", text: "4xx: client error" },
      {
        type: "list",
        items: [
          "400 Bad Request — malformed syntax or invalid data: broken JSON, a missing required field, a value that fails validation. Your request, your fix.",
          "401 Unauthorized — despite the name, this means unauthenticated: credentials are missing or invalid. Log in or fix the token.",
          "403 Forbidden — authenticated but not allowed. A valid login that lacks permission gets 403, not 401 — mixing them up sends users to a login page they cannot pass.",
          "404 Not Found — no resource at this URL. Also the code servers return when they do not want to reveal whether a resource exists at all.",
          "409 Conflict — the request conflicts with current state: a duplicate unique value, an edit based on a stale version.",
          "422 Unprocessable Entity — the syntax is valid but the semantics are not: the JSON parses, but the email field is not an email. Validation errors belong here, not 400, in most modern APIs.",
          "429 Too Many Requests — rate limited. Back off, respect any Retry-After header, and retry later.",
        ],
      },
      { type: "h2", text: "5xx: server error" },
      {
        type: "list",
        items: [
          "500 Internal Server Error — the server crashed handling your request. The bug is on their side; retrying the identical request rarely helps.",
          "502 Bad Gateway — a proxy or gateway got an invalid response from the upstream server. Common when the backend is down or restarting behind a load balancer.",
          "503 Service Unavailable — the server is temporarily unable to handle the request (overloaded or in maintenance). Unlike 500, retrying later is reasonable.",
          "504 Gateway Timeout — the proxy waited for the upstream and gave up. Slow backends and tight proxy timeouts produce this one.",
        ],
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "What is the difference between 401 and 403? 401 means not authenticated: the server does not know who you are, so logging in may fix it. 403 means authenticated but not allowed: the server knows who you are and still refuses.",
          "Should a deleted resource return 404 or 410? 404 is the general not-found response. 410 Gone specifically says the resource existed and was permanently removed, which tells search engines to drop it faster.",
          "Is a 500 error my fault or the server fault? A 5xx code means the server failed while handling a request it accepted. Retrying later may work, but if it persists the fix belongs to whoever runs the server, not the client.",
        ],
      },
      { type: "h2", text: "How to read one in practice" },
      {
        type: "p",
        text: "Start with the class, then the code, then the body. A 4xx means change the request; a 5xx means wait or report it; a 3xx means follow the Location header. When debugging a fetch that 'doesn't work', open the network tab before the console: fetch only rejects on network failure, so an HTTP error still resolves — your code must check response.ok (true for 200–299, false otherwise) and handle the status explicitly, or a 404 will sail through as a successful promise carrying an error page.",
      },
    ],
  },
  {
    slug: "fix-cannot-read-properties-of-undefined-map",
    title: "Fix \"Cannot read properties of undefined (reading 'map')\" in React",
    excerpt: "Fix the React TypeError cannot read properties of undefined reading map: async data, API shape, missing props, guards, and a debugging checklist.",
    date: "2026-12-11",
    readingTime: "7 min read",
    author: "Shayan",
    category: "JavaScript",
    content: [
      { type: "p", text: "Short answer: you called .map() on undefined, usually because data has not loaded yet, the API returned a different shape, or a prop was never passed. Initialize list state as an empty array, then guard with (users ?? []).map(...) while you find the real cause, because a guard alone can hide a broken API call." },
      { type: "h2", text: "What this error actually means" },
      { type: "p", text: "In JavaScript, .map() only exists on arrays. If the value before .map is undefined, the engine cannot read the map property from it and throws this TypeError. React is not the root cause; it is rendering your component while the value is still undefined, which is why the crash often appears on first load." },
      { type: "p", text: "Read the stack trace first. It points to the exact line and component calling .map, which tells you which variable to inspect. Log that variable, or check it in React DevTools, and ask: is it an array, undefined, null, or something else?" },
      { type: "h2", text: "Cause 1: Async data has not arrived yet" },
      { type: "p", text: "This is the most common cause. A fetch takes time, but React renders immediately. If state starts as undefined, the first render maps over undefined and crashes before the request finishes. That happens with useState() and no argument, or useState(null), since null has no map method either." },
      { type: "code", lang: "javascript", code: "const [users, setUsers] = useState(); // undefined on first render\n\nuseEffect(() => {\n  fetch(\"/api/users\")\n    .then((res) => res.json())\n    .then((data) => setUsers(data));\n}, []);\n\nreturn (\n  <ul>\n    {users.map((user) => (   // crashes before fetch resolves\n      <li key={user.id}>{user.name}</li>\n    ))}\n  </ul>\n);" },
      { type: "p", text: "Start with the type you will render later. For a list, that means useState([]): an empty array maps to nothing, so the first render is safe and the list fills in when data arrives. Use a separate loading flag for a spinner instead of undefined." },
      { type: "h2", text: "Cause 2: The API returns an object, not an array" },
      { type: "p", text: "Many APIs wrap results in an object, such as { items: [...] }, { data: [...] }, or { results: [...], total: 42 }. If you read a property that does not exist, such as response.users when the key is items, you get undefined. Pagination and error responses make this easy to miss." },
      { type: "code", lang: "javascript", code: "const res = await fetch(\"/api/users\");\nconst data = await res.json();\n// data is { items: [...], total: 42 }, not an array\n\nsetUsers(data.users);        // undefined - wrong key\nsetUsers(data.items ?? []);  // correct key, safe fallback" },
      { type: "p", text: "Confirm the real response shape instead of guessing from documentation. If the response is not valid JSON, you may hit a parsing error first, covered in [Fix Unexpected Token Is Not Valid JSON](/posts/fix-unexpected-token-not-valid-json). To check whether a payload is well formed, [validate the JSON online](/posts/how-to-validate-json-online) before debugging the component." },
      { type: "h2", text: "Cause 3: A prop was not passed, or was renamed" },
      { type: "p", text: "The same crash happens when a parent forgets a prop, passes it under a different name, or passes it on only one code path. A child expecting users gets undefined if the parent writes userList, and destructuring gives no warning. Renaming a prop in only one file is a frequent trigger." },
      { type: "code", lang: "javascript", code: "function UserList({ users }) {\n  return users.map((user) => <li key={user.id}>{user.name}</li>);\n}\n\n// Parent passes the wrong name, so users is undefined\n<UserList userList={users} />" },
      { type: "p", text: "Give list props a default, such as function UserList({ users = [] }), so a missing prop renders an empty list instead of crashing. Still fix the parent; a default is a safety net, not permission to keep the wrong prop name." },
      { type: "h2", text: "Fix 1: Initialize state as an empty array" },
      { type: "p", text: "Initialize any state you map over as [], and update it only with arrays. That removes the async cause completely. To know whether data has loaded, track status separately, such as loading, success, or error, instead of overloading undefined or null." },
      { type: "code", lang: "javascript", code: "const [users, setUsers] = useState([]);\nconst [status, setStatus] = useState(\"loading\");\n\nuseEffect(() => {\n  fetch(\"/api/users\")\n    .then((res) => res.json())\n    .then((data) => {\n      setUsers(Array.isArray(data) ? data : data.items ?? []);\n      setStatus(\"success\");\n    })\n    .catch(() => setStatus(\"error\"));\n}, []);" },
      { type: "h2", text: "Fix 2: Optional chaining and a fallback value" },
      { type: "p", text: "Optional chaining with ?. returns undefined when the value is missing, and React renders that as nothing. A fallback with ?? [] is often clearer because the result is always an array, so users.length stays safe too. Use guards for data you do not fully control, but treat a guard that always triggers as a bug to investigate." },
      { type: "code", lang: "javascript", code: "{users?.map((user) => (\n  <li key={user.id}>{user.name}</li>\n))}\n\n{(users ?? []).map((user) => (\n  <li key={user.id}>{user.name}</li>\n))}" },
      { type: "h2", text: "Fix 3: Guard with Array.isArray" },
      { type: "p", text: "For data from an API, cache, or local storage, check it before storing or rendering it. Array.isArray is the reliable test, because typeof returns object for arrays, null, and plain objects alike. Guarding where data enters your app lets every component downstream trust the value is a real array." },
      { type: "code", lang: "javascript", code: "function toArray(value) {\n  return Array.isArray(value) ? value : [];\n}\n\nsetUsers(toArray(data.items));\nconst safeUsers = Array.isArray(users) ? users : [];" },
      { type: "h2", text: "Fix 4: Render loading and error states on purpose" },
      { type: "p", text: "An empty array cannot tell the user whether the list is loading, genuinely empty, or failed. Handle those states explicitly before the map. A stuck loading screen or visible error tells you the fetch is the problem, instead of a blank list that could mean three different things." },
      { type: "code", lang: "javascript", code: "if (status === \"loading\") return <p>Loading users...</p>;\nif (status === \"error\") return <p>Could not load users. Try again.</p>;\nif (users.length === 0) return <p>No users found.</p>;\n\nreturn (\n  <ul>\n    {users.map((user) => (\n      <li key={user.id}>{user.name}</li>\n    ))}\n  </ul>\n);" },
      { type: "h2", text: "Fix 5: Check the real API shape in the Network tab" },
      { type: "p", text: "Open DevTools, go to the Network tab, reload, and click the request your component makes. Read the actual response body: the top level type and exact key names. Most shape bugs are visible there, such as a wrapper object, a renamed field, or an error object returned with a 200 status. Match your code to reality, and keep an Array.isArray guard so a future shape change degrades to an empty list, not a crash." },
      { type: "h2", text: "Fix 6: Let TypeScript catch it before runtime" },
      { type: "p", text: "Type your state and props so undefined cannot sneak in. A User array type makes setUsers(data.users) an error when that property does not exist on the response type, and a required prop makes a missing or renamed prop a compile error. TypeScript cannot verify what a server sends, so still validate API data at runtime." },
      { type: "code", lang: "javascript", code: "type User = { id: number; name: string };\ntype UsersResponse = { items: User[]; total: number };\n\nconst [users, setUsers] = useState<User[]>([]);\n\nfunction UserList({ users }: { users: User[] }) {\n  return users.map((user) => <li key={user.id}>{user.name}</li>);\n}" },
      { type: "h2", text: "Debugging checklist" },
      { type: "p", text: "Work through these steps in order and stop when you find the mismatch. In most cases the value is undefined for one clear reason, and fixing that reason is faster and safer than adding guards in every component that renders the list." },
      {
        type: "list",
        items: [
          "Read the stack trace and note the exact component and line calling .map.",
          "Log the value right before the map and check whether it is undefined, null, an object, or an array.",
          "Check the initial state: list state should start as [], not undefined or null.",
          "Open the Network tab and compare the real API response shape and key names with your code.",
          "Check the parent component: is the prop passed, and is the name spelled the same in both files?",
          "Add a guard such as (users ?? []) or Array.isArray so the page stops crashing while you fix the cause.",
          "Test the empty, loading, and error cases, not only the success case with data present.",
        ],
      },
      { type: "h2", text: "Edge cases that look similar" },
      { type: "p", text: "Null and undefined fail the same way, since neither has a map method, but they usually mean different things: undefined is not set yet or a missing property, null is set deliberately to mean no value. For lists, prefer an empty array plus a status flag, and be consistent." },
      { type: "p", text: "Calling .map on a string fails differently, with map is not a function, because strings do not have that method. This happens when an API returns a comma separated string or a single name instead of a list. Convert it deliberately, such as by splitting, or fix the API contract." },
      { type: "p", text: "Key warnings are separate. A warning that each child needs a unique key means your map ran, but items lack stable keys. Use a real id from your data, not the array index when the list can reorder. Fixing keys will not fix an undefined crash, and vice versa." },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Why does .map fail on undefined in React? Because map is an array method and undefined has no properties. It usually means data has not loaded, the API shape differs, or a prop is missing.",
          "What is the quickest fix for cannot read properties of undefined reading map? Initialize state with useState([]) instead of useState(), and guard with (users ?? []).map(...) while you find why it was undefined.",
          "Should I use optional chaining or a default empty array? Prefer a default empty array for state and props you control, so the value stays an array everywhere. Use optional chaining for nested data you do not control.",
          "How do I know if my API returns an array or an object? Open the Network tab in DevTools, select the request, and read the response body. Look for a wrapper such as items, data, or results.",
          "Does TypeScript prevent this error completely? It prevents missing props and wrong property names in your code, but cannot guarantee a server response. Still check API data with Array.isArray at runtime.",
        ],
      },
      { type: "h2", text: "Try it" },
      { type: "p", text: "Next time, resist adding ?. everywhere and moving on. Find which cause applies, fix that, and keep one guard as a safety net. To inspect a response shape quickly, paste the body into the [JSON Formatter](https://byte-kit.dev/tools/json-formatter) and check whether the top level is an array or an object, and which key holds your list." },
    ],
  },
  {
    slug: "fix-eaddrinuse-port-3000",
    title: "Fix EADDRINUSE: address already in use on port 3000",
    excerpt: "EADDRINUSE means something is already listening on port 3000. Find the process on macOS, Linux, or Windows, stop it safely, or switch ports in seconds.",
    date: "2026-12-11",
    readingTime: "7 min read",
    author: "Shayan",
    category: "JavaScript",
    content: [
      { type: "p", text: "Short answer: EADDRINUSE means another process is already listening on port 3000, so your new server cannot claim it. Find that process, check what it is, and stop it — or start your app on a different port. The commands for macOS, Linux, and Windows are below, and the fix usually takes under a minute." },
      { type: "h2", text: "What the error actually means" },
      { type: "p", text: "When a Node.js app or a Next.js dev server starts, it asks the operating system for permission to listen on a network port. Port 3000 is the default for much JavaScript tooling, which is why this error shows up there so often. Only one process can listen on the same port and address at once, so if something got there first, the operating system refuses the second request and Node reports EADDRINUSE: address already in use, usually followed by :::3000 or 127.0.0.1:3000." },
      { type: "p", text: "This is not a bug in your code or dependencies. Your app may be completely fine — it simply lost a race for a shared resource on your own machine. Reinstalling node modules or clearing caches will not help. The fix is always one of two things: free the port by stopping whatever holds it, or move your app to a free port." },
      { type: "h2", text: "Why port 3000 is already taken" },
      { type: "p", text: "Almost every case comes from one of these situations. Recognising which one you are in matters, because sometimes the process holding the port is one you still want." },
      {
        type: "list",
        items: [
          "A zombie dev server: you closed the terminal or your editor crashed, but the server kept running in the background with no window attached.",
          "A second terminal: the app is already running in another tab, split pane, or editor window, and you started it again by habit.",
          "A crashed or hung process: the server stopped responding but never exited, so it still holds the port while serving nothing.",
          "Another app entirely: a different project, a Docker container, or some other local service picked port 3000 first.",
          "An overlapping restart: a file watcher restarted your server before the old instance released the port.",
        ],
      },
      { type: "p", text: "Before killing anything, open http://localhost:3000 in your browser. If your app loads, the server you wanted is probably already running. If a different project loads, you found the squatter. If nothing loads but the error persists, you likely have a hung or zombie process, and stopping it is the right move." },
      { type: "h2", text: "macOS and Linux: find the process and stop it" },
      { type: "p", text: "On macOS and Linux the standard tool is lsof, which lists open files — network ports count for this purpose. The first command shows the command name, the process ID (PID), and the owner. That PID is what you need next." },
      { type: "code", lang: "bash", code: "# See what is listening on port 3000\nlsof -i :3000\n\n# Print only the PID, nothing else\nlsof -ti:3000" },
      { type: "p", text: "Once you confirm it is your old dev server, stop it with kill and the PID. Plain kill sends a polite termination signal so the process can shut down cleanly and release the port. Only if it ignores that signal — common with a truly hung server — escalate to kill -9, which forces the operating system to end it immediately with no cleanup. The one-liner combines both steps; use it only when you are sure what you are killing." },
      { type: "code", lang: "bash", code: "# Ask the process to stop (replace 12345 with your PID)\nkill 12345\n\n# Force it, only if the polite version did nothing\nkill -9 12345\n\n# One-liner: kill whatever is on port 3000\nkill $(lsof -ti:3000)" },
      { type: "p", text: "If lsof is missing, as on minimal Linux setups, ss and fuser are good alternatives. ss ships with most modern distributions, though you may need sudo to see other users' processes. fuser is more direct and can list or kill the process using a port in one command." },
      { type: "code", lang: "bash", code: "# Alternative 1: ss (add sudo if the process column is empty)\nss -ltnp | grep :3000\n\n# Alternative 2: fuser shows the PID using the port\nfuser 3000/tcp\n\n# fuser can also kill it directly — check first, then run\nfuser -k 3000/tcp" },
      { type: "h2", text: "Windows: find the process and stop it" },
      { type: "p", text: "Windows has no lsof, but netstat does the same job. Run this in Command Prompt or PowerShell and find the LISTENING line ending in :3000 — the last column is the PID. Ignore TIME_WAIT or ESTABLISHED lines; those are connections to a server, not the server itself, and their PIDs may belong to your browser." },
      { type: "code", lang: "bash", code: ":: Find the PID listening on port 3000\nnetstat -ano | findstr :3000\n\n:: Example output line:\n::   TCP    0.0.0.0:3000    0.0.0.0:0    LISTENING    12345" },
      { type: "p", text: "Check what the process is before ending it: tasklist filtered by PID shows the program name, usually node.exe for a dev server. If that matches, end it with taskkill. The /F flag forces termination, the normal way to stop a stuck console process on Windows." },
      { type: "code", lang: "bash", code: ":: See what the process is (replace 12345 with your PID)\ntasklist /FI \"PID eq 12345\"\n\n:: Stop it\ntaskkill /PID 12345 /F" },
      { type: "p", text: "In PowerShell, Get-NetTCPConnection gives the same information more cleanly and combines with Stop-Process for a one-line fix. As everywhere here, read the process name first and stop it only once you recognise it as your own server." },
      { type: "code", lang: "bash", code: "# PowerShell: find the owning process for port 3000\nGet-NetTCPConnection -LocalPort 3000 -State Listen\n\n# PowerShell one-liner: stop whatever owns port 3000\nGet-NetTCPConnection -LocalPort 3000 -State Listen |\n  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }" },
      { type: "h2", text: "Kill safely: check first, then stop" },
      { type: "p", text: "The only real risk here is stopping the wrong process. A PID is just a number, and numbers get reused: if you noted one, got distracted, and the original process exited, that number may now belong to something unrelated. Re-check what a PID is right before you kill it — ps -p on macOS and Linux, tasklist on Windows." },
      {
        type: "list",
        items: [
          "Check the name first. node or your framework means it is safe to stop; anything unrecognised deserves a second look.",
          "Never kill system processes to free a dev port. If a system service holds 3000, move your app instead.",
          "Prefer plain kill before kill -9 or a forced taskkill, so the process can clean up.",
          "Re-verify the PID immediately before killing, because operating systems recycle PID numbers.",
          "If stopping it needs admin rights or it belongs to another user, it is probably not your dev server.",
        ],
      },
      { type: "p", text: "One more trap: some dev servers spawn worker processes, and stopping the parent can leave a child still holding the port. If the error returns immediately, run the lookup again — a new PID is likely the leftover child. Stop that too." },
      { type: "h2", text: "Or just use a different port" },
      { type: "p", text: "Sometimes the fastest fix is not fighting for port 3000 at all. If the holder is something you want to keep, start your app elsewhere. Most Node servers respect the PORT environment variable, and frameworks accept a port flag. Remember to update anything pointing at your app — a frontend proxy, an OAuth redirect URL, or a webhook tunnel." },
      { type: "code", lang: "bash", code: "# Most Node apps respect the PORT variable\nPORT=3001 npm run dev\n\n# Next.js\nnpx next dev -p 3001\n\n# Vite\nnpx vite --port 3001\n\n# Windows Command Prompt\nset PORT=3001 && npm run dev" },
      { type: "p", text: "Changing ports is also right when two tools both default to 3000 and collide daily. Pin one to a different port permanently in its config or start script and the problem disappears instead of being fixed by hand every morning." },
      { type: "h2", text: "A note on Docker port conflicts" },
      { type: "p", text: "Docker adds a twist: a container can hold port 3000 on your host even though no local Node process is running, and the lookup may show Docker itself as the owner. Do not kill that. List your containers, find the one publishing port 3000, and stop it properly — or change the host side of its mapping from 3000:3000 to 3001:3000. The reverse also happens: your containerised app fails to start because something on the host already owns the mapped port." },
      { type: "code", lang: "bash", code: "# Which container is publishing port 3000?\ndocker ps\n\n# Stop it cleanly (replace the name or ID)\ndocker stop my-container" },
      { type: "h2", text: "Stop it happening again" },
      { type: "p", text: "This error is a small tax on a messy workflow, and a few habits make it rare." },
      {
        type: "list",
        items: [
          "Stop servers with Ctrl+C in their own terminal instead of closing the window, so the process actually exits.",
          "Keep one terminal per project and check it before starting a second copy.",
          "Give each project its own default port if you regularly run several at once.",
          "Remember that closing your editor does not always stop servers in its integrated terminal.",
          "After a crash, confirm the old process exited before restarting, especially with auto-restarting process managers.",
        ],
      },
      { type: "p", text: "For other localhost headaches, see [fixing ERR_SSL_PROTOCOL_ERROR on localhost](/posts/fix-err-ssl-protocol-error-localhost), and once your server answers again, [HTTP status codes explained](/posts/http-status-codes-explained) helps decode its responses." },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "What does EADDRINUSE mean? The address and port your server wants are already in use by another process, so the operating system refused to let it listen there.",
          "How do I find what is using port 3000 on Mac or Linux? Run lsof -i :3000 for the process name and PID, or lsof -ti:3000 for the PID alone.",
          "How do I find it on Windows? Run netstat -ano | findstr :3000, take the PID from the LISTENING line, verify it with tasklist, then stop it with taskkill.",
          "Should I use kill or kill -9? Try plain kill first so the process shuts down cleanly; use kill -9 only when it ignores the polite signal.",
          "Can I avoid killing anything? Yes — start on another port, for example PORT=3001 npm run dev, and update anything pointing at the old port.",
        ],
      },
      { type: "h2", text: "Try it" },
      { type: "p", text: "Next time this error appears, do not restart everything. Run the lookup for your operating system, read the process name, and decide: stop it if it is a leftover, move your app if you need it. Then keep [fixing ERR_SSL_PROTOCOL_ERROR on localhost](/posts/fix-err-ssl-protocol-error-localhost) and [HTTP status codes explained](/posts/http-status-codes-explained) bookmarked for the next local-dev puzzle. Two minutes of checking beats twenty minutes of guessing." },
    ],
  },
  {
    slug: "fix-git-push-rejected-non-fast-forward",
    title: "Fix git push rejected: non-fast-forward (the safe way)",
    excerpt: "Fix the git push rejected non-fast-forward error safely: pull with rebase, resolve conflicts, and know when force-with-lease is actually justified.",
    date: "2026-12-11",
    readingTime: "7 min read",
    author: "Shayan",
    category: "Git",
    content: [
      { type: "p", text: "Short answer: the remote branch has commits that your local branch does not have, so Git refuses to overwrite them. Run git pull --rebase to replay your commits on top of the remote ones, resolve any conflicts, then push again. Never force push a shared branch to get past this; that deletes other people's work from the branch history." },
      { type: "p", text: "Your commit is not lost and nothing is corrupted. Git is stopping you from publishing in a way that would silently erase commits already on the server. Once you see that, the fix takes about a minute." },
      { type: "h2", text: "What the error actually means" },
      { type: "p", text: "The message usually looks like this, with your branch name in place of main:" },
      { type: "code", lang: "bash", code: "! [rejected]        main -> main (non-fast-forward)\nerror: failed to push some refs to 'github.com:you/project.git'\nhint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. Integrate the remote changes before pushing again." },
      { type: "p", text: "A fast-forward is the simplest update: the remote branch points at a commit already in your history, so Git just slides the branch pointer forward to your newest commit. Nothing is lost. Non-fast-forward means the branches have diverged: each side has commits the other has never seen. Accepting your push as-is would drop the remote commits out of the branch history, so Git rejects it and asks you to integrate those changes first." },
      { type: "p", text: "In short, you must combine both sets of changes into one history, then publish the combined result. That combining step is the whole fix." },
      { type: "h2", text: "Why it happens" },
      { type: "p", text: "The root cause is always a remote branch that moved ahead of you. The usual ways to get there:" },
      {
        type: "list",
        items: [
          "A teammate pushed to the same branch while you were working.",
          "You edited a file on GitHub, or merged a pull request there, and never pulled that change down.",
          "You amended or rebased commits you had already pushed, so your history no longer matches the remote.",
          "You are pushing from a second computer or an old checkout that is behind the branch.",
        ],
      },
      { type: "p", text: "If someone else pushed, you integrate their work. If you rewrote your own already-pushed commits, a careful force push is the answer instead. Both cases are covered below, starting with the normal one." },
      { type: "h2", text: "Look before you pull: fetch and inspect" },
      { type: "p", text: "First, see exactly what the remote has that you do not. Fetching downloads remote commits without touching your files or branch, so it is always safe:" },
      { type: "code", lang: "bash", code: "git fetch origin\ngit log HEAD..origin/main --oneline" },
      { type: "p", text: "That log lists commits on origin/main that are missing from your branch. A teammate's commit messages there tell you what you are about to integrate. Check the overall divergence too:" },
      { type: "code", lang: "bash", code: "git status" },
      { type: "p", text: "Git reports how many commits each side has that the other lacks. One ahead and two behind is routine. Dozens behind means you have not pulled in a while and should expect a bigger integration, possibly with conflicts." },
      { type: "h2", text: "The safe fix: pull with rebase, step by step" },
      { type: "p", text: "Rebasing is usually the cleanest way to integrate. Git sets your local commits aside, fast-forwards your branch to the latest remote commit, then replays your commits one by one on top. The result is a straight, readable history with no extra merge commit:" },
      { type: "code", lang: "bash", code: "git pull --rebase origin main" },
      { type: "p", text: "If your branch already tracks the remote branch, the usual setup, plain git pull --rebase is enough. Your commit hashes change during the replay because each commit gets a new parent, and that is normal." },
      { type: "p", text: "Now push again. Your branch contains every remote commit plus your work on top, so the update is a fast-forward and Git accepts it:" },
      { type: "code", lang: "bash", code: "git push origin main" },
      { type: "p", text: "That is the entire fix in the common case. If Git stops during the rebase with a conflict, do not start over or force anything; resolve it as shown below and continue." },
      { type: "h2", text: "The merge alternative: plain git pull" },
      { type: "p", text: "Plain git pull does the same job differently: it creates a merge commit joining your branch and the remote branch, preserving both histories exactly as they were:" },
      { type: "code", lang: "bash", code: "git pull origin main\ngit push origin main" },
      { type: "p", text: "Neither approach is more correct, but they produce different histories, and your team probably has a preference:" },
      {
        type: "list",
        items: [
          "Rebase keeps history linear and easy to read, at the cost of rewriting your local commit hashes.",
          "Merge preserves exactly what happened, including when branches diverged, at the cost of extra merge commits.",
          "Rebase is risky for commits others have based work on, because rewriting shared history forces them to recover.",
          "Merge is the safer default on long-lived shared branches where many people push directly.",
        ],
      },
      { type: "p", text: "A practical rule: rebase your own unpushed commits onto the latest remote, and merge when integrating shared branches. Unsure what your team does? Check git log --graph --oneline and match the style you see." },
      { type: "h2", text: "If the rebase hits a conflict" },
      { type: "p", text: "A conflict means both sides changed the same lines and Git cannot decide which version wins. During a rebase, Git pauses at the commit it cannot apply. Nothing is lost; your remaining commits wait behind it." },
      { type: "code", lang: "bash", code: "git status" },
      { type: "p", text: "Status names the conflicted files. In each one, find the markers: a line of less-than signs, one version, a line of equals signs, the other version, then a line of greater-than signs. Edit the file into the final version you want, often a mix of both sides, delete all marker lines, then mark it resolved and continue:" },
      { type: "code", lang: "bash", code: "git add path/to/conflicted-file\ngit rebase --continue" },
      { type: "p", text: "Git may open an editor to confirm the commit message; save and close to proceed. If the next commit also conflicts, repeat edit, add, continue. When the last commit applies, push as normal." },
      { type: "p", text: "If the conflict looks worse than expected, bail out. Aborting restores your branch to exactly where it was before the rebase, so it is a safe escape hatch:" },
      { type: "code", lang: "bash", code: "git rebase --abort" },
      { type: "p", text: "Then fetch, inspect the remote commits again, and decide whether a merge or a quick chat with your teammate is the better path." },
      { type: "h2", text: "Force push: when force-with-lease is justified" },
      { type: "p", text: "One case makes integrating the wrong answer: you rebased or amended commits on your own feature branch that you had already pushed, for example to tidy messages before a pull request. Your history intentionally replaces the remote one, so the push is rejected even though nobody else's work is involved. That is when force pushing is justified, in its safe form:" },
      { type: "code", lang: "bash", code: "git push --force-with-lease origin feature-branch" },
      { type: "p", text: "The lease is the protection. Git checks the remote branch still points where it did when you last fetched. If a teammate pushed meanwhile, the lease fails and the push is rejected, so you cannot overwrite work you have never seen. Plain --force has no such check." },
      { type: "p", text: "Know what any force push does: it moves the remote branch to your history and drops the previous remote commits from the branch. They may survive in other clones, but for anyone pulling fresh they are gone. Hence the strict rules:" },
      {
        type: "list",
        items: [
          "Only force push branches that are yours alone, typically a personal feature branch before review.",
          "Never force push main or any shared branch; integrate with rebase or merge instead.",
          "Always use --force-with-lease, never plain --force on a branch others can see.",
          "If anyone might have your branch checked out, warn them before rewriting it.",
        ],
      },
      { type: "h2", text: "Make rebase your default pull" },
      { type: "p", text: "If you type the rebase flag every time, make it your default pull behavior:" },
      { type: "code", lang: "bash", code: "git config --global pull.rebase true" },
      { type: "p", text: "Plain git pull then rebases instead of merging. It is a personal setting and does not affect teammates. Some developers prefer the opposite safety net, allowing only fast-forward pulls so divergence forces a conscious choice:" },
      { type: "code", lang: "bash", code: "git config --global pull.ff only" },
      { type: "p", text: "Either way, choose deliberately and match how your team expects history to look." },
      { type: "h2", text: "Prevent it next time" },
      { type: "p", text: "You cannot stop teammates pushing, but you can make this error rare and painless:" },
      {
        type: "list",
        items: [
          "Pull before starting work, and again before pushing, so divergence stays small.",
          "Push small, finished pieces often instead of saving up a huge branch for days.",
          "Work on your own feature branch and merge through pull requests.",
          "Fetch regularly to spot remote movement early, while integrating is trivial.",
          "Never rewrite commits on a shared branch; save amending for your own branches.",
        ],
      },
      { type: "p", text: "Small, frequent integration is the real fix. A one-commit divergence resolves in seconds; a week of parallel edits to the same files is where painful conflicts come from." },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "What does non-fast-forward mean? The remote has commits your branch lacks, so pushing would drop them from the branch history, and Git refuses to do that silently.",
          "Is git pull --rebase safe for unpushed commits? Yes. It replays them on top of the remote, and git rebase --abort restores your branch if a conflict stops it.",
          "When should I merge instead of rebase? When integrating shared branches, or when your team wants history preserved exactly; plain git pull rewrites nothing.",
          "Is force push ever okay? Only on your own feature branch after deliberately rewriting it, and only as --force-with-lease, which fails if someone else pushed meanwhile.",
          "Why did I get this working alone? You probably edited on GitHub, merged a pull request there, or pushed from another machine, so the remote moved ahead of this checkout.",
        ],
      },
      { type: "h2", text: "Try it" },
      { type: "p", text: "Next time Git rejects your push, fetch first, check what the remote has, then pull with rebase and push again. To assemble the exact pull, rebase, or force-with-lease command for your situation, use the [Git Command Builder](https://byte-kit.dev/tools/git-command-builder) and run the result in your terminal." },
    ],
  },
  {
    slug: "interface-vs-type-typescript",
    title: "Interface vs Type in TypeScript: Which Should You Use?",
    excerpt: "Interface or type in TypeScript? A practical rule for object shapes, unions, declaration merging, extends, intersections, and public APIs in practice.",
    date: "2026-12-11",
    readingTime: "7 min read",
    author: "Shayan",
    category: "JavaScript",
    content: [
      { type: "p", text: "Short answer: use interface for object shapes you expect to extend, especially in public APIs and class contracts, and use type for everything else, especially unions, primitives, tuples, and computed types. For a plain object shape, both work almost identically, so this is rarely a correctness decision. It becomes important when you need a feature only one of them has, when other people will extend your types, or when a large codebase needs one consistent rule that reviewers can apply without debating every declaration." },
      { type: "p", text: "Some of the differences below are real capabilities that only one keyword offers. Others are only error messages, editor hovers, or checking speed. Separating those categories makes the choice easier, and it also tells you when changing an existing declaration would genuinely improve the code versus when it would only create churn in a pull request that reviewers must re-read for no benefit." },
      { type: "h2", text: "Where interface and type are identical" },
      { type: "p", text: "For describing an object, interface and a type alias pointing at an object literal are interchangeable in most code. Both support required, optional, and readonly properties, methods, index signatures, and generics, and both can type variables, parameters, and return values. Neither creates a runtime value or validates data from an API." },
      { type: "code", lang: "typescript", code: "interface User {\n  readonly id: string;\n  name: string;\n  email?: string;\n  greet(): string;\n}\n\ntype UserAlias = {\n  readonly id: string;\n  name: string;\n  email?: string;\n  greet(): string;\n};\n\nconst a: User = { id: '1', name: 'Shayan', greet: () => 'Hello' };\nconst b: UserAlias = a; // fine: the shapes match" },
      { type: "p", text: "TypeScript uses structural typing, so compatibility depends on shape, not the name you gave it. That is why the assignment above works despite different keywords. If you hit a missing-property error, the keyword is rarely the cause; see [fixing Property does not exist on type in TypeScript](/posts/fix-property-does-not-exist-on-type-typescript) instead." },
      { type: "h2", text: "What only type can do" },
      { type: "p", text: "A type alias can name any type, not only an object shape. That makes type the only option for unions, primitive aliases, tuples, literal types, and types computed with mapped or conditional logic. If your model is a choice between states or a fixed-length pair, there is no interface equivalent to debate." },
      { type: "code", lang: "typescript", code: "type Status = 'idle' | 'loading' | 'success' | 'error';\ntype UserId = string;\ntype Point = [number, number];\ntype Result<T> =\n  | { ok: true; value: T }\n  | { ok: false; error: string };" },
      { type: "p", text: "Unions are the most common reason. Modelling a request as loading, success, and error states lets the compiler narrow the type after you check a discriminant field, so invalid combinations become hard to represent. You could write several interfaces and union them, but the union itself still needs a type alias." },
      { type: "p", text: "Mapped and conditional types are the other clear case. They derive a new type from an existing one instead of repeating fields by hand, keeping related models in sync. Utility types such as Partial, Pick, Omit, and Record are built this way. An interface cannot define the transformation itself." },
      { type: "code", lang: "typescript", code: "type ReadonlyUser = Readonly<User>;\ntype UserPreview = Pick<User, 'id' | 'name'>;\ntype Nullable<T> = T | null;\ntype ApiResponse<T> = T extends string ? { text: T } : { data: T };" },
      { type: "p", text: "Function signatures are also natural with type. An interface can describe a callable signature, but a type alias reads like the function type it is, works cleanly in callback parameters, and combines easily with unions. For a function contract rather than an object with behaviour, the alias is usually clearer." },
      { type: "code", lang: "typescript", code: "type SaveHandler = (user: User) => Promise<void>;\ntype Validator = (value: string) => string | null;" },
      { type: "h2", text: "What only interface can do" },
      { type: "p", text: "Interfaces can be declared more than once with the same name in the same scope, and TypeScript merges them into one. This declaration merging is valuable for library authors and for augmenting types you do not own, such as adding fields your middleware attaches to a framework request type." },
      { type: "code", lang: "typescript", code: "interface RequestContext {\n  userId: string;\n}\n\ninterface RequestContext {\n  requestId: string;\n}\n\nconst ctx: RequestContext = {\n  userId: 'u1',\n  requestId: 'r1', // both declarations are required\n};" },
      { type: "p", text: "The same feature is also the main risk. Merging is silent, so an accidental duplicate declaration can add required fields far from where the error appears. Incompatible property types will error, but compatible additions merge quietly. That helps intentional augmentation and confuses everyone when it is a naming collision." },
      { type: "p", text: "Interfaces also extend other interfaces, and object type aliases, with the extends keyword. Extension is checked at declaration, so an incompatible property errors where you wrote it. That locality is a real advantage in large hierarchies: you learn about the conflict where you created it, not at every use site." },
      { type: "code", lang: "typescript", code: "interface Named {\n  name: string;\n}\n\ninterface Employee extends Named {\n  role: string;\n}\n\n// Error at the declaration if the property conflicts:\n// interface Bad extends Named { name: number }" },
      { type: "h2", text: "Intersection versus extends" },
      { type: "p", text: "The type alias equivalent of extension is an intersection, written with an ampersand. Intersections combine shapes too, but resolve conflicts differently. If both sides declare the same property incompatibly, that property collapses toward never, and the error may only surface when you assign a value." },
      { type: "code", lang: "typescript", code: "type NamedAlias = { name: string };\ntype EmployeeAlias = NamedAlias & { role: string };\n\ntype Conflict = { id: string } & { id: number };\n// Conflict['id'] is string & number, which is never." },
      { type: "p", text: "That matters when composing types from several sources. With extends, an incompatible override is rejected immediately and clearly. With an intersection, the declaration can look fine while every use fails with puzzling assignment errors. Intersections remain right for unions and computed types, but extends gives the better error for plain object composition." },
      { type: "h2", text: "Classes can implement both" },
      { type: "p", text: "A class can implement an interface or an object type alias; either way the compiler checks the required members. Implementing a union alias fails, because a class cannot promise to be one of several unrelated shapes, but a plain object alias works. Classes alone do not force you toward interfaces." },
      { type: "code", lang: "typescript", code: "interface Repository {\n  find(id: string): Promise<User | null>;\n}\n\ntype Logger = {\n  log(message: string): void;\n};\n\nclass ConsoleLogger implements Logger {\n  log(message: string) {\n    console.log(message);\n  }\n}" },
      { type: "p", text: "Where interfaces feel natural with classes is intent: an interface reads as a contract several classes may satisfy and others may extend. If a shape is only an internal data record with no implementers, a type alias communicates that just as well. Many codebases use aliases for data and interfaces for contracts." },
      { type: "h2", text: "A note on performance" },
      { type: "p", text: "The TypeScript team has generally advised preferring interfaces where possible, partly because they are checked more efficiently than intersections in large programs. An interface has a single named identity the compiler can cache, while intersections may be recomputed and display as larger types. Small apps will never notice; monorepos might." },
      { type: "p", text: "Treat that as a tie breaker, not a law. Rewriting every alias for a theoretical gain is rarely worth the diff, and it cannot apply to unions anyway. The useful version is narrower: prefer extends over long intersection chains, and use named interfaces in widely used public signatures for cleaner hovers and errors." },
      { type: "h2", text: "Recommendation" },
      { type: "p", text: "For most teams, a short written rule beats personal preference in each file. This comparison covers the cases that actually come up:" },
      {
        type: "list",
        items: [
          "Default rule: use interface for object shapes and class contracts, and use type for unions, primitives, tuples, function signatures, and mapped or conditional types.",
          "Library and public API rule: prefer interface for shapes consumers may extend or augment, because declaration merging and extends are part of the contract you are offering them.",
          "Internal data rule: a type alias is fine for records, props, and API responses that nobody extends, especially when the shape is derived from another type.",
          "Extension rule: prefer extends over intersections for plain object composition, because conflicts are reported at the declaration instead of at distant use sites.",
          "Consistency rule: match the surrounding file and the project convention first. A mixed codebase with a clear rule is easier to review than a pure codebase that changes keyword every month.",
        ],
      },
      { type: "p", text: "Preferring type everywhere is also defensible, and many large projects do it for uniformity. The cost is losing declaration merging and some error quality, which matters most for published libraries. Avoid choosing randomly, so readers can tell whether a keyword signals intent." },
      { type: "p", text: "When you inherit a codebase, apply the rule to new declarations first and leave working ones alone unless you are already editing them. A gradual migration keeps diffs reviewable and avoids breaking declaration merging that downstream code may quietly depend on. If you publish types for other people, treat renaming or converting a public interface as an API change, because consumers may be extending or augmenting it in ways your own tests cannot see." },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "Should I use interface or type for React props? Either works. Use interface if your codebase treats props as extendable contracts, and type if the props include unions or are derived from other types.",
          "Can an interface extend a type alias? Yes, if the alias resolves to an object shape. It cannot extend a union or a primitive alias.",
          "Can a type alias extend an interface? Not with the extends keyword, but an intersection with the interface achieves the same combination, with the conflict behaviour described above.",
          "Does the choice affect runtime behaviour or bundle size? No. Both are erased during compilation, and neither validates data at runtime.",
          "Should I convert existing type aliases to interfaces for performance? Only if you have measured slow checking and the aliases are object shapes composed with intersections. Otherwise consistency matters more.",
        ],
      },
      { type: "h2", text: "Try it" },
      { type: "p", text: "Generate a shape from real JSON, then decide whether it is a contract others will extend or a record your code merely consumes. Paste a sample response into [JSON to TypeScript](https://byte-kit.dev/tools/json-to-typescript), then try rewriting one interface as a type alias with a union field. Where the rewrite becomes impossible, the keyword stops being taste." },
    ],
  },
  {
    slug: "how-to-center-a-div-css",
    title: "How to Center a Div in CSS: 3 Modern Ways That Always Work",
    excerpt: "Center a div in CSS with Grid, Flexbox, or margin auto. Copy-ready examples for full-page, modal, and text centering, plus fixes for common failures.",
    date: "2026-12-11",
    readingTime: "7 min read",
    author: "Shayan",
    category: "CSS & Design",
    content: [
      { type: "p", text: "Short answer: use CSS Grid with place-items: center on the parent for the shortest modern solution. If the parent is already a flex container, use justify-content: center and align-items: center instead. For horizontal centering only, give the element a width and set margin: 0 auto. Those three approaches cover almost every layout today, including cards, login forms, empty states, and hero sections. The older absolute positioning plus transform trick still works, but save it for overlays that sit on top of other content." },
      { type: "p", text: "Centering a div used to be a running joke because early CSS had no reliable way to center vertically. Floats, tables, and negative margins filled the gap for years. Grid and Flexbox ended that era. The key idea in every modern method is the same: you usually style the parent container, not the div you want to move. Once that clicks, centering becomes a two-line decision instead of guesswork." },
      { type: "h2", text: "Method 1: Grid with place-items (the shortest way)" },
      { type: "p", text: "Grid is the cleanest option when one element, or a group treated as one block, needs to sit in the middle of its parent both horizontally and vertically. Turn the parent into a grid container and place its items in the center of both axes. The property place-items is a shorthand for align-items and justify-items together, so one declaration handles both directions. You do not need to know the child size in advance, which makes this perfect for responsive cards and dialogs whose content can change." },
      { type: "code", lang: "css", code: ".parent {\n  display: grid;\n  place-items: center;\n  min-height: 400px;\n}" },
      { type: "p", text: "That is the entire technique. The child sits dead center, and if its content grows, it stays centered automatically. One condition matters: the parent needs a height larger than the child, otherwise there is no extra space to distribute and centering looks like it did nothing. If you are styling the centered card itself, a soft shadow from our [CSS box shadow explained](/posts/css-box-shadow-explained) guide helps it lift cleanly off the background." },
      { type: "h2", text: "Method 2: Flexbox with justify-content and align-items" },
      { type: "p", text: "Flexbox is just as reliable as Grid. Make the parent a flex container, then center along the main axis with justify-content and along the cross axis with align-items. In the default row direction, justify-content controls horizontal placement and align-items controls vertical placement. Switch to flex-direction: column and those axes swap, which is the most common source of confusion here. When centering works in one direction but not the other, check the flex direction before changing anything else." },
      { type: "code", lang: "css", code: ".parent {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  min-height: 400px;\n}" },
      { type: "p", text: "Flexbox shines when the parent holds several items centered as a row or column, such as a toolbar or a row of buttons. Add gap for spacing between items without margins. For a single centered child, Grid and Flexbox are equally good, so use whichever system the surrounding page already uses. Many interfaces use Grid for the page shell and Flexbox inside components, and centering works the same in each layer." },
      { type: "h2", text: "Method 3: margin auto" },
      { type: "p", text: "Margin auto works in two situations. First, inside a flex or grid parent, margin: auto on the child absorbs all the free space around it, pushing the child to the exact center both ways. This helps when the parent already uses Flexbox for other reasons, or when only one child among several should be centered. The child needs no set width here, because the auto margins share the leftover space equally on every side." },
      { type: "code", lang: "css", code: ".parent {\n  display: flex;\n  min-height: 400px;\n}\n\n.child {\n  margin: auto;\n}" },
      { type: "p", text: "Second, margin auto handles horizontal-only centering in normal flow, with no flex or grid parent required. Give the element a width or max-width and set its left and right margins to auto. The browser splits the remaining space evenly, so the element sits in the middle. This is still the standard way to center a page column or article body. Without a width, a block stretches to fill its parent, there is no leftover space, and the auto margins compute to zero." },
      { type: "code", lang: "css", code: ".container {\n  max-width: 720px;\n  margin: 0 auto;\n  padding: 0 20px;\n}" },
      { type: "h2", text: "Legacy method: absolute positioning with transform" },
      { type: "p", text: "Before Flexbox and Grid, the standard recipe positioned the element absolutely at 50 percent from the top and left of its parent, then pulled it back by half its own size with a transform. The top and left percentages refer to the parent, while translate percentages refer to the element itself, so combining them lands it exactly in the center at any size. Avoid this for ordinary layout: absolutely positioned elements leave document flow and can overlap surrounding content unpredictably on small screens." },
      { type: "code", lang: "css", code: ".parent {\n  position: relative;\n}\n\n.child {\n  position: absolute;\n  top: 50%;\n  left: 50%;\n  transform: translate(-50%, -50%);\n}" },
      { type: "p", text: "Still, this is the right tool for modals, tooltips, dropdown panels, loading spinners over a dimmed background, and labels centered over an image, where an element must layer on top of other content. It also helps when you cannot change the parent styles, such as markup from a third-party widget. Remember the parent needs position: relative, or the element centers against the nearest positioned ancestor, which might be the whole page. A frosted panel using the [glassmorphism CSS effect](/posts/glassmorphism-css-effect), centered this way, is a classic modal look." },
      { type: "h2", text: "Centering text and inline elements" },
      { type: "p", text: "Centering text inside a block is a different job from centering the block itself. For text and inline elements such as links and spans, text-align: center on the parent centers each line horizontally. It does nothing for a block-level child div, a mistake almost everyone makes once. For vertical centering of a single line, an old trick sets line-height equal to the container height, but use it with caution: if the text wraps to a second line, the layout breaks. Padding, or Flexbox alignment, is safer for anything that might wrap." },
      { type: "code", lang: "css", code: ".parent {\n  text-align: center;\n}\n\n/* Single line only, use with care */\n.badge {\n  height: 40px;\n  line-height: 40px;\n}" },
      { type: "h2", text: "Centering on the full page" },
      { type: "p", text: "Login screens and empty states often need content centered in the whole viewport. The pattern is the same Grid or Flexbox parent, but the parent must be as tall as the screen. Height: 100vh works on desktop, yet on mobile the visible area changes as the address bar shows and hides, so content can jump or sit off center. The newer 100dvh unit tracks the dynamic viewport height as browser chrome appears and disappears, giving steadier centering on phones. Declare 100vh first as a fallback, then 100dvh so newer browsers use the better value." },
      { type: "code", lang: "css", code: "body {\n  display: grid;\n  place-items: center;\n  min-height: 100vh;\n  min-height: 100dvh;\n  margin: 0;\n}" },
      { type: "h2", text: "Common failures and how to fix them" },
      { type: "p", text: "When centering does not work, the cause is almost always one of four things. Check them in this order before rewriting your layout." },
      {
        type: "list",
        items: [
          "The parent has no height: align-items and place-items only center within the space the parent occupies. If the parent is only as tall as the child, vertical centering has no room to show. Give it a height or min-height.",
          "Alignment is on the wrong element: justify-content, align-items, and place-items belong on the parent, not on the div you want to center. On the child, they center its contents instead.",
          "Margin auto has no width: in normal flow, margin: 0 auto needs the element narrower than its parent, so set a width or max-width first. Inside flex or grid, this requirement disappears.",
          "Text-align is expected to center a block: text-align: center centers text and inline content inside a block, not the block itself. Use margin auto, Flexbox, or Grid for the block.",
        ],
      },
      { type: "h2", text: "Which method should you choose?" },
      { type: "p", text: "For a single element in the middle of a container, Grid with place-items: center is shortest and clearest. For a row or column centered as a group, Flexbox gives spacing and wrapping control. For a page column, margin: 0 auto with a max-width is simplest and most robust. Reserve absolute positioning with transform for overlays and labels over images, where leaving the flow is the point. Most projects use all four in different places; knowing your situation matters more than memorizing one snippet." },
      { type: "h2", text: "Quick answers" },
      {
        type: "list",
        items: [
          "What is the easiest way to center a div both ways? Make the parent display: grid and add place-items: center. Two declarations center the child horizontally and vertically, whatever its size.",
          "Why is my div centered horizontally but not vertically? The parent probably has no extra height, so there is no vertical space to distribute. Set a height or min-height on the parent.",
          "Does margin: auto center vertically? Yes, inside a flex or grid parent it centers both ways. In normal flow it only centers horizontally and needs a set width.",
          "Should I still use transform: translate(-50%, -50%)? Only for overlays such as modals, tooltips, and labels over images. For normal layout, Grid and Flexbox behave better.",
          "What is the difference between 100vh and 100dvh? 100vh includes area hidden behind mobile browser bars, while 100dvh adjusts to the visible area, so full-page centering stays steady on phones.",
        ],
      },
      { type: "h2", text: "Try it" },
      { type: "p", text: "Once your element is centered, style it so it looks intentional: a soft shadow separates a card from the background, and a subtle gradient gives a plain panel depth. Build the shadow visually with the [Box Shadow Generator](https://byte-kit.dev/tools/box-shadow-generator), copy the CSS into your stylesheet, and adjust blur and offset until the card feels grounded. Prefer color over shadow? The [Gradient Generator](https://byte-kit.dev/tools/gradient-generator) does the same for backgrounds, and both run entirely in your browser." },
    ],
  },
];


export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// The tool a guide funnels to: the first byte-kit.dev link in the paragraph
// following the closing "Try it" heading. Returns null when a post has none.
export function getPostTool(post: Post): { slug: string; label: string; url: string } | null {
  const blocks = post.content;
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block.type === "h2" && block.text === "Try it" && i + 1 < blocks.length) {
      const next = blocks[i + 1];
      if (next.type === "p") {
        const m = next.text.match(/\[([^\]]+)\]\(https:\/\/byte-kit\.dev\/tools\/([a-z0-9-]+)\)/);
        if (m) return { label: m[1], slug: m[2], url: `https://byte-kit.dev/tools/${m[2]}` };
      }
    }
  }
  return null;
}

export const getPost = (slug: string) => posts.find((post) => post.slug === slug);
