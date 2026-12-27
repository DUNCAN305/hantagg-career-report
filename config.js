/* ==========================================================================
   Hanta.gg Career Report — Deployment Configuration
   - Local development (server.py): keep API_BASE as ""
   - GitHub Pages + Google Apps Script: paste your deployed Web App URL below
     e.g. "https://script.google.com/macros/s/AKfycb.../exec"
   ========================================================================== */

window.HANTAGG_CONFIG = {
  // Google Apps Script Web App URL (연동 완료)
  API_BASE: "https://script.google.com/macros/s/AKfycby5sV91dAD62_O8Sk2Mlg6HrAVwMAlO47DOLSgODsStLEEvy1_o-nSkkyliIxHIQGU2aA/exec",
  // 배포된 사이트 URL (이메일·알림 링크 표시용)
  SITE_URL: "https://duncan305.github.io/hantagg-career-report",
  // 기본 무통장 입금 계좌 표시용 (서버/시트 설정이 우선 적용됨)
  DEFAULT_BANK: {
    bankName: "카카오뱅크",
    bankAccount: "3333-31-5173303",
    bankHolder: "안의찬(한타지지)"
  }
};
