function renderMath(){
  if (window.renderMathInElement){
    renderMathInElement(document.body, {
      delimiters: [
        {left: "$$", right: "$$", display: true},
        {left: "$", right: "$", display: false},
      ]
    });
  }
}

function tokenize(s){
  // 데모용 단순 토크나이저(공백/개행 기준)
  return s.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
}

function ngramKey(tokens, n){
  if(tokens.length < n) return null;
  return tokens.slice(tokens.length-n).join(" ");
}

function findMatchInSpan(spanTokens, keyTokens){
  // spanTokens에서 keyTokens 연속 등장 위치 반환
  const n = keyTokens.length;
  for(let i=0;i<=spanTokens.length-n;i++){
    let ok = true;
    for(let j=0;j<n;j++){
      if(spanTokens[i+j] !== keyTokens[j]) { ok=false; break; }
    }
    if(ok) return i;
  }
  return -1;
}

function buildSpansFromSource(srcText, masks){
  // 매우 단순한 span 분할: 줄 단위
  const lines = srcText.split("\n").map(l=>l.trim()).filter(l=>l.length>0);
  const spans = [];

  for(const line of lines){
    let type = "KEEP";
    const lower = line.toLowerCase();

    // 헤더/푸터/페이지번호
    if(masks.headerFooter && (lower.startsWith("header:") || lower.startsWith("page "))){
      type = "DELETE";
    }
    // 수식/표/그림 (샘플 규칙)
    if(masks.math && (lower.includes("(math)") || lower.startsWith("e=mc") || lower.includes("table "))){
      type = "DELETE";
    }
    // 잡음
    if(masks.noise && line.length <= 3){
      type = "DELETE";
    }

    spans.push({text: line, type});
  }

  return spans;
}

// --------- Flow diagram ----------
function drawFlow(){
  const svg = d3.select("#flowSvg");
  svg.selectAll("*").remove();

  const boxes = [
    {x:40,y:60,w:260,h:80,t:"PLD\nsource=prompt",c:"rgba(231,238,248,0.10)"},
    {x:360,y:60,w:260,h:80,t:"mPLD\nsource=PDF text",c:"rgba(125,211,252,0.10)"},
    {x:680,y:60,w:260,h:80,t:"CLD\nCTI + topping",c:"rgba(125,211,252,0.14)"},
  ];

  boxes.forEach(b=>{
    svg.append("rect").attr("x",b.x).attr("y",b.y).attr("width",b.w).attr("height",b.h)
      .attr("rx",16).attr("fill",b.c).attr("stroke","rgba(125,211,252,0.35)");
    svg.append("text").attr("x",b.x+b.w/2).attr("y",b.y+32).attr("text-anchor","middle")
      .attr("fill","rgba(231,238,248,0.92)").attr("font-size",14).text(b.t.split("\n")[0]);
    svg.append("text").attr("x",b.x+b.w/2).attr("y",b.y+56).attr("text-anchor","middle")
      .attr("fill","rgba(155,176,200,0.9)").attr("font-size",12).text(b.t.split("\n")[1]);
  });

  const arrows = [
    {x1:300,y1:100,x2:360,y2:100},
    {x1:620,y1:100,x2:680,y2:100},
  ];
  arrows.forEach(a=>{
    svg.append("line").attr("x1",a.x1).attr("y1",a.y1).attr("x2",a.x2).attr("y2",a.y2)
      .attr("stroke","rgba(155,176,200,0.7)").attr("stroke-width",2);
    svg.append("path")
      .attr("d",`M${a.x2-10},${a.y2-6} L${a.x2},${a.y2} L${a.x2-10},${a.y2+6}`)
      .attr("fill","none").attr("stroke","rgba(155,176,200,0.7)").attr("stroke-width",2);
  });

  svg.append("text")
    .attr("x",40).attr("y",180)
    .attr("fill","rgba(155,176,200,0.9)")
    .attr("font-size",12)
    .text("Assisted generation: 후보 제안(draft) → 모델 검증(verify) → 가능한 만큼 채택(lossless)");
}

