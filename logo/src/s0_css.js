/* ================= Gaya Studio Logo (disuntikkan sebagai <style>) ================= */
LG.CSS = `
#lgRoot{position:fixed;left:0;right:0;bottom:0;top:var(--lg-top,48px);z-index:35;background:var(--bg);display:flex;flex-direction:column;color:var(--text);font-size:13px;line-height:1.5}
#lgRoot[hidden]{display:none}
#lgRoot *{box-sizing:border-box}
:where(#lgRoot button,#lgRoot input,#lgRoot select,#lgRoot textarea){font-family:inherit;font-size:inherit;color:inherit}
.lg-steps{display:flex;gap:4px;align-items:center;padding:8px 14px;background:var(--panel);border-bottom:1px solid var(--border);overflow-x:auto;flex-shrink:0;scrollbar-width:none}
.lg-steps::-webkit-scrollbar{display:none}
.lg-st{display:flex;align-items:center;gap:8px;padding:6px 12px 6px 6px;border:0;border-radius:999px;background:transparent;cursor:pointer;white-space:nowrap;font-weight:600;color:var(--text-2)}
.lg-st i{font-style:normal;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:11px;background:var(--panel-2);color:var(--text-2);border:1px solid var(--border)}
.lg-st.done i{background:var(--accent-soft);color:var(--accent);border-color:transparent}
.lg-st.on{background:var(--accent-soft);color:var(--accent)}
.lg-st.on i{background:var(--accent);color:#fff;border-color:var(--accent)}
.lg-st:disabled{opacity:.4;cursor:not-allowed}
.lg-st:not(:disabled):hover{background:var(--panel-2)}
.lg-sp{flex:1;min-width:8px}
.lg-bn{font-weight:700;color:var(--text);max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-right:6px}
.lg-body{flex:1;overflow:auto;position:relative}
.lg-wrap{max-width:1280px;margin:0 auto;padding:22px 18px 56px}
.lg-wrap.n{max-width:760px}
.lg-h1{font-size:24px;line-height:1.25;font-weight:800;letter-spacing:-.01em;margin-bottom:6px}
.lg-sub{color:var(--text-2);font-size:13.5px;margin-bottom:18px;max-width:62ch}
.lg-card{background:var(--panel);border:1px solid var(--border);border-radius:14px;box-shadow:var(--shadow-sm);padding:18px}
.lg-f{display:block;margin-bottom:14px}
.lg-f>span{display:block;font-weight:600;margin-bottom:5px;color:var(--text-2);font-size:12px}
.lg-in,.lg-sel{width:100%;height:40px;padding:0 12px;border:1px solid var(--border-2);border-radius:9px;background:var(--panel);outline:0}
.lg-in:focus,.lg-sel:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}
.lg-in.sm,.lg-sel.sm{height:32px;padding:0 8px;border-radius:7px;font-size:12.5px}
.lg-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.lg-row>.lg-f{flex:1;min-width:150px}
.lg-chips{display:flex;flex-wrap:wrap;gap:6px}
.lg-chip{padding:6px 12px;border:1px solid var(--border-2);border-radius:999px;background:var(--panel);cursor:pointer;font-weight:600;color:var(--text-2)}
.lg-chip:hover{border-color:var(--accent)}
.lg-chip.on{background:var(--accent);border-color:var(--accent);color:#fff}
.lg-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:40px;padding:0 18px;border:1px solid var(--border-2);border-radius:10px;background:var(--panel);cursor:pointer;font-weight:700;white-space:nowrap}
.lg-btn:hover{background:var(--panel-2)}
.lg-btn.p{background:var(--accent);border-color:var(--accent);color:#fff}
.lg-btn.p:hover{background:var(--accent-h)}
.lg-btn.sm{height:32px;padding:0 12px;border-radius:8px;font-size:12.5px}
.lg-btn.g{border-color:transparent;background:transparent;color:var(--text-2)}
.lg-btn:disabled{opacity:.5;cursor:not-allowed}
.lg-note{font-size:12px;color:var(--text-3);margin-top:8px}
.lg-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.9fr);gap:22px;align-items:center}
.lg-ex{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.lg-ex button{border:0;background:var(--panel-2);border-radius:999px;padding:4px 10px;cursor:pointer;color:var(--text-2);font-size:12px}
.lg-ex button:hover{background:var(--accent-soft);color:var(--accent)}
.lg-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.lg-seg{display:inline-flex;background:var(--panel-2);border-radius:9px;padding:3px;gap:2px}
.lg-seg button{border:0;background:transparent;padding:5px 12px;border-radius:7px;cursor:pointer;font-weight:600;color:var(--text-2)}
.lg-seg button.on{background:var(--panel);color:var(--accent);box-shadow:var(--shadow-sm)}
.lg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.lg-cc{position:relative;background:var(--panel);border:1px solid var(--border);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:var(--shadow-sm);transition:box-shadow .15s,transform .15s,border-color .15s}
.lg-cc:hover{box-shadow:var(--shadow-lg);transform:translateY(-2px);border-color:var(--accent)}
.lg-cc.new::after{content:'Baru';position:absolute;top:10px;left:10px;background:var(--accent);color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px}
.lg-cv{position:relative;aspect-ratio:4/3;background:#fff;display:grid;place-items:center;padding:9% 8%;cursor:pointer}
.lg-cv svg{max-width:100%;max-height:100%;width:auto;height:auto;display:block}
.lg-cv.dk{background:#0e1117}
.lg-fav{position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;border:0;background:rgba(15,23,42,.06);cursor:pointer;font-size:17px;line-height:1;color:#64748b;display:grid;place-items:center}
.lg-fav:hover{background:rgba(15,23,42,.12)}
.lg-fav.on{color:#e11d48;background:#ffe4e9}
.lg-cm{display:flex;align-items:center;gap:8px;padding:10px 12px;border-top:1px solid var(--border)}
.lg-cm .t{flex:1;min-width:0;font-weight:600;color:var(--text-2);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lg-dots{display:flex;gap:3px}
.lg-dots i{width:12px;height:12px;border-radius:50%;border:1px solid rgba(0,0,0,.12)}
.lg-ed{display:grid;grid-template-columns:minmax(0,1fr) 372px;gap:16px;align-items:start}
.lg-stage{display:flex;flex-direction:column;gap:12px;min-width:0}
.lg-prev{position:relative;border:1px solid var(--border);border-radius:14px;min-height:340px;height:46vh;max-height:540px;display:grid;place-items:center;padding:6% 8%;background:#fff;transition:background .2s;overflow:hidden}
.lg-prev svg{max-width:100%;max-height:100%;width:auto;height:auto}
.lg-prev.b-dark{background:#0e1117}
.lg-prev.b-brand{background:var(--pb,#2563eb)}
.lg-prev.b-tint{background:var(--pt,#eef2ff)}
.lg-minis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.lg-mini{background:#fff;border:1px solid var(--border);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;min-height:92px}
.lg-mini.dk{background:#0e1117}
.lg-mini .l{font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#94a3b8}
.lg-mini .r{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap}
.lg-mini svg{display:block}.lg-mini .sz{display:block;flex-shrink:0}.lg-mini .sz svg{height:100%;width:auto;display:block}
.lg-side{padding:0;overflow:auto;max-height:calc(100vh - var(--lg-top,48px) - 96px);position:sticky;top:10px}
.lg-sec{padding:14px 16px;border-bottom:1px solid var(--border)}
.lg-sec:last-child{border-bottom:0}
.lg-sec h4{font-size:11px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--text-3);margin-bottom:10px;display:flex;align-items:center;gap:8px}
.lg-sec h4 .sp{flex:1}
.lg-pal{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-bottom:12px}
.lg-pb{height:34px;border:1px solid var(--border-2);border-radius:9px;cursor:pointer;position:relative;overflow:hidden;padding:0;display:flex}
.lg-pb i{flex:1}
.lg-pb:hover{outline:2px solid var(--accent);outline-offset:1px}
.lg-cols{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.lg-col{display:flex;flex-direction:column;gap:4px;align-items:stretch;font-size:11px;color:var(--text-2);font-weight:600}
.lg-col input{width:100%;height:34px;padding:2px;border:1px solid var(--border-2);border-radius:8px;background:var(--panel);cursor:pointer}
.lg-col code{font-family:var(--font-mono);font-size:10px;color:var(--text-3)}
.lg-rg{display:grid;grid-template-columns:96px 1fr 38px;gap:8px;align-items:center;margin:8px 0;font-size:12px;color:var(--text-2);font-weight:600}
.lg-rg input[type=range]{width:100%;accent-color:var(--accent)}
.lg-rg b{font-family:var(--font-mono);font-weight:500;font-size:11px;color:var(--text-3);text-align:right}
.lg-2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}
.lg-b2{display:flex;gap:8px;flex-wrap:wrap}
.lg-ok{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#dcfce7;color:#166534}
.lg-ok.bad{background:#fee2e2;color:#991b1b}
.lg-acts{display:flex;gap:8px;flex-wrap:wrap;padding:14px 16px;background:var(--panel-2);border-radius:0 0 14px 14px}
.lg-board{background:#fff;border:1px solid var(--border);border-radius:14px;overflow:hidden;box-shadow:var(--shadow-sm)}
.lg-board img{display:block;width:100%;height:auto}
.lg-info{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-top:16px}
.lg-tbl{width:100%;border-collapse:collapse;font-size:12px}
.lg-tbl td{padding:7px 6px;border-bottom:1px solid var(--border);vertical-align:middle}
.lg-tbl tr:last-child td{border-bottom:0}
.lg-sw{width:26px;height:26px;border-radius:7px;border:1px solid rgba(0,0,0,.12);display:block}
.lg-cp{border:0;background:var(--panel-2);border-radius:6px;padding:3px 8px;font-family:var(--font-mono);font-size:11px;cursor:pointer;color:var(--text)}
.lg-cp:hover{background:var(--accent-soft);color:var(--accent)}
.lg-mk{display:grid;grid-template-columns:168px minmax(0,1fr) 270px;gap:14px;align-items:start}
.lg-scenes{display:flex;flex-direction:column;gap:8px;max-height:calc(100vh - var(--lg-top,48px) - 110px);overflow:auto;padding-right:2px}
.lg-sc{border:2px solid transparent;border-radius:11px;background:var(--panel);padding:0;cursor:pointer;overflow:hidden;text-align:left;box-shadow:var(--shadow-sm);flex-shrink:0}
.lg-sc:hover{border-color:var(--border-2)}
.lg-sc.on{border-color:var(--accent)}
.lg-sc .im{aspect-ratio:3/2;background:linear-gradient(110deg,var(--panel-2) 30%,var(--border) 45%,var(--panel-2) 60%);background-size:200% 100%;animation:lgsh 1.4s linear infinite}
.lg-sc .im.ok{animation:none;background:#ddd}
.lg-sc img{display:block;width:100%;height:100%;object-fit:cover}
.lg-sc span{display:block;padding:6px 9px;font-weight:700;font-size:12px;color:var(--text-2)}
@keyframes lgsh{to{background-position:-200% 0}}
.lg-view{position:relative;aspect-ratio:3/2;min-height:300px;border-radius:14px;overflow:hidden;background:#d9d5cf;border:1px solid var(--border);box-shadow:var(--shadow)}
.lg-view canvas{position:absolute;inset:0}
.lg-vp{position:absolute;left:0;right:0;top:0;height:3px;background:transparent;z-index:2}
.lg-vp i{display:block;height:100%;width:0;background:var(--accent);transition:width .15s}
.lg-vh{position:absolute;left:12px;bottom:10px;z-index:2;background:rgba(15,23,42,.6);color:#fff;font-size:11px;padding:4px 10px;border-radius:999px;backdrop-filter:blur(4px);pointer-events:none}
.lg-busy{position:absolute;inset:0;background:color-mix(in srgb,var(--bg) 84%,transparent);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;z-index:5;backdrop-filter:blur(2px);text-align:center;padding:20px}
.lg-spin{width:34px;height:34px;border-radius:50%;border:3px solid var(--border-2);border-top-color:var(--accent);animation:lgsp .8s linear infinite}
@keyframes lgsp{to{transform:rotate(360deg)}}
.lg-pg{width:min(360px,80%);height:8px;border-radius:99px;background:var(--panel-2);overflow:hidden;border:1px solid var(--border)}
.lg-pg i{display:block;height:100%;width:0;background:var(--accent);transition:width .2s}
.lg-pg.ind i{width:40%;animation:lgind 1.1s ease-in-out infinite}
@keyframes lgind{0%{margin-left:-40%}100%{margin-left:100%}}
.lg-chk{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-bottom:1px solid var(--border);cursor:pointer}
.lg-chk:last-of-type{border-bottom:0}
.lg-chk input{margin-top:3px;width:17px;height:17px;accent-color:var(--accent);flex-shrink:0}
.lg-chk b{display:block;font-size:13.5px}
.lg-chk small{color:var(--text-3);font-size:12px}
.lg-quick{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin-top:10px}
.lg-empty{padding:40px 16px;text-align:center;color:var(--text-2)}
.lg-err{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:10px;padding:10px 14px;margin-bottom:14px;font-size:12.5px}
[data-theme=dark] .lg-err{background:#2a1215;border-color:#5b1b22;color:#fca5a5}
[data-theme=dark] .lg-ok{background:#052e1b;color:#86efac}
.lg-ro .lg-f,.lg-ro .lg-side{pointer-events:none;opacity:.7}
.ss-modes .ss-mode[data-ssm=logo]::before{content:'';display:none}
.lg-lp{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-top:10px}
@media(max-width:1020px){.lg-ed{grid-template-columns:1fr}.lg-side{max-height:none;position:static}.lg-mk{grid-template-columns:1fr}.lg-scenes{flex-direction:row;max-height:none;overflow-x:auto;padding-bottom:4px}.lg-sc{width:132px}.lg-hero{grid-template-columns:1fr}}
@media(max-width:560px){.lg-wrap{padding:16px 12px 48px}.lg-h1{font-size:20px}.lg-grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.lg-st{padding-right:8px}.lg-st span{display:none}.lg-st.on span{display:inline}.lg-prev{min-height:240px;height:36vh}}
`;
