/* ==========================================================================
   Hanta.gg Career Report v.5 — Application & Interactive Data Engine
   Data grounded directly in H-Index v.5 Master & 2026 Career Report v.5 PDFs
   ========================================================================== */

(() => {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. Master Datasets (Directly from H-Index v.5.xlsx & v.5 PDF Samples)
  // --------------------------------------------------------------------------

  const HERO_SAMPLES = {
    marketing: {
      track: "Entry 트랙 (신입·인턴)",
      title: "학과 이스포츠 리그를 직접 설계·중계해 본 팬 경험 마케터",
      score: "55.2",
      status: "1~3개월 집중 보완 후 지원 권장",
      metrics: [
        { key: "Gamer Identity", label: "게임 이해도", val: 6 },
        { key: "Field Exp", label: "실무 현장 경험", val: 7, top: true },
        { key: "Doc", label: "문서 기획·시각화", val: 6 },
        { key: "Global", label: "글로벌 소통/어학", val: 1 },
        { key: "New Media", label: "뉴미디어 마케팅", val: 6 },
        { key: "Comm & Manner", label: "커뮤니케이션", val: 6 }
      ],
      growthText: "조회수·참가자 숫자 기재 및 어학·팬 리포트 보완 시 <strong>55.2 → 71.8점</strong> 상승 예상",
      steps: [
        { label: "Now", score: "55.2" },
        { label: "Step 1", score: "61.4" },
        { label: "Step 2", score: "66.9" },
        { label: "Step 3", score: "71.8", final: true }
      ]
    },
    broadcast: {
      track: "Entry 트랙 (신입·인턴)",
      title: "대본을 직접 쓰는 이스포츠 아나운서·진행자",
      score: "47.8",
      status: "1~3개월 집중 보완 후 지원 권장",
      metrics: [
        { key: "Gamer Identity", label: "게임 이해도", val: 5 },
        { key: "Field Exp", label: "실무 현장 경험", val: 6, top: true },
        { key: "Doc", label: "문서 기획·시각화", val: 5 },
        { key: "Global", label: "글로벌 소통/어학", val: 1 },
        { key: "New Media", label: "뉴미디어 마케팅", val: 5 },
        { key: "Comm & Manner", label: "커뮤니케이션", val: 6, top: true }
      ],
      growthText: "쇼릴 QR 3종·게임 기록·라이브 진행 큐시트 확보 시 <strong>47.8 → 62.8점</strong> 상승 예상",
      steps: [
        { label: "Now", score: "47.8" },
        { label: "Step 1", score: "54.0" },
        { label: "Step 2", score: "59.1" },
        { label: "Step 3", score: "62.8", final: true }
      ]
    },
    ops: {
      track: "Entry 트랙 (신입·인턴)",
      title: "오프라인 대회 변수 통제와 규정집 설계를 경험한 리그 운영자",
      score: "64.5",
      status: "지원 가능, 포트폴리오 보완 필요",
      metrics: [
        { key: "Gamer Identity", label: "게임 이해도", val: 7 },
        { key: "Field Exp", label: "실무 현장 경험", val: 8, top: true },
        { key: "Doc", label: "문서 기획·시각화", val: 6 },
        { key: "Global", label: "글로벌 소통/어학", val: 5 },
        { key: "New Media", label: "뉴미디어 마케팅", val: 4 },
        { key: "Comm & Manner", label: "커뮤니케이션", val: 7, top: true }
      ],
      growthText: "실행 예산표·트러블슈팅 사례·영문 규정 독해 보완 시 <strong>64.5 → 78.2점</strong> 상승 예상",
      steps: [
        { label: "Now", score: "64.5" },
        { label: "Step 1", score: "69.8" },
        { label: "Step 2", score: "74.1" },
        { label: "Step 3", score: "78.2", final: true }
      ]
    }
  };

  // Exact H-Index v.5 Common 6 Metrics Weights by Job Cluster (Rows 18–23 of Sheet 0)
  const CLUSTER_WEIGHTS = {
    A: {
      name: "A. 리그 운영 / 팀 매니지먼트 / 이벤트",
      weights: [15, 30, 15, 15, 5, 20]
    },
    B: {
      name: "B. 마케팅 / 콘텐츠 PD / 방송 제작",
      weights: [20, 15, 15, 10, 30, 10]
    },
    C: {
      name: "C. 스폰서십 세일즈 / BD / AM / 에이전시",
      weights: [10, 10, 25, 20, 10, 25]
    },
    D: {
      name: "D. MD / 커머스 / 서비스 기획(PM)·데이터",
      weights: [15, 10, 30, 15, 15, 15]
    },
    E: {
      name: "E. 공공·협회·거버넌스 / 교육·아카데미",
      weights: [15, 20, 25, 10, 10, 20]
    }
  };

  const TRACK_META = {
    entry: {
      commonPct: 60,
      jobPct: 40,
      formula: "(공통 가중평균 × 6) + (직무 평균 × 4)",
      metrics: [
        { name: "1. 게이머 정체성", sub: "메타·패치·커뮤니티 인사이트" },
        { name: "2. 실무 현장 경험", sub: "대회·현장 변수 통제 및 실행력" },
        { name: "3. 문서 기획·시각화", sub: "기획안·예산표·결과보고서" },
        { name: "4. 글로벌 소통/어학", sub: "어학 성적·해외 레퍼런스 리서치" },
        { name: "5. 뉴미디어 마케팅", sub: "SNS·유튜브·숏폼 인게이지먼트" },
        { name: "6. 커뮤니케이션·매너", sub: "이해관계자 조율·비즈니스 매너" }
      ],
      cutlines: [
        { score: "85점+", msg: "주요 기업 서류 통과 유력" },
        { score: "75점+", msg: "목표 직무 서류 경쟁력 확보" },
        { score: "60점+", msg: "지원 가능, 포트폴리오 보완 필요" },
        { score: "45점+", msg: "1~3개월 집중 보완 후 지원 권장" },
        { score: "0점+", msg: "경험 축적 우선" }
      ]
    },
    pro: {
      commonPct: 30,
      jobPct: 70,
      formula: "(공통 가중평균 × 3) + (직무 평균 × 7)",
      metrics: [
        { name: "1. 산업 도메인 이해", sub: "리그 생태계·비즈니스 구조 통찰" },
        { name: "2. 프로젝트 리딩", sub: "예산·리스크 책임 및 총괄 경험" },
        { name: "3. 문서·데이터 해석", sub: "대시보드·KPI·ROI 의사결정" },
        { name: "4. 글로벌 협상·커뮤니케이션", sub: "해외 파트너십·영문 실무 리딩" },
        { name: "5. 팬덤 비즈니스 전략", sub: "팬 멤버십·매출 전환·바이럴" },
        { name: "6. 이해관계자 조율", sub: "종목사·구단·스폰서 갈등 조정" }
      ],
      cutlines: [
        { score: "85점+", msg: "파트 리드 · 핵심 인재급" },
        { score: "75점+", msg: "실무 즉시 투입 가능" },
        { score: "60점+", msg: "실무 가능, 성과 수치 보완 필요" },
        { score: "45점+", msg: "직무 전환 · 재정비 필요" },
        { score: "0점+", msg: "Entry 트랙 재평가 권장" }
      ]
    }
  };

  const PLAN_INFO = {
    premium: {
      name: "한타지지 커리어 리포트",
      price: "₩9,900",
      note: "15~16p 풀 리포트 PDF (정가 ₩19,900)",
      includes: [
        "6대 공통 + 직무 특화 역량 진단 & 키워드 매칭",
        "성장 시뮬레이션 (Now → Step 1 → Step 2 → Step 3)",
        "28개사 DB 기반 타겟 기업 큐레이션 & 공략 팁",
        "이력서 Before & After STAR 킬러 문구 재작성",
        "전문가 컨설팅 · 10-Slide 포폴 · 3개월 로드맵 · D-1"
      ]
    },
    coaching: {
      name: "커리어 리포트 + 1:1 전문가 상담",
      price: "₩39,900",
      note: "풀 리포트 + 40분 1:1 상담 + 1회 재채점",
      includes: [
        "한타지지 커리어 리포트 전체 10개 챕터 포함",
        "이스포츠 현업 전문가 1:1 화상 상담 40분",
        "Red Flag 면접 공격 지점 실전 모의 질의응답",
        "수정 이력서 1회 재채점 (역량 점수 상승 검증)",
        "영업일 48시간 이내 우선 배정 발송"
      ]
    }
  };

  const QUICK_PICK_COMPANIES = [
    "라이엇 게임즈 코리아", "크래프톤", "넥슨 코리아", "T1", "젠지 (Gen.G)",
    "한화생명e스포츠", "디플러스 기아", "농심 레드포스", "SOOP", "치지직 (네이버)",
    "WDG", "라우드 코퍼레이션", "인벤 · 데일리e스포츠", "한국e스포츠협회 (KeSPA)"
  ];

  const STORAGE_KEY = "hantagg_career_report_applications_v5";

  // --------------------------------------------------------------------------
  // 2. Helper: Render Crisp SVG 6-Axis Radar Chart (Matching PDF Page 3 Style)
  // --------------------------------------------------------------------------
  const RADAR_SHORT_LABELS = {
    "Gamer Identity": "게임 이해도",
    "Field Exp": "현장 경험",
    "Doc": "문서·시각화",
    "Global": "글로벌·어학",
    "New Media": "뉴미디어",
    "Comm & Manner": "커뮤니케이션"
  };

  function renderRadarSvg(svgEl, metrics) {
    if (!svgEl) return;
    const cx = 160;
    const cy = 122;
    const maxR = 72;
    const levels = [2, 4, 6, 8, 10];
    const count = metrics.length;

    const pt = (index, value) => {
      const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
      const r = (value / 10) * maxR;
      return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
    };

    let html = "";

    // Grid polygons (refined dark graphite theme)
    levels.forEach((lvl) => {
      const pts = metrics.map((_, i) => pt(i, lvl).map((n) => n.toFixed(1)).join(",")).join(" ");
      html += `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,${lvl === 10 ? 0.16 : 0.08})" stroke-width="1" />`;
    });

    // Axis lines
    metrics.forEach((_, i) => {
      const [x, y] = pt(i, 10);
      html += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />`;
    });

    // Data polygon (Refined Signal Gold translucent fill + crisp stroke)
    const dataPts = metrics.map((m, i) => pt(i, m.val).map((n) => n.toFixed(1)).join(",")).join(" ");
    html += `<polygon points="${dataPts}" fill="rgba(245, 208, 0, 0.22)" stroke="#f5d000" stroke-width="1.8" />`;

    // Data points & Labels
    metrics.forEach((m, i) => {
      const [dx, dy] = pt(i, m.val);
      html += `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="3.2" fill="#f5d000" stroke="#111214" stroke-width="1.2" />`;

      const [lx, ly] = pt(i, 12.2);
      const anchor = Math.abs(lx - cx) < 12 ? "middle" : lx > cx ? "start" : "end";
      const shortLabel = RADAR_SHORT_LABELS[m.key] || m.label;
      const yOffset = Math.abs(lx - cx) < 12 ? (ly < cy ? -8 : 10) : -2;
      html += `<text x="${lx.toFixed(1)}" y="${(ly + yOffset).toFixed(1)}" text-anchor="${anchor}" font-size="10.2" font-weight="600" fill="#e4e4e7">${shortLabel}</text>`;
      html += `<text x="${lx.toFixed(1)}" y="${(ly + yOffset + 12).toFixed(1)}" text-anchor="${anchor}" font-size="9.5" font-weight="700" fill="#a1a1aa">${m.val}/10</text>`;
    });

    svgEl.innerHTML = html;
  }

  // --------------------------------------------------------------------------
  // 3. Hero Interactive Sample Switcher
  // --------------------------------------------------------------------------
  function renderHeroSample(sampleKey) {
    const s = HERO_SAMPLES[sampleKey];
    if (!s) return;

    document.getElementById("heroSampleTrack").textContent = s.track;
    document.getElementById("heroSampleTitle").textContent = s.title;
    document.getElementById("heroSampleScore").textContent = s.score;
    document.getElementById("heroSampleStatus").textContent = s.status;
    document.getElementById("heroGrowthText").innerHTML = s.growthText;

    renderRadarSvg(document.getElementById("heroRadarSvg"), s.metrics);

    const metricsList = document.getElementById("heroMetricsList");
    metricsList.innerHTML = s.metrics
      .map(
        (m) => `
      <div class="mini-metric-row">
        <div class="mini-metric-top">
          <span>${m.label}</span>
          <span>${m.val}/10</span>
        </div>
        <div class="mini-metric-bar">
          <div class="mini-metric-fill ${m.top ? "is-top" : ""}" style="width: ${m.val * 10}%"></div>
        </div>
      </div>`
      )
      .join("");

    const growthSteps = document.getElementById("heroGrowthSteps");
    growthSteps.innerHTML = s.steps
      .map(
        (st) => `
      <div class="g-step-chip ${st.final ? "is-final" : ""}">
        <span>${st.label}</span>
        <strong>${st.score}</strong>
      </div>`
      )
      .join("");
  }

  document.querySelectorAll(".sample-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".sample-pill").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      renderHeroSample(btn.dataset.sample);
    });
  });

  // --------------------------------------------------------------------------
  // 4. H-INDEX v.5 Interactive Weight & Cutline Explorer
  // --------------------------------------------------------------------------
  let activeTrack = "entry";
  let activeCluster = "A";

  function renderWeightExplorer() {
    const trackData = TRACK_META[activeTrack];
    const clusterData = CLUSTER_WEIGHTS[activeCluster];
    const maxWeight = Math.max(...clusterData.weights);

    const barsEl = document.getElementById("weightBarsContainer");
    barsEl.innerHTML = trackData.metrics
      .map((m, idx) => {
        const w = clusterData.weights[idx];
        const isHigh = w >= maxWeight - 5;
        return `
        <div>
          <div class="w-row-top">
            <span class="w-name">${m.name} <small>${m.sub}</small></span>
            <span class="w-pct">${w}%</span>
          </div>
          <div class="w-bar-track">
            <div class="w-bar-fill ${isHigh ? "" : "is-secondary"}" style="width: ${w * 3}%"></div>
          </div>
        </div>`;
      })
      .join("");

    document.getElementById("formulaEquation").textContent = trackData.formula;
    const commonBar = document.getElementById("splitCommonBar");
    const jobBar = document.getElementById("splitJobBar");
    commonBar.style.width = `${trackData.commonPct}%`;
    commonBar.textContent = `공통 ${trackData.commonPct}%`;
    jobBar.style.width = `${trackData.jobPct}%`;
    jobBar.textContent = `직무 특화 ${trackData.jobPct}%`;

    document.getElementById("cutlineList").innerHTML = trackData.cutlines
      .map(
        (c) => `
      <li>
        <span class="cutline-score">${c.score}</span>
        <span class="cutline-msg">${c.msg}</span>
      </li>`
      )
      .join("");
  }

  document.querySelectorAll(".track-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".track-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeTrack = btn.dataset.track;
      renderWeightExplorer();
    });
  });

  document.querySelectorAll(".cluster-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cluster-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCluster = btn.dataset.cluster;
      renderWeightExplorer();
    });
  });

  // --------------------------------------------------------------------------
  // 5. Interactive 10-Chapter Report Preview
  // --------------------------------------------------------------------------
  const PREVIEW_CHAPTERS = {
    ch1: `
      <div class="pdf-page-header">
        <div class="pdf-ch-badge"><span>01</span> 6대 역량 지표 & 키워드 매칭률</div>
        <span class="pdf-meta">한타지지 커리어 리포트 · p.03–05</span>
      </div>
      <div class="pdf-two-col">
        <div>
          <div class="pdf-box" style="margin-bottom: 16px;">
            <h4 class="pdf-box-title">키워드 매칭률 (직무 키워드 DB 대조)</h4>
            <div class="donut-row">
              <div class="donut-stat">
                <div class="donut-ring" style="background: conic-gradient(#111111 0% 40%, #e4e4de 40% 100%);">
                  <div class="donut-inner">40%</div>
                </div>
                <div>
                  <strong>Must-have 필수 요건</strong>
                  <div style="font-size:0.78rem; color:#6b6b64;">프로팀 마케팅 필수 키워드 충족률</div>
                </div>
              </div>
              <div class="donut-stat">
                <div class="donut-ring" style="background: conic-gradient(#ca9a04 0% 15%, #e4e4e7 15% 100%);">
                  <div class="donut-inner">15%</div>
                </div>
                <div>
                  <strong>High-score 고득점</strong>
                  <div style="font-size:0.78rem; color:#6b6b64;">합격 가산 핵심 역량 증빙률</div>
                </div>
              </div>
            </div>
            <p style="margin:0; font-size:0.84rem; color:#4a4a47;">
              지원자가 제출한 이력서 텍스트와 H-INDEX v.5 직무 키워드 DB를 대조하여, 채용담당자가 가장 먼저 확인하는 누락 키워드를 정밀 추출합니다.
            </p>
          </div>
          <div class="pdf-box">
            <h4 class="pdf-box-title">공통 6대 + 직무 특화 3대 지표 진단</h4>
            <p style="margin:0 0 8px; font-size:0.86rem;"><strong>게임 이해도 6/10</strong> · <strong>실무 현장 경험 7/10</strong> · <strong>문서 기획 6/10</strong></p>
            <p style="margin:0; font-size:0.84rem; color:#4a4a47;">
              종목 변경 판단과 130명 규모 서버 운영은 강한 근거이지만, 플레이 시간·티어·성과 숫자가 서류에 빠져 보수적으로 산정되었습니다.
            </p>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:14px;">
          <div class="pdf-box">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <strong>데이터 기반 팬 분석 · 바이럴 마케팅</strong>
              <span style="font-family:var(--font-mono); font-weight:800;">5/10</span>
            </div>
            <p style="margin:0 0 8px; font-size:0.84rem; color:#4a4a47;">
              이벤트는 열어 봤습니다. 숫자로 분석한 근거는 서류에 없습니다. 마케팅 신입 서류의 첫 질문은 “그래서 몇 명이 반응했나”입니다.
            </p>
            <div style="margin-bottom:6px; font-size:0.8rem;">
              <span class="diag-tag-missing">서류 미기재</span> 보유 채널 도달·참여 수치 (내용 보완만으로 즉시 점수 상승)
            </div>
            <div style="font-size:0.8rem;">
              <span class="diag-tag-gap">경험 공백</span> 팬 설문·유료 광고 집행 (신규 결과물 확보 필요)
            </div>
            <div class="action-quote">→ 보유 채널의 한 달 치 도달·참여 데이터를 표로 정리하고, 참여자 설문 결과를 차트로 붙이십시오.</div>
          </div>
        </div>
      </div>
    `,
    ch2: `
      <div class="pdf-page-header">
        <div class="pdf-ch-badge"><span>02–03</span> SWOT·TOWS 전략 & 산업군 매칭 지수</div>
        <span class="pdf-meta">Hanta.gg Career Report · p.06–07</span>
      </div>
      <div class="pdf-two-col">
        <div>
          <table class="swot-table">
            <thead>
              <tr><th style="width:28%;">TOWS 전략</th><th>구체적 실행 전략 및 타겟팅</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>SO (공격적 선점)</strong><br/><span style="font-size:0.75rem;color:#6b6b64;">강점 + 기회</span></td>
                <td>매체·플랫폼의 자체 이스포츠 콘텐츠 제작·마케팅 자리를 1차 타겟으로 잡고, 프로필 최상단에 대표 성과 숫자 3개를 배치하십시오.</td>
              </tr>
              <tr>
                <td><strong>ST (정면 돌파)</strong><br/><span style="font-size:0.75rem;color:#6b6b64;">강점 + 위협</span></td>
                <td>인플루언서·경력자와 ‘감’으로 싸우지 말고, 직접 기획·운영한 리그 구조와 문서 증빙으로 실무 즉시 투입 가능성을 증명하십시오.</td>
              </tr>
              <tr>
                <td><strong>WO (약점 보완)</strong><br/><span style="font-size:0.75rem;color:#6b6b64;">약점 + 기회</span></td>
                <td>1개월 내 보유 채널 인사이트 수치화 + 지망 구단 2주 커뮤니티 모니터링 리포트를 제작해 포트폴리오에 QR로 연결하십시오.</td>
              </tr>
              <tr>
                <td><strong>WT (리스크 방어)</strong><br/><span style="font-size:0.75rem;color:#6b6b64;">약점 + 위협</span></td>
                <td>눈금 없는 추상 차트와 비연관 경력 나열을 제거하고, 모든 경력을 이스포츠 직무 언어로 재정렬하십시오.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div>
          <div class="pdf-box" style="margin-bottom:14px;">
            <h4 class="pdf-box-title">Industry Fit — 5대 산업군 매칭 지수</h4>
            <div class="industry-bars">
              <div class="ind-bar-item"><span class="ind-pct">45%</span><div class="ind-col" style="height:45%;"></div><span class="ind-name">종목사</span></div>
              <div class="ind-bar-item"><span class="ind-pct">72%</span><div class="ind-col is-highlight" style="height:72%;"></div><span class="ind-name">프로팀</span></div>
              <div class="ind-bar-item"><span class="ind-pct">64%</span><div class="ind-col is-highlight" style="height:64%;"></div><span class="ind-name">플랫폼</span></div>
              <div class="ind-bar-item"><span class="ind-pct">60%</span><div class="ind-col" style="height:60%;"></div><span class="ind-name">대행·미디어</span></div>
              <div class="ind-bar-item"><span class="ind-pct">50%</span><div class="ind-col" style="height:50%;"></div><span class="ind-name">공공·교육</span></div>
            </div>
          </div>
          <div class="pdf-box">
            <p style="margin:0 0 8px; font-size:0.88rem;"><strong>1순위 직무 · 프로팀 — 팬덤 마케팅 & 커뮤니티 운영</strong><br/><span style="color:#4a4a47; font-size:0.82rem;">리그 설계·디스코드 130명 운영과 숏폼 최우수상 이력이 구단 팬 경험 마케터 요건과 가장 높은 정합성을 보입니다.</span></p>
            <p style="margin:0; font-size:0.88rem;"><strong>2순위 직무 · 대행사 — 오프라인 이벤트·리그 운영</strong><br/><span style="color:#4a4a47; font-size:0.82rem;">현장 부스 3건 및 대회 규정 설계 경험을 예산표·결과보고서 실물로 연결하면 즉시 지원 가능합니다.</span></p>
          </div>
        </div>
      </div>
    `,
    ch3: `
      <div class="pdf-page-header">
        <div class="pdf-ch-badge"><span>04–05</span> 역량 성장 시뮬레이션 & 타겟 기업 큐레이션</div>
        <span class="pdf-meta">한타지지 커리어 리포트 · p.08–10</span>
      </div>
      <div class="pdf-two-col">
        <div>
          <div class="pdf-box" style="margin-bottom:14px;">
            <h4 class="pdf-box-title">역량 성장 시뮬레이션 (단계별 보완 효과)</h4>
            <svg viewBox="0 0 420 155" style="width:100%; height:auto; display:block;" aria-label="성장 시뮬레이션 차트">
              <line x1="35" y1="25" x2="395" y2="25" stroke="#e4e4de" stroke-width="1"/>
              <line x1="35" y1="60" x2="395" y2="60" stroke="#e4e4de" stroke-width="1"/>
              <line x1="35" y1="95" x2="395" y2="95" stroke="#e4e4de" stroke-width="1"/>
              <line x1="35" y1="128" x2="395" y2="128" stroke="#111111" stroke-width="1.2"/>
              <polyline points="75,112 175,86 275,60 365,36" fill="none" stroke="#111111" stroke-width="3"/>
              <circle cx="75" cy="112" r="5.5" fill="#111111"/>
              <circle cx="175" cy="86" r="5.5" fill="#111111"/>
              <circle cx="275" cy="60" r="5.5" fill="#111111"/>
              <circle cx="365" cy="36" r="6.5" fill="#f5d000" stroke="#111214" stroke-width="2"/>
              <text x="75" y="100" text-anchor="middle" font-size="11" font-weight="800">47.8</text>
              <text x="175" y="74" text-anchor="middle" font-size="11" font-weight="800">54.0</text>
              <text x="275" y="48" text-anchor="middle" font-size="11" font-weight="800">59.1</text>
              <text x="365" y="22" text-anchor="middle" font-size="12" font-weight="800">62.8</text>
              <text x="75" y="145" text-anchor="middle" font-size="11" font-weight="700" fill="#555">Now</text>
              <text x="175" y="145" text-anchor="middle" font-size="11" font-weight="700" fill="#555">Step 1</text>
              <text x="275" y="145" text-anchor="middle" font-size="11" font-weight="700" fill="#555">Step 2</text>
              <text x="365" y="145" text-anchor="middle" font-size="11" font-weight="800" fill="#111">Step 3</text>
            </svg>
            <p style="margin:8px 0 0; font-size:0.82rem; color:#4a4a47;">
              <strong>Step 1 (서류 미기재 보완)</strong>만으로 즉시 +6.2점, <strong>Step 2–3 (핵심 결과물·어학 보완)</strong> 완료 시 +15.0점 상승하는 경로를 수치로 검증합니다.
            </p>
          </div>
        </div>
        <div>
          <div class="target-company-card">
            <div style="margin-bottom:6px;"><span class="fit-pill fit-best">매우 적합</span> <strong>인벤 · 데일리e스포츠</strong> <span style="font-size:0.78rem;color:#767671;">(전문 미디어)</span></div>
            <p style="margin:0; font-size:0.82rem; color:#4a4a47;"><strong>공략 팁:</strong> 지원서에 직접 쓴 경기 프리뷰 원고와 그 원고로 진행한 1분 영상을 세트로 첨부해 ‘원고와 진행이 모두 되는 인재’임을 입증하십시오.</p>
          </div>
          <div class="target-company-card">
            <div style="margin-bottom:6px;"><span class="fit-pill fit-good">적합</span> <strong>SOOP</strong> <span style="font-size:0.78rem;color:#767671;">(플랫폼)</span></div>
            <p style="margin:0; font-size:0.82rem; color:#4a4a47;"><strong>공략 팁:</strong> 실시간 채팅에 반응하는 30초 진행 클립을 쇼릴에 배치하십시오. 플랫폼 방송은 시청자와 주고받는 호흡을 최우선으로 봅니다.</p>
          </div>
          <div class="target-company-card" style="margin-bottom:0;">
            <div style="margin-bottom:6px;"><span class="fit-pill fit-strat">전략권</span> <strong>라우드 코퍼레이션</strong> <span style="font-size:0.78rem;color:#767671;">(대행사·제작사)</span></div>
            <p style="margin:0; font-size:0.82rem; color:#4a4a47;"><strong>공략 팁:</strong> VIP 의전 경력과 스폰서 브랜드명을 정확히 읽는 30초 오프닝 쇼릴을 첫 장면에 두어 대형 오프라인 행사 신뢰도를 확보하십시오.</p>
          </div>
        </div>
      </div>
    `,
    ch4: `
      <div class="pdf-page-header">
        <div class="pdf-ch-badge"><span>06–07</span> 이력서 킬러 문구 엔지니어링 & 전문가 컨설팅</div>
        <span class="pdf-meta">Hanta.gg Career Report · p.11–12</span>
      </div>
      <table class="ba-table" style="margin-bottom:18px;">
        <thead>
          <tr><th style="width:24%;">Before (제출 원문)</th><th style="width:46%;">After (STAR 재작성)</th><th style="width:30%;">개선 포인트 & 채용 키워드</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>“영상 주제 기획 및 대본 작성”</td>
            <td>SGA E스포츠 유튜브 채널에서 1년간 주 ○회 콘텐츠 주제를 직접 기획·대본 작성·진행해 총 ○편을 제작했고, 대표 영상은 조회수 ○회를 기록했습니다.</td>
            <td>① 업무 나열 → 편수·조회수 삽입<br/>② 콘텐츠 기획, 원고 작성, 진행</td>
          </tr>
          <tr>
            <td>“LOL, 발로란트 등 게임 홍보”</td>
            <td>라이엇아케이드 ICN에서 프로모터 매니저로 4개월간 프로모터 ○명을 리드하며 일평균 방문객 ○명 응대 및 VIP 의전 현장을 운영했습니다.</td>
            <td>① 직함만 기재 → 리드 인원·규모 명시<br/>② 종목사 프로모션, 현장 운영, 팀 리드</td>
          </tr>
          <tr>
            <td>“취미: 온라인 게임, 경기 관람”</td>
            <td>주력 종목(LoL 최고 ○티어, 누적 ○시간)을 플레이하며 매주 LCK를 시청하고, 경기마다 진행 멘트·메타 관전 포인트를 아카이빙합니다.</td>
            <td>① 막연한 취미 → 종목·티어·습관 구체화<br/>② 게임 이해도, 리그 이해</td>
          </tr>
        </tbody>
      </table>
      <div class="pdf-box">
        <h4 class="pdf-box-title">면접관의 공격 지점 (Red Flag) 선제 방어 스크립트</h4>
        <p style="margin:0; font-size:0.84rem; color:#4a4a47;">
          <strong>Q. “비이스포츠 경력 공백 기간에는 무엇을 하셨나요?”</strong><br/>
          → 공백을 숨기지 말고 ‘기업 임원 의전과 사내 스피치 강의로 스폰서 행사 진행 매너를 검증한 기간’으로 재정의하고, 최근 제작한 30초 오프닝 쇼릴로 즉각 증명하는 답변 뼈대를 제공합니다.
        </p>
      </div>
    `,
    ch5: `
      <div class="pdf-page-header">
        <div class="pdf-ch-badge"><span>08–10</span> 10-Slide 포트폴리오 · 3개월 로드맵 · D-1 Action</div>
        <span class="pdf-meta">Hanta.gg Career Report · p.13–15</span>
      </div>
      <div class="slides-grid-preview">
        <div class="slide-mini"><strong>SLIDE 01</strong><h5>표지 · 한 줄 포지셔닝</h5>숫자 3개 + 쇼릴 QR</div>
        <div class="slide-mini"><strong>SLIDE 02</strong><h5>6대 역량 진단 요약</h5>핵심 지표 레이더 시각화</div>
        <div class="slide-mini"><strong>SLIDE 03</strong><h5>대표 쇼릴·결과물</h5>핵심 3종 링크·캡처</div>
        <div class="slide-mini"><strong>SLIDE 04–06</strong><h5>핵심 경력 3장</h5>강점 지표 집중 배정</div>
        <div class="slide-mini"><strong>SLIDE 07–10</strong><h5>약점 보완·로드맵</h5>큐카드·전적·입사 후 1년</div>
      </div>
      <div class="roadmap-3col">
        <div class="roadmap-col">
          <div class="roadmap-col-head"><strong>Month 1</strong><span>약점 소거 · 서류 미기재 보완</span></div>
          <ul>
            <li>기존 활동의 편수·조회수·참가자 수 전수 기재</li>
            <li>06장 STAR After 문구로 이력서 즉시 교체</li>
            <li>대표 결과물 링크·QR 프로필 최상단 배치</li>
          </ul>
        </div>
        <div class="roadmap-col">
          <div class="roadmap-col-head"><strong>Month 2</strong><span>자산화 · 직무 실물 확보</span></div>
          <ul>
            <li>주력 종목 플레이 기록·전적 링크 정리</li>
            <li>지망 기업 톤앤매너 기반 실무 샘플 1건 제작</li>
            <li>아마추어·대학 대회 현장 기록 및 데이터 아카이빙</li>
          </ul>
        </div>
        <div class="roadmap-col">
          <div class="roadmap-col-head"><strong>Month 3</strong><span>실전 공략 · 목표 점수 도달</span></div>
          <ul>
            <li>어학 말하기 성적 확보 및 10-Slide 포폴 완성</li>
            <li>큐레이션된 1·2순위 타겟 기업 집중 지원</li>
            <li>Red Flag 예상 질문·30초 즉석 과제 리허설</li>
          </ul>
        </div>
      </div>
      <div class="d1-list">
        <div class="d1-item"><span class="d1-num">D-1 #01</span><div><strong>대표 결과물 링크 1개를 이력서 맨 위에 넣으십시오.</strong> — 새로 찍지 않아도 됩니다. 이미 있는 실물 1개가 긴 설명보다 강합니다.</div></div>
        <div class="d1-item"><span class="d1-num">D-1 #02</span><div><strong>핵심 경력에 숫자 2개를 적으십시오.</strong> — 진행 편수와 조회수·참가자 수가 들어가야 경력의 크기가 읽힙니다.</div></div>
      </div>
    `
  };

  function renderPreviewChapter(chKey) {
    const stage = document.getElementById("previewStage");
    if (stage && PREVIEW_CHAPTERS[chKey]) {
      stage.innerHTML = PREVIEW_CHAPTERS[chKey];
    }
  }

  document.querySelectorAll(".preview-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".preview-tab").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      renderPreviewChapter(btn.dataset.chapter);
    });
  });

  // --------------------------------------------------------------------------
  // 6. Employers DB is now presented as a compact 5-sector summary in HTML
  // --------------------------------------------------------------------------

  // --------------------------------------------------------------------------
  // 7. Pricing Card -> Sync to Application Form
  // --------------------------------------------------------------------------
  document.querySelectorAll(".plan-select-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const plan = btn.dataset.plan;
      if (!plan || !PLAN_INFO[plan]) return;
      const radio = document.querySelector(`input[name="plan"][value="${plan}"]`);
      if (radio) {
        radio.checked = true;
        updateLiveSummary();
      }
      goToStep(1);
      document.getElementById("apply").scrollIntoView({ behavior: "smooth" });
      showToast(`${PLAN_INFO[plan].name} 플랜이 선택되었습니다.`);
    });
  });

  // --------------------------------------------------------------------------
  // 8. Multi-Step Application Form Wizard
  // --------------------------------------------------------------------------
  let currentStep = 1;
  const selectedCompanies = new Set();
  const uploadedFiles = {
    resume: null,
    portfolio: null
  };

  // Render quick-pick target company chips
  const targetChipsContainer = document.getElementById("targetCompanyChips");
  targetChipsContainer.innerHTML = QUICK_PICK_COMPANIES.map(
    (name) => `<button type="button" class="company-pick-btn" data-company="${name}">${name}</button>`
  ).join("");

  targetChipsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".company-pick-btn");
    if (!btn) return;
    const company = btn.dataset.company;
    if (selectedCompanies.has(company)) {
      selectedCompanies.delete(company);
      btn.classList.remove("selected");
    } else {
      if (selectedCompanies.size >= 3) {
        showToast("목표 기업은 최대 3곳까지 선택할 수 있습니다.");
        return;
      }
      selectedCompanies.add(company);
      btn.classList.add("selected");
    }
    updateLiveSummary();
  });

  // File Upload Handlers (Resume & Portfolio)
  function setupDropzone(dropzoneId, inputId, listId, key, maxMB) {
    const dz = document.getElementById(dropzoneId);
    const input = document.getElementById(inputId);
    const list = document.getElementById(listId);

    const handleFile = (file) => {
      if (!file) return;
      if (file.size > maxMB * 1024 * 1024) {
        showToast(`파일 크기는 최대 ${maxMB}MB까지 업로드할 수 있습니다.`);
        return;
      }
      uploadedFiles[key] = {
        fileObj: file,
        name: file.name,
        size: file.size,
        sizeText: file.size < 1024 * 1024
          ? `${(file.size / 1024).toFixed(1)} KB`
          : `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      };
      renderFileList(list, key);
      if (key === "resume") document.getElementById("err-resume").textContent = "";
      updateLiveSummary();
    };

    dz.addEventListener("click", () => input.click());
    input.addEventListener("change", () => handleFile(input.files[0]));

    dz.addEventListener("dragover", (e) => {
      e.preventDefault();
      dz.classList.add("is-dragover");
    });
    dz.addEventListener("dragleave", () => dz.classList.remove("is-dragover"));
    dz.addEventListener("drop", (e) => {
      e.preventDefault();
      dz.classList.remove("is-dragover");
      if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
    });
  }

  function renderFileList(listEl, key) {
    const file = uploadedFiles[key];
    if (!file) {
      listEl.innerHTML = "";
      return;
    }
    listEl.innerHTML = `
      <div class="file-chip">
        <div class="file-chip-meta">
          <span class="file-chip-name">${escapeHtml(file.name)}</span>
          <span class="file-chip-size">${file.sizeText}</span>
        </div>
        <button type="button" class="file-remove-btn" data-remove-file="${key}">삭제</button>
      </div>`;

    listEl.querySelector("[data-remove-file]").addEventListener("click", () => {
      uploadedFiles[key] = null;
      document.getElementById(key === "resume" ? "resumeFile" : "portfolioFile").value = "";
      renderFileList(listEl, key);
      updateLiveSummary();
    });
  }

  setupDropzone("resumeDropzone", "resumeFile", "resumeFileList", "resume", 20);
  setupDropzone("portfolioDropzone", "portfolioFile", "portfolioFileList", "portfolio", 50);

  // Live Sidebar Summary Updater
  function getFormDataSnapshot() {
    const plan = document.querySelector('input[name="plan"]:checked')?.value || "premium";
    const track = document.querySelector('input[name="track"]:checked')?.value || "Entry";
    const industries = Array.from(document.querySelectorAll('input[name="industries"]:checked')).map((el) => el.value);
    const selfChecks = Array.from(document.querySelectorAll('input[name="selfCheck"]:checked')).map((el) => el.value);
    const customCo = document.getElementById("customTargetCompanies").value.trim();
    const companies = [...selectedCompanies];
    if (customCo) companies.push(customCo);

    return {
      plan,
      planLabel: PLAN_INFO[plan].name,
      planPrice: PLAN_INFO[plan].price,
      name: document.getElementById("applicantName").value.trim(),
      phone: document.getElementById("applicantPhone").value.trim(),
      email: document.getElementById("applicantEmail").value.trim(),
      cafeNickname: document.getElementById("cafeNickname").value.trim(),
      track,
      industries,
      primaryCluster: document.getElementById("primaryCluster").value,
      targetRoleDetail: document.getElementById("targetRoleDetail").value.trim(),
      targetCompanies: companies,
      mainGame: document.getElementById("mainGame").value.trim(),
      gameProfile: document.getElementById("gameProfile").value.trim(),
      resumeFile: uploadedFiles.resume ? `${uploadedFiles.resume.name} (${uploadedFiles.resume.sizeText})` : "",
      portfolioFile: uploadedFiles.portfolio ? `${uploadedFiles.portfolio.name} (${uploadedFiles.portfolio.sizeText})` : "",
      portfolioUrl: document.getElementById("portfolioUrl").value.trim(),
      selfChecks,
      concerns: document.getElementById("concerns").value.trim()
    };
  }

  function updateLiveSummary() {
    const data = getFormDataSnapshot();
    const planObj = PLAN_INFO[data.plan];

    document.getElementById("sidePlanName").textContent = planObj.name;
    document.getElementById("sidePlanPrice").textContent = planObj.price;
    document.getElementById("sidePlanNote").textContent = planObj.note;
    document.getElementById("sideTrack").textContent =
      data.track === "Entry" ? "Entry 트랙 (공통 60% · 직무 40%)" : "Pro 트랙 (공통 30% · 직무 70%)";
    document.getElementById("sideIndustries").textContent = data.industries.length ? data.industries.join(", ") : "미선택";
    document.getElementById("sideCluster").textContent = data.primaryCluster || "미선택";

    const fileParts = [];
    if (uploadedFiles.resume) fileParts.push(`이력서 1건`);
    if (uploadedFiles.portfolio) fileParts.push(`포폴 1건`);
    if (data.portfolioUrl) fileParts.push(`링크 첨부`);
    document.getElementById("sideFiles").textContent = fileParts.length ? fileParts.join(" · ") : "이력서 미첨부";

    document.getElementById("sideIncludesList").innerHTML = planObj.includes.map((item) => `<li>${item}</li>`).join("");
  }

  document.getElementById("careerApplicationForm").addEventListener("change", updateLiveSummary);
  document.getElementById("portfolioUrl").addEventListener("input", updateLiveSummary);

  // Step Navigation & Validation
  function clearStepErrors() {
    document.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
  }

  function validateStep(step) {
    clearStepErrors();
    let valid = true;

    if (step === 1) {
      const name = document.getElementById("applicantName").value.trim();
      const phone = document.getElementById("applicantPhone").value.trim();
      const email = document.getElementById("applicantEmail").value.trim();

      if (!name) {
        document.getElementById("err-name").textContent = "성함을 입력해 주세요.";
        valid = false;
      }
      if (!/^[0-9\-+\s]{9,16}$/.test(phone)) {
        document.getElementById("err-phone").textContent = "올바른 연락처(예: 010-1234-5678)를 입력해 주세요.";
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        document.getElementById("err-email").textContent = "리포트를 수령할 올바른 이메일 주소를 입력해 주세요.";
        valid = false;
      }
    }

    if (step === 2) {
      const industries = document.querySelectorAll('input[name="industries"]:checked');
      const cluster = document.getElementById("primaryCluster").value;
      const role = document.getElementById("targetRoleDetail").value.trim();

      if (!industries.length) {
        document.getElementById("err-industries").textContent = "희망 산업군을 1개 이상 선택해 주세요.";
        valid = false;
      }
      if (!cluster) {
        document.getElementById("err-primaryCluster").textContent = "1순위 희망 직무 클러스터를 선택해 주세요.";
        valid = false;
      }
      if (!role) {
        document.getElementById("err-targetRoleDetail").textContent = "세부 희망 직무를 입력해 주세요.";
        valid = false;
      }
    }

    if (step === 3) {
      if (!uploadedFiles.resume) {
        document.getElementById("err-resume").textContent = "진단을 위해 이력서 또는 자기소개서 파일을 1개 업로드해 주세요.";
        valid = false;
      }
    }

    if (step === 4) {
      const privacy = document.getElementById("agreePrivacy").checked;
      const principle = document.getElementById("agreePrinciple").checked;
      if (!privacy || !principle) {
        document.getElementById("err-consent").textContent = "필수 동의 항목 2가지를 모두 체크해 주세요.";
        valid = false;
      }
    }

    return valid;
  }

  function renderFinalReview() {
    const d = getFormDataSnapshot();
    const rows = [
      ["선택 플랜", `${d.planLabel} (${d.planPrice})`],
      ["신청자", `${d.name} · ${d.phone}`],
      ["리포트 수령 이메일", d.email],
      ["평가 트랙", `${d.track} 트랙`],
      ["희망 산업군", d.industries.join(", ") || "—"],
      ["1순위 직무 클러스터", d.primaryCluster || "—"],
      ["세부 희망 직무", d.targetRoleDetail || "—"],
      ["목표 기업·기관", d.targetCompanies.length ? d.targetCompanies.join(", ") : "리포트에서 추천받기"],
      ["주력 게임 / 전적", [d.mainGame, d.gameProfile].filter(Boolean).join(" · ") || "미기재"],
      ["제출 서류", [d.resumeFile, d.portfolioFile, d.portfolioUrl].filter(Boolean).join(" / ") || "—"]
    ];

    document.getElementById("finalReviewSummary").innerHTML = rows
      .map(
        ([k, v]) => `
      <div class="review-kv">
        <dt>${k}</dt>
        <dd>${escapeHtml(v)}</dd>
      </div>`
      )
      .join("");
  }

  function goToStep(step) {
    currentStep = step;

    document.querySelectorAll(".wizard-panel").forEach((p) => {
      p.classList.toggle("active", Number(p.dataset.step) === step);
    });

    document.querySelectorAll(".step-dot").forEach((dot) => {
      const s = Number(dot.dataset.gotoStep);
      dot.classList.toggle("active", s === step);
      dot.classList.toggle("completed", s < step);
    });

    document.getElementById("prevStepBtn").hidden = step === 1;
    document.getElementById("nextStepBtn").hidden = step === 4;
    document.getElementById("submitAppBtn").hidden = step !== 4;

    if (step === 4) {
      renderFinalReview();
    }
    updateLiveSummary();
  }

  document.getElementById("nextStepBtn").addEventListener("click", () => {
    if (validateStep(currentStep)) {
      goToStep(Math.min(4, currentStep + 1));
    }
  });

  document.getElementById("prevStepBtn").addEventListener("click", () => {
    goToStep(Math.max(1, currentStep - 1));
  });

  document.querySelectorAll(".step-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      const target = Number(dot.dataset.gotoStep);
      if (target < currentStep) {
        goToStep(target);
      } else if (target === currentStep + 1 && validateStep(currentStep)) {
        goToStep(target);
      }
    });
  });

  // Form Submission & LocalStorage Persistence
  let lastSubmittedRecord = null;

  function loadApplications() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveApplication(record) {
    const list = loadApplications();
    list.unshift(record);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    refreshLookupBadge();
  }

  function refreshLookupBadge() {
    const list = loadApplications();
    const badge = document.getElementById("lookupCountBadge");
    if (list.length > 0) {
      badge.textContent = String(list.length);
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
  }

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || "");
        const commaIdx = result.indexOf(",");
        resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      };
      reader.onerror = () => reject(new Error("파일을 읽지 못했습니다."));
      reader.readAsDataURL(file);
    });
  }

  document.getElementById("careerApplicationForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateStep(4)) return;

    const submitBtn = document.getElementById("submitAppBtn");
    const origBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "접수 처리 중...";

    const snapshot = getFormDataSnapshot();
    const payload = { ...snapshot };

    try {
      if (uploadedFiles.resume?.fileObj) {
        payload.resumeUpload = {
          name: uploadedFiles.resume.name,
          dataBase64: await fileToBase64(uploadedFiles.resume.fileObj)
        };
      }
      if (uploadedFiles.portfolio?.fileObj) {
        payload.portfolioUpload = {
          name: uploadedFiles.portfolio.name,
          dataBase64: await fileToBase64(uploadedFiles.portfolio.fileObj)
        };
      }
    } catch {
      // Proceed with metadata if file read fails
    }

    let record = null;
    let guidance = null;
    let autoEvents = [];

    const apiBase = (window.HANTAGG_CONFIG && window.HANTAGG_CONFIG.API_BASE || "").trim();

    try {
      let res;
      if (apiBase) {
        res = await fetch(apiBase, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action: "createApplication", ...payload })
        });
      } else {
        res = await fetch("/api/applications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }
      if (res.ok) {
        const data = await res.json();
        if (data.ok !== false && data.application) {
          record = data.application;
          guidance = data.guidance;
          autoEvents = data.autoEvents || [];
        }
      }
    } catch {
      // Fallback to local-only mode if GAS URL not yet configured
    }

    if (!record) {
      const now = new Date();
      const codeNum = Math.floor(1000 + Math.random() * 9000);
      const bank = (window.HANTAGG_CONFIG && window.HANTAGG_CONFIG.DEFAULT_BANK) || {
        bankName: "카카오뱅크",
        bankAccount: "3333-31-5173303",
        bankHolder: "안의찬(한타지지)"
      };
      record = {
        id: `HTG-2026-${codeNum}`,
        submittedAt: now.toLocaleString("ko-KR"),
        statusCode: "PAYMENT_PENDING",
        status: "결제·입금 안내 발송",
        estimatedDelivery: "영업일 2~3일 이내",
        ...snapshot
      };
      guidance = {
        nextSteps: [
          `안내된 계좌(${bank.bankName} ${bank.bankAccount}, 예금주 ${bank.bankHolder})로 ${record.planPrice}을 입금해 주세요.`,
          `입금자명은 성함('${record.name}') 또는 접수번호 끝 4자리(${record.id.slice(-4)})로 입력해 주세요.`,
          `입금 확인 즉시 H-INDEX v.5 분석에 착수하여 영업일 2~3일 이내에 ${record.email}로 PDF 리포트를 발송합니다.`,
          `상단 [신청 조회]에서 접수 번호(${record.id})로 진행 상태를 확인하실 수 있습니다.`
        ]
      };
    }

    saveApplication(record);
    lastSubmittedRecord = record;

    submitBtn.disabled = false;
    submitBtn.textContent = origBtnText;

    // Show Success Panel
    document.getElementById("careerApplicationForm").hidden = true;
    document.querySelector(".wizard-stepper").hidden = true;
    const successPanel = document.getElementById("applicationSuccessPanel");
    successPanel.hidden = false;

    document.getElementById("receiptCode").textContent = record.id;
    document.getElementById("receiptEmail").textContent = record.email;
    document.getElementById("receiptDetails").innerHTML = `
      <div class="review-kv"><dt>접수 일시</dt><dd>${escapeHtml(record.submittedAt)}</dd></div>
      <div class="review-kv"><dt>신청 플랜</dt><dd>${escapeHtml(record.planLabel)} (${escapeHtml(record.planPrice)})</dd></div>
      <div class="review-kv"><dt>평가 트랙</dt><dd>${escapeHtml(record.track)} 트랙</dd></div>
      <div class="review-kv"><dt>목표 직무</dt><dd>${escapeHtml(record.targetRoleDetail)}</dd></div>
      <div class="review-kv"><dt>제출 이력서</dt><dd>${escapeHtml(record.resumeFile)}</dd></div>
      <div class="review-kv"><dt>진행 상태 · 발송 예정</dt><dd>${escapeHtml(record.status)} (${escapeHtml(record.estimatedDelivery || "영업일 2~3일")})</dd></div>
    `;

    // Render tailored post-submission guidance card
    const ngCard = document.getElementById("nextGuidanceCard");
    const ngList = document.getElementById("nextGuidanceList");
    const autoBox = document.getElementById("autoNotifyStatus");
    if (guidance?.nextSteps?.length) {
      ngList.innerHTML = guidance.nextSteps.map((st) => `<li>${escapeHtml(st)}</li>`).join("");
      ngCard.hidden = false;
    } else {
      ngCard.hidden = true;
    }

    if (autoEvents.length) {
      autoBox.textContent = autoEvents.map((ev) => `${ev.channel}: ${ev.detail}`).join(" · ");
      autoBox.hidden = false;
    } else {
      autoBox.hidden = true;
    }

    showToast(`신청 완료! 접수 번호 ${record.id}`);
  });

  document.getElementById("downloadReceiptBtn").addEventListener("click", () => {
    if (!lastSubmittedRecord) return;
    const blob = new Blob([JSON.stringify(lastSubmittedRecord, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lastSubmittedRecord.id}_hantagg_career_report.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("resetFormBtn").addEventListener("click", () => {
    document.getElementById("careerApplicationForm").reset();
    selectedCompanies.clear();
    document.querySelectorAll(".company-pick-btn").forEach((b) => b.classList.remove("selected"));
    uploadedFiles.resume = null;
    uploadedFiles.portfolio = null;
    document.getElementById("resumeFileList").innerHTML = "";
    document.getElementById("portfolioFileList").innerHTML = "";

    document.getElementById("applicationSuccessPanel").hidden = true;
    document.getElementById("careerApplicationForm").hidden = false;
    document.querySelector(".wizard-stepper").hidden = false;
    goToStep(1);
  });

  // --------------------------------------------------------------------------
  // 9. Lookup Modal (Real-Time Server Status Stepper + Local History & CSV)
  // --------------------------------------------------------------------------
  const lookupModal = document.getElementById("lookupModal");

  function renderStatusStepper(stepNum) {
    const labels = ["1. 접수 완료", "2. 결제·확인", "3. H-INDEX 분석", "4. 리포트 발송"];
    return `<div class="status-stepper">${labels
      .map((lbl, idx) => {
        const s = idx + 1;
        const cls = s < stepNum ? "done" : s === stepNum ? "current" : "";
        return `<div class="st-node ${cls}">${lbl}</div>`;
      })
      .join("")}</div>`;
  }

  function renderStatusCard(app) {
    const step = app.statusMeta?.step || (app.statusCode === "DELIVERED" ? 4 : app.statusCode === "IN_ANALYSIS" ? 3 : app.statusCode === "PAYMENT_PENDING" ? 2 : 1);
    const statusLabel = app.statusMeta?.label || app.status || "접수 완료";
    const statusDesc = app.statusMeta?.desc || "담당자가 신청 내용을 확인 중입니다.";
    const notice = app.latestNotice;

    return `
      <div class="saved-app-card">
        <div class="saved-app-top">
          <span class="mono-code">${escapeHtml(app.id)}</span>
          <span class="yellow-pill-xs">${escapeHtml(statusLabel)}</span>
        </div>
        ${renderStatusStepper(step)}
        <p style="margin:0 0 8px; font-size:0.82rem; font-weight:600; color:#111;">${escapeHtml(statusDesc)}</p>
        <div class="saved-app-meta">
          <div><strong>신청자:</strong> ${escapeHtml(app.name)} (${escapeHtml(app.email)})</div>
          <div><strong>플랜:</strong> ${escapeHtml(app.planLabel)} (${escapeHtml(app.planPrice)})</div>
          <div><strong>트랙·직무:</strong> ${escapeHtml(app.track)} · ${escapeHtml(app.targetRoleDetail)}</div>
          <div><strong>발송 예정:</strong> ${escapeHtml(app.estimatedDelivery || "영업일 2~3일")}</div>
        </div>
        ${
          notice
            ? `<div class="latest-notice-box"><strong>최근 안내 (${escapeHtml(notice.sentAt)} · ${escapeHtml(notice.stage)}):</strong><br/>${escapeHtml(notice.result || notice.preview || "")}</div>`
            : ""
        }
      </div>`;
  }

  async function runLiveLookup(query) {
    const liveEl = document.getElementById("lookupLiveResults");
    if (!query) {
      liveEl.innerHTML = "";
      return;
    }
    liveEl.innerHTML = `<div style="font-size:0.84rem; color:#767671; padding:8px 0 14px;">실시간 진행 현황 조회 중...</div>`;
    const apiBase = (window.HANTAGG_CONFIG && window.HANTAGG_CONFIG.API_BASE || "").trim();
    try {
      const lookupUrl = apiBase
        ? `${apiBase}?action=lookup&q=${encodeURIComponent(query)}`
        : `/api/applications/lookup?q=${encodeURIComponent(query)}`;
      const res = await fetch(lookupUrl);
      if (!res.ok) throw new Error();
      const data = await res.json();
      const matches = data.matches || [];
      if (!matches.length) {
        liveEl.innerHTML = `<div style="font-size:0.84rem; color:#b91c1c; padding:6px 0 14px;">입력하신 접수 번호 또는 이메일과 일치하는 신청 내역이 없습니다.</div>`;
      } else {
        liveEl.innerHTML = `<p style="margin:0 0 8px; font-size:0.78rem; font-weight:800; color:#767671;">실시간 서버 조회 결과 (${matches.length}건)</p>` + matches.map(renderStatusCard).join("");
      }
    } catch {
      const localMatches = loadApplications().filter(
        (a) => a.id.toLowerCase() === query.toLowerCase() || a.email.toLowerCase() === query.toLowerCase()
      );
      liveEl.innerHTML = localMatches.length
        ? localMatches.map(renderStatusCard).join("")
        : `<div style="font-size:0.84rem; color:#b91c1c; padding:6px 0 14px;">일치하는 신청 내역이 없습니다.</div>`;
    }
  }

  async function openLookupModal() {
    const list = loadApplications();
    const localEl = document.getElementById("lookupLocalHistory");
    const liveEl = document.getElementById("lookupLiveResults");
    const inputEl = document.getElementById("lookupQueryInput");

    liveEl.innerHTML = "";
    if (!list.length) {
      inputEl.value = "";
      localEl.innerHTML = `
        <div style="text-align:center; padding:26px 16px; color:#767671;">
          <p style="margin:0 0 6px; font-weight:700; color:#111111;">접수 번호 또는 이메일로 실시간 진행 현황을 조회하세요.</p>
          <p style="margin:0; font-size:0.84rem;">커리어 리포트 신청을 완료하면 여기에서 단계별 진행 상태와 운영자 안내를 바로 확인할 수 있습니다.</p>
        </div>`;
    } else {
      inputEl.value = list[0].id;
      localEl.innerHTML = "";
      await runLiveLookup(list[0].id);
    }

    lookupModal.hidden = false;
  }

  document.getElementById("lookupSearchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = document.getElementById("lookupQueryInput").value.trim();
    runLiveLookup(q);
  });

  function closeLookupModal() {
    lookupModal.hidden = true;
  }

  document.getElementById("openLookupBtn").addEventListener("click", openLookupModal);
  document.getElementById("mobileLookupBtn").addEventListener("click", () => {
    document.getElementById("mobileNav").hidden = true;
    openLookupModal();
  });
  document.getElementById("viewAllAppsBtn").addEventListener("click", openLookupModal);
  document.getElementById("closeLookupBtn").addEventListener("click", closeLookupModal);
  document.getElementById("closeLookupFooterBtn").addEventListener("click", closeLookupModal);
  lookupModal.addEventListener("click", (e) => {
    if (e.target === lookupModal) closeLookupModal();
  });

  document.getElementById("exportAllAppsBtn").addEventListener("click", () => {
    const list = loadApplications();
    if (!list.length) {
      showToast("내보낼 신청 내역이 없습니다.");
      return;
    }
    const headers = ["접수번호", "접수일시", "플랜", "성함", "이메일", "연락처", "트랙", "희망산업군", "직무클러스터", "세부직무", "목표기업", "이력서파일"];
    const csvRows = [
      headers.join(","),
      ...list.map((r) =>
        [
          r.id, r.submittedAt, r.planLabel, r.name, r.email, r.phone, r.track,
          (r.industries || []).join(" / "), r.primaryCluster, r.targetRoleDetail,
          (r.targetCompanies || []).join(" / "), r.resumeFile
        ]
          .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
          .join(",")
      )
    ];
    const bom = "\uFEFF";
    const blob = new Blob([bom + csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hantagg_career_report_applications.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("CSV 파일로 내보냈습니다.");
  });

  // --------------------------------------------------------------------------
  // 10. Mobile Menu & Utilities
  // --------------------------------------------------------------------------
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");

  mobileMenuBtn.addEventListener("click", () => {
    const open = mobileNav.hidden;
    mobileNav.hidden = !open;
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.hidden = true;
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    });
  });

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // --------------------------------------------------------------------------
  // 11. Initial Render
  // --------------------------------------------------------------------------
  renderHeroSample("marketing");
  renderWeightExplorer();
  renderPreviewChapter("ch1");
  updateLiveSummary();
  refreshLookupBadge();
})();