// --------- CTI visual canvas (toy) ----------
function renderCTICanvas(spans){
  const host = document.getElementById("ctiCanvas");
  host.innerHTML = "";
  spans.forEach((s, idx)=>{
    const div = document.createElement("div");
    div.className = "cti-line mono";
    div.style.padding = "6px 8px";
    div.style.borderRadius = "10px";
    div.style.margin = "6px 0";
    div.style.border = "1px solid rgba(31,42,58,1)";
    div.style.background = (s.type==="KEEP") ? "rgba(125,211,252,0.08)" : "rgba(239,68,68,0.08)";
    div.innerHTML = `<b style="color:${s.type==="KEEP"?"rgba(125,211,252,0.9)":"rgba(239,68,68,0.85)"}">${s.type}</b>  ${s.text}`;
    host.appendChild(div);
  });
}

// --------- Experiment charts ----------
function drawSpeed(dsKey){
  const data = window.TABLE1[dsKey];
  const svg = d3.select("#speedSvg");
  svg.selectAll("*").remove();

  const W=760,H=260,m={l:170,r:16,t:16,b:36};
  const y = d3.scaleBand().domain(data.map(d=>d.model)).range([m.t, H-m.b]).padding(0.25);
  const x = d3.scaleLinear().domain([1.0, d3.max(data,d=>d.cld_sp)]).nice().range([m.l, W-m.r]);

  svg.append("g").attr("transform",`translate(0,${H-m.b})`).call(d3.axisBottom(x).ticks(6));
  svg.append("g").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y));

  svg.selectAll(".domain,.tick line").attr("stroke","rgba(31,42,58,1)");
  svg.selectAll(".tick text").attr("fill","rgba(155,176,200,0.9)");

  svg.selectAll("rect.c")
    .data(data).enter().append("rect")
    .attr("x", x(1.0))
    .attr("y", d=>y(d.model))
    .attr("width", d=>x(d.cld_sp)-x(1.0))
    .attr("height", y.bandwidth())
    .attr("fill","rgba(125,211,252,0.35)")
    .attr("stroke","rgba(125,211,252,0.55)");

  svg.selectAll("text.v")
    .data(data).enter().append("text")
    .attr("x", d=>x(d.cld_sp)+6)
    .attr("y", d=>y(d.model)+y.bandwidth()/2+4)
    .attr("fill","rgba(231,238,248,0.9)")
    .attr("font-size",12)
    .text(d=>`${d.cld_sp.toFixed(2)}×`);
}

function drawAblation(){
  const data = window.TABLE2;
  const svg = d3.select("#ablSvg");
  svg.selectAll("*").remove();

  const W=760,H=260,m={l:190,r:16,t:16,b:36};
  const y = d3.scaleBand().domain(data.map(d=>d.model)).range([m.t, H-m.b]).padding(0.25);
  const x = d3.scaleLinear()
    .domain([1.0, d3.max(data,d=>d.both_sp)]).nice()
    .range([m.l, W-m.r]);

  svg.append("g").attr("transform",`translate(0,${H-m.b})`).call(d3.axisBottom(x).ticks(6));
  svg.append("g").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y));

  svg.selectAll(".domain,.tick line").attr("stroke","rgba(31,42,58,1)");
  svg.selectAll(".tick text").attr("fill","rgba(155,176,200,0.9)");

  // three bars per row: CTI, CG, Both (그림은 겹치지 않도록 offset)
  const offsets = {cti:-8, cg:8, both:0};
  const height = Math.max(4, y.bandwidth()/3);

  const series = [
    {key:"cti_sp", label:"CTI", fill:"rgba(125,211,252,0.22)", stroke:"rgba(125,211,252,0.45)"},
    {key:"cg_sp", label:"CG", fill:"rgba(231,238,248,0.12)", stroke:"rgba(231,238,248,0.35)"},
    {key:"both_sp", label:"CTI+CG", fill:"rgba(125,211,252,0.38)", stroke:"rgba(125,211,252,0.65)"},
  ];

  series.forEach(s=>{
    svg.selectAll(`rect.${s.key}`)
      .data(data).enter().append("rect")
      .attr("x", x(1.0))
      .attr("y", d=>y(d.model) + y.bandwidth()/2 + offsets[s.key.replace("_sp","")] - height/2)
      .attr("width", d=>x(d[s.key]) - x(1.0))
      .attr("height", height)
      .attr("fill", s.fill)
      .attr("stroke", s.stroke);
  });

  // legend
  const lx = W-240, ly = 26;
  series.forEach((s,i)=>{
    svg.append("rect").attr("x",lx).attr("y",ly+i*20-10).attr("width",14).attr("height",10)
      .attr("fill",s.fill).attr("stroke",s.stroke);
    svg.append("text").attr("x",lx+20).attr("y",ly+i*20-2)
      .attr("fill","rgba(155,176,200,0.9)").attr("font-size",12).text(s.label);
  });

  // quality note
  const q = window.TABLE3.map(r=>`${r.model}: mPLD ${r.mpld}, CLD ${r.cld}`).join(" · ");
  document.getElementById("qualityNote").innerHTML = `<b>Quality loss (Table 3)</b><br/>${q}`;
}

