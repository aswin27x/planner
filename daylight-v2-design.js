/* Daylight V2 visual system — preserves the existing planner DOM and data flows. */
(()=> {
 if(window.__daylightV2DesignInstalled)return;
 window.__daylightV2DesignInstalled=true;
 const style=document.createElement('style');
 style.id='daylight-v2-design';
 style.textContent=`
 :root{
  --bg:#f5f2ec;--paper:#fffefa;--ink:#292923;--muted:#817e74;--line:#e7e1d7;
  --accent:#b58e72;--sage:#c8d4c0;--lav:#d9d3e7;--yellow:#f0dfb4;--rose:#e8c9c2;
  --shadow:0 12px 34px rgba(55,47,35,.055);
 }
 html{background:var(--bg);scroll-behavior:smooth}
 body{background:radial-gradient(ellipse at 88% 0%,rgba(218,211,198,.25),transparent 32%),var(--bg);color:var(--ink);letter-spacing:-.006em}
 #appShell .app{width:min(100%,1600px);max-width:1600px;margin:0 auto;padding:25px 42px 54px 252px}
 #appShell .top{min-height:48px;margin:0 0 22px;position:relative}
 #appShell .brand{font-size:20px;letter-spacing:-.055em;gap:11px}
 #appShell .brand>span{font-size:11px!important;letter-spacing:.11em;text-transform:uppercase;color:#928a7d!important}
 #appShell .mark{width:38px;height:38px;border:1px solid #e5ded2;box-shadow:0 5px 14px #29292312}
 #appShell .topright{font-size:11px;gap:13px}
 #appShell .avatar{width:34px;height:34px;background:#e9dfd1;color:#725d4a;border:1px solid #e0d4c5}
 #appShell nav{position:fixed;z-index:40;left:max(18px,calc((100vw - 1600px)/2 + 22px));top:88px;bottom:24px;width:194px;margin:0;padding:13px 9px;display:flex;flex-direction:column;align-items:stretch;gap:5px;overflow-y:auto;overflow-x:hidden;background:#292923;border:1px solid #3b3932;border-radius:21px;box-shadow:0 18px 46px #29292318;scrollbar-width:thin}
 #appShell nav:before{content:'YOUR SPACE';display:block;color:#a9a396;font-size:9px;font-weight:750;letter-spacing:.16em;padding:8px 11px 12px}
 #appShell nav button{width:100%;min-height:42px;text-align:left;padding:11px 13px;border-radius:12px;color:#c3c0b6;font-size:12px;font-weight:550;letter-spacing:0;transition:background .18s ease,color .18s ease,transform .18s ease}
 #appShell nav button.active{background:#f5f1e9;color:#292923;box-shadow:0 4px 12px #00000016;animation:none}
 #appShell nav button.active:before{content:'';display:inline-block;width:5px;height:5px;margin:0 10px 2px 0;border-radius:50%;background:#b58e72}
 #appShell nav button:not(.active):before{content:'';display:inline-block;width:5px;height:5px;margin:0 10px 2px 0;border-radius:50%;background:#77756c}
 #appShell nav button:not(.active):hover{background:#3a3932;color:#fff;transform:translateX(2px)}
 #appShell main{gap:17px;max-width:1220px;margin:0 auto}
 #appShell #view{min-width:0}
 #appShell #view>.sectiontitle{font-size:clamp(26px,3vw,34px);letter-spacing:-.045em;margin:5px 0 3px}
 #appShell #view>.sectiondesc{font-size:12px;line-height:1.65;margin-bottom:19px;max-width:720px}
 #appShell .hero,#appShell .card,#appShell .money-insight-card,#appShell .money-stats-card,#appShell .money-account-card{
  border:1px solid var(--line);border-radius:21px;background:var(--paper);box-shadow:var(--shadow)
 }
 #appShell .card{padding:19px 20px}
 #appShell .hero{padding:28px 30px}
 #appShell .hero h1{letter-spacing:-.055em}
 #appShell .cardhead{gap:12px;margin-bottom:15px}
 #appShell .card h3{font-size:19px;letter-spacing:-.025em}
 #appShell .grid{gap:15px}
 #appShell .metric{font-size:32px;letter-spacing:-.04em}
 #appShell .sub,#appShell .tiny,#appShell .sectiondesc{line-height:1.6}
 #appShell .pill,#appShell .tag{background:#f1eee7;color:#777165;border:1px solid #ebe5da}
 #appShell .field,#appShell .addrow input,#appShell .weekadd input{background:#fffefa;border-color:#e7e1d7;border-radius:11px;min-height:40px}
 #appShell .field:focus,#appShell .addrow input:focus{outline:3px solid #b58e7220;border-color:#b58e72}
 #appShell .primary,#appShell .add,#appShell .today-hero-action{background:#292923;border-radius:11px;min-height:40px;font-weight:600}
 #appShell .secondary{border-radius:10px;background:#fffefa;border-color:#e7e1d7;min-height:34px}
 #appShell .today-hero{background:linear-gradient(125deg,#fffefa 0%,#f5f0e7 62%,#e9ebe4 100%);border-color:#e3dbcf;padding:29px 31px}
 #appShell .today-hero h1{font-size:clamp(35px,4.2vw,51px);letter-spacing:-.06em}
 #appShell .today-hero-stats{border-color:#ded6ca}
 #appShell .today-hero-stats strong{font-size:28px}
 #appShell .today-progress-ring{box-shadow:0 7px 22px #9c80601a}
 #appShell .brief-card{border-radius:19px}
 #appShell .today-stack{gap:15px}
 #appShell .task,#appShell .listitem{border-color:#efebe4}
 #appShell .task{padding:10px 2px}
 #appShell .weekcol{background:#f0ede6;border-color:#e6e0d5;border-radius:15px}
 #appShell .weekcol.todaycol{background:#f3eee6;border-color:#c2a48a}
 #appShell .weektask{border-radius:12px;box-shadow:0 3px 10px #29292308}
 #appShell .foot{max-width:1220px;text-align:left;margin:28px auto 0;color:#928d82;line-height:1.8}
 #appShell .foot .secondary{background:transparent}
 #appShell .p3-pulse-grid>div,#appShell .p3-week-stats>div,#appShell .p3-money-kpis>div,#appShell .p3-money-compare>div{background:#f3f0e9;border:1px solid #ece6dc;border-radius:13px}
 #appShell .money-fab{box-shadow:0 8px 25px #29292325}
 #appShell .money-sheet{border:1px solid #e7e1d7}
 #appShell .money-insights{gap:14px}
 #appShell .money-insight-card{border-radius:18px}
 #appShell button:focus-visible,#appShell a:focus-visible{outline:3px solid #b58e72;outline-offset:3px}
 @media(max-width:1050px){
  #appShell .app{padding-left:224px;padding-right:25px}
  #appShell nav{width:174px}
 }
 @media(max-width:780px){
  #appShell .app{width:100%;padding:14px 14px calc(30px + env(safe-area-inset-bottom))}
  #appShell .top{min-height:42px;margin-bottom:13px}
  #appShell .brand{font-size:18px}
  #appShell .mark{width:34px;height:34px}
  #appShell .topright{gap:8px}
  #appShell .topright .date{font-size:10px}
  #appShell nav{position:sticky;top:0;left:auto;bottom:auto;width:100%;height:auto;min-height:0;z-index:35;flex-direction:row;align-items:center;gap:5px;margin:0 -1px 14px;padding:7px;background:rgba(41,41,35,.96);border-radius:14px;overflow-x:auto;overflow-y:hidden;box-shadow:0 6px 18px #29292318;backdrop-filter:blur(14px)}
  #appShell nav:before{display:none}
  #appShell nav button{width:auto;min-width:max-content;min-height:36px;padding:9px 12px;font-size:11px}
  #appShell nav button.active:before,#appShell nav button:not(.active):before{display:none}
  #appShell main{gap:12px}
  #appShell .hero,#appShell .card{border-radius:17px}
  #appShell .card{padding:15px}
  #appShell .today-hero{padding:19px}
  #appShell .today-hero h1{font-size:36px}
  #appShell .today-hero-side{justify-content:flex-start}
  #appShell .today-hero-stats strong{font-size:22px}
  #appShell .grid{gap:11px}
  #appShell .foot{text-align:center;margin:22px 5px 0}
 }
 @media(max-width:420px){
  #appShell .app{padding-left:11px;padding-right:11px}
  #appShell .brand>span{font-size:9px!important}
  #appShell .topright .date{display:none}
  #appShell .today-hero{padding:17px}
  #appShell .today-hero h1{font-size:33px}
  #appShell .today-hero-stats>div{padding:0 5px}
  #appShell .today-hero-stats span{font-size:8px}
  #appShell .today-hero-stats strong{font-size:20px}
 }
 @media(prefers-reduced-motion:reduce){
  #appShell nav button,#appShell .card,#appShell .hero{transition:none!important}
  #appShell nav button.active{animation:none!important}
 }
 /* Interaction fixes from mobile acceptance review */
  #appShell .brand>span{
   text-transform:none!important;
   letter-spacing:0!important;
   font-family:inherit!important;
   font-weight:400!important;
   color:#a39b8e!important;
  }
  #appShell .checklist-filter{
   min-height:42px;
   padding:10px 15px;
   line-height:1.2;
   white-space:nowrap;
   color:#68665e!important;
   background:#fffefa!important;
   border:1px solid #e7e1d7!important;
  }
  #appShell .checklist-filter[aria-pressed="true"]{
   background:#292923!important;
   color:#fffefa!important;
   border-color:#292923!important;
   box-shadow:0 3px 9px #29292320;
  }
  #appShell .money-sheet-backdrop{
   align-items:center;
   padding: max(14px,env(safe-area-inset-top)) 12px max(14px,env(safe-area-inset-bottom));
   overflow-y:auto;
  }
  #appShell .money-sheet{
   width:min(100%,620px);
   max-height:calc(100dvh - 28px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
   border-radius:22px;
   padding:17px 16px max(18px,env(safe-area-inset-bottom));
   box-shadow:0 22px 70px #17171138;
   overscroll-behavior:contain;
  }
  @media(max-width:600px){
   #appShell .money-sheet-backdrop{align-items:center!important}
   #appShell .money-sheet{position:fixed!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;width:calc(100% - 24px)!important;max-width:620px!important;height:auto!important;max-height:calc(100dvh - 32px - env(safe-area-inset-top) - env(safe-area-inset-bottom))!important;min-height:0!important;box-sizing:border-box!important;overflow-y:auto!important;border-radius:22px!important;}
  }
 
 `;

 /* The transaction dialog lives in a body-level portal, outside transformed app shells. */
 .money-portal{position:relative;z-index:9999}
 .money-portal .money-sheet-backdrop{position:fixed!important;inset:0!important;display:flex!important;align-items:center!important;justify-content:center!important;overflow-y:auto!important;box-sizing:border-box!important;padding:max(16px,env(safe-area-inset-top)) 12px max(16px,env(safe-area-inset-bottom))!important}
 .money-portal .money-sheet{position:relative!important;inset:auto!important;left:auto!important;top:auto!important;transform:none!important;flex:0 1 auto!important;width:min(100%,620px)!important;max-height:calc(100dvh - 32px - env(safe-area-inset-top) - env(safe-area-inset-bottom))!important;height:auto!important;min-height:0!important;box-sizing:border-box!important;overflow-y:auto!important;border-radius:22px!important;margin:auto!important}
 document.head.appendChild(style);
})();