// Table 1 (Speed test) :contentReference[oaicite:36]{index=36}
window.TABLE1 = {
  arxiv: [
    {model:"Nougat-base (349M)", base:6.48, mpld:5.92, mpld_sp:1.09, cld:5.85, cld_sp:1.10},
    {model:"Kosmos-2.5 (1.37B)", base:12.21, mpld:9.42, mpld_sp:1.30, cld:8.37, cld_sp:1.45},
    {model:"Llama-3.2-Vision (10.6B)", base:33.83, mpld:29.20, mpld_sp:1.16, cld:26.02, cld_sp:1.30},
    {model:"Qwen2-VL (12.6B)", base:138.85, mpld:97.65, mpld_sp:1.32, cld:91.53, cld_sp:1.41},
  ],
  econ: [
    {model:"Nougat-base (349M)", base:5.73, mpld:5.05, mpld_sp:1.13, cld:4.60, cld_sp:1.24},
    {model:"Kosmos-2.5 (1.37B)", base:11.09, mpld:8.04, mpld_sp:1.38, cld:7.60, cld_sp:1.45},
    {model:"Llama-3.2-Vision (10.6B)", base:30.53, mpld:23.28, mpld_sp:1.31, cld:21.83, cld_sp:1.40},
    {model:"Qwen2-VL (12.6B)", base:119.42, mpld:75.21, mpld_sp:1.59, cld:72.88, cld_sp:1.64},
  ],
  qphy: [
    {model:"Nougat-base (349M)", base:6.80, mpld:6.13, mpld_sp:1.11, cld:5.56, cld_sp:1.22},
    {model:"Kosmos-2.5 (1.37B)", base:12.77, mpld:9.23, mpld_sp:1.38, cld:7.85, cld_sp:1.62},
    {model:"Llama-3.2-Vision (10.6B)", base:35.03, mpld:32.08, mpld_sp:1.09, cld:27.61, cld_sp:1.27},
    {model:"Qwen2-VL (12.6B)", base:156.06, mpld:100.00, mpld_sp:1.56, cld:91.88, cld_sp:1.70},
  ],
};

// Table 2 (Ablation) :contentReference[oaicite:37]{index=37}
window.TABLE2 = [
  {model:"Nougat-base", base:6.13, cti:5.80, cti_sp:1.05, cg:5.78, cg_sp:1.06, both:5.60, both_sp:1.10},
  {model:"Kosmos-2.5", base:9.23, cti:8.66, cti_sp:1.06, cg:8.68, cg_sp:1.06, both:7.85, both_sp:1.17},
  {model:"Llama-3.2-Vision", base:32.08, cti:27.83, cti_sp:1.15, cg:29.30, cg_sp:1.09, both:27.61, both_sp:1.16},
  {model:"Qwen2-VL", base:100.00, cti:92.83, cti_sp:1.07, cg:96.99, cg_sp:1.03, both:91.88, both_sp:1.08},
];

// Table 3 (Quality loss) :contentReference[oaicite:38]{index=38}
window.TABLE3 = [
  {model:"Nougat-base", mpld:"0%", cld:"0%"},
  {model:"Kosmos-2.5", mpld:"0%", cld:"0%"},
  {model:"Llama3.2-Vision", mpld:"0%", cld:"0%"},
  {model:"Qwen2-VL", mpld:"0%", cld:"0%"},
];

// Sample for Try-it demo
window.SAMPLE = {
  // source는 PDF에서 흔히 “그대로 복사” 가능한 문단 텍스트와, 복사하면 안 될 잡음(페이지번호/수식)을 섞어둔 샘플
  sourceText:
`Header: Copy Lookup Decoding
Page 9

Scientific research is almost exclusively published in PDF, which is an unstructured text format.
Markdown is an ideal format in terms of machine-readability due to its simple syntax.

E=mc^2  (math)
Table 1: ... (table)`,
  // ground-truth는 “변환 결과”라고 가정한 Markdown
  gtMarkdown:
`Scientific research is almost exclusively published in PDF, which is an unstructured text format.

Markdown is an ideal format in terms of machine-readability due to its simple syntax.`
};