// --------- Try-it simulator state ----------
let STATE = null;

function initState(){
  const srcText = document.getElementById("srcInput").value || window.SAMPLE.sourceText;
  const gtText = document.getElementById("gtInput").value || window.SAMPLE.gtMarkdown;

  const masks = {
    headerFooter: document.getElementById("maskHeaderFooter").checked,
    math: document.getElementById("maskMath").checked,
    noise: document.getElementById("maskNoise").checked,
  };

  const spansAll = buildSpansFromSource(srcText, masks);

  // mPLD는 PDF 텍스트 전체(DELETE 포함 가능), CLD는 KEEP만
  const spansForCLD = spansAll.filter(s=>s.type==="KEEP");

  STATE = {
    mode: document.getElementById("modeSel").value,
    n: +document.getElementById("ngram").value,
    spansAll,
    spansCLD: spansForCLD,
    promptTokens: [],          // PLD에서의 prompt(여기선 간단히 “현재 생성된 것”을 prompt라 가정)
    gtTokens: tokenize(gtText),
    genTokens: [],
    steps: 0,
    acceptedTokens: 0,
    proposedTokens: 0,
    reorderCount: 0,
  };

  updateUI();
}

function getSpanListByMode(){
  if(STATE.mode === "cld") return [...STATE.spansCLD];
  if(STATE.mode === "mpld") return [...STATE.spansAll]; // PDF 텍스트 전체
  return [...STATE.spansAll]; // 데모 단순화: PLD도 같은 텍스트를 쓰되 “prompt-only 후보” 효과를 설명용으로 제한
}

function proposeCandidate(){
  const n = STATE.n;
  const gen = STATE.genTokens;
  const key = ngramKey(gen, n);
  if(!key){
    // 초기에는 그냥 첫 span의 앞에서 후보 제안(데모 단순화)
    const spans = getSpanListByMode();
    const first = spans[0] ? tokenize(spans[0].text) : [];
    return {spanIdx:0, cand:first.slice(0, Math.min(8, first.length))};
  }

  const keyTokens = key.split(" ");
  const spans = getSpanListByMode();

  for(let si=0; si<spans.length; si++){
    const st = tokenize(spans[si].text);
    const pos = findMatchInSpan(st, keyTokens);
    if(pos >= 0){
      // 매칭 뒤를 후보로(최대 12개)
      const cand = st.slice(pos + n, pos + n + 12);
      return {spanIdx:si, cand};
    }
  }
  return {spanIdx:-1, cand:[]};
}

function verifyAndAccept(cand){
  // 실제 LLM 검증 대신, ground-truth 다음 토큰과 동일하면 accept
  let accepted = 0;
  const gt = STATE.gtTokens;
  const gen = STATE.genTokens;

  while(accepted < cand.length){
    const nextIdx = gen.length;
    if(nextIdx >= gt.length) break;
    if(cand[accepted] !== gt[nextIdx]) break;
    gen.push(cand[accepted]);
    accepted++;
  }
  return accepted;
}

function applyTopping(spanIdx){
  // CLD에서 “현재 진행 span을 앞으로” (topping)
  if(STATE.mode !== "cld") return;
  if(spanIdx <= 0) return;

  const before = STATE.spansCLD.slice(0, spanIdx);
  const activeAndAfter = STATE.spansCLD.slice(spanIdx);
  STATE.spansCLD = activeAndAfter.concat(before);
  STATE.reorderCount++;
}

function stepOnce(){
  const prop = proposeCandidate();
  const cand = prop.cand;

  STATE.steps++;
  STATE.proposedTokens += cand.length;

  const accepted = verifyAndAccept(cand);
  STATE.acceptedTokens += accepted;

  applyTopping(prop.spanIdx);
  updateUI(prop, accepted);
}

function updateUI(prop=null, accepted=0){
  // CTI canvas
  renderCTICanvas(STATE.spansAll);
  const keepN = STATE.spansAll.filter(s=>s.type==="KEEP").length;
  document.getElementById("ctiNote").innerHTML =
    `총 spans: ${STATE.spansAll.length}, KEEP: ${keepN}, DELETE: ${STATE.spansAll.length-keepN}<br/>
     (논문 CTI는 KEEP/DELETE 이진 분류로 span을 마스킹)`;

  // span list box
  const spans = getSpanListByMode();
  document.getElementById("spanList").textContent =
    spans.map((s,i)=>`${i===0?"▶ ":"  "}[${s.type}] ${s.text}`).join("\n");

  // gen box
  const genStr = STATE.genTokens.join(" ");
  document.getElementById("genBox").textContent = genStr || "(empty)";

  // topping note
  const modeName = (STATE.mode==="cld")?"CLD":(STATE.mode==="mpld")?"mPLD":"PLD";
  let note = `mode=${modeName}, n=${STATE.n}\nsteps=${STATE.steps}, accepted=${STATE.acceptedTokens}, proposed=${STATE.proposedTokens}\nreorders(topping)=${STATE.reorderCount}\n`;
  if(prop){
    note += `\nlast proposal: span#${prop.spanIdx}, cand_len=${prop.cand.length}, accepted_now=${accepted}`;
  }
  document.getElementById("toppingNote").textContent = note;

  document.getElementById("ngramVal").textContent = STATE.n;
}

async function extractPdfText(){
  const file = document.getElementById("pdfFile").files[0];
  if(!file) return;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({data: arrayBuffer}).promise;

  // 데모: 1페이지 텍스트만
  const page = await pdf.getPage(1);
  const content = await page.getTextContent();
  const text = content.items.map(it=>it.str).join(" ");
  document.getElementById("pdfText").value = text;
  document.getElementById("srcInput").value = text;
}

function loadSample(){
  document.getElementById("srcInput").value = window.SAMPLE.sourceText;
  document.getElementById("gtInput").value = window.SAMPLE.gtMarkdown;
}

function runBatch(){
  let i=0;
  for(; i<20; i++){
    stepOnce();
    if(STATE.genTokens.length >= STATE.gtTokens.length) break;
  }
  const progress = `${STATE.genTokens.length}/${STATE.gtTokens.length} tokens`;
  const eff = STATE.proposedTokens ? (STATE.acceptedTokens/STATE.proposedTokens) : 0;
  document.getElementById("batchNote").innerHTML =
    `20스텝 실행 결과: 진행 ${progress}<br/>채택/제안 비율(간이): ${(eff*100).toFixed(1)}%<br/>
     (실제 논문은 LLM 검증을 병렬로 수행하며, assisted generation은 원 출력과 동일(lossless)이라 품질 손실이 0%라고 보고됩니다.)`;
}

function bind(){
  // sliders / toggles
  ["maskMath","maskHeaderFooter","maskNoise"].forEach(id=>{
    document.getElementById(id).addEventListener("change", initState);
  });

  document.getElementById("ngram").addEventListener("input", ()=>{
    if(!STATE) return;
    STATE.n = +document.getElementById("ngram").value;
    document.getElementById("ngramVal").textContent = STATE.n;
  });

  document.getElementById("modeSel").addEventListener("change", initState);
  document.getElementById("stepBtn").addEventListener("click", stepOnce);
  document.getElementById("resetBtn").addEventListener("click", initState);

  document.getElementById("dsSel").addEventListener("change", (e)=>drawSpeed(e.target.value));

  document.getElementById("extractBtn").addEventListener("click", extractPdfText);
  document.getElementById("loadSampleBtn").addEventListener("click", ()=>{
    loadSample();
    initState();
  });
  document.getElementById("runBatchBtn").addEventListener("click", runBatch);
}

function init(){
  renderMath();
  drawFlow();

  // charts
  drawSpeed("qphy");
  drawAblation();

  // init
  loadSample();
  initState();
  bind();
}

window.addEventListener("DOMContentLoaded", init);
