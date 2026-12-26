/* Daylight AI — floating chat assistant, free-cloud provider edition */
(function () {
  if (window.__daylightChatInstalled) return;
  window.__daylightChatInstalled = true;

  const css = `
  #dl-chat-launcher{position:fixed;right:20px;bottom:22px;z-index:2147483000;width:66px;height:66px;padding:0;border:0;border-radius:50%;background:transparent;display:grid;place-items:center;filter:drop-shadow(0 8px 15px #16152b66)}
  #dl-chat-launcher:focus-visible,#dl-chat-panel button:focus-visible{outline:3px solid #c79b72;outline-offset:3px}

  .dl-orb{--orb-size:100%;position:relative;width:var(--orb-size);height:var(--orb-size);display:block;flex:none;border-radius:50%;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 33% 24%,#344b70 0%,#14243d 28%,#071326 63%,#030916 100%);box-shadow:inset 0 2px 5px #d9f5ff8c,inset 0 -9px 18px #000b,0 0 0 1px #8edaff88,0 0 18px #4aa9ff55}
  .dl-orb:before{content:"";position:absolute;inset:-18%;border-radius:50%;z-index:-1;background:conic-gradient(from 15deg,transparent 0 17%,#5edbff55 23%,#8c68ff66 36%,transparent 48% 65%,#42c9ff66 78%,transparent 91%);filter:blur(8px);animation:dl-nebula-turn 18s linear infinite}
  .dl-orb:after{content:"";position:absolute;inset:2%;border-radius:50%;background:linear-gradient(135deg,#ffffffa8 0%,#ffffff30 9%,transparent 25% 72%,#5b80ff22 100%);box-shadow:inset 0 0 13px #8edbff33;pointer-events:none}
  .dl-orb-cloud{position:absolute;inset:15%;border-radius:50%;background:radial-gradient(ellipse at 28% 72%,#1b9de655,transparent 42%),radial-gradient(ellipse at 72% 70%,#8e48e766,transparent 42%),radial-gradient(ellipse at 54% 38%,#182c50 0%,transparent 70%);filter:blur(5px);animation:dl-cloud-drift 7s ease-in-out infinite alternate}

  .dl-orb-eyes{position:absolute;left:50%;top:53%;width:58%;display:flex;justify-content:space-between;align-items:center;transform:translate(-50%,-50%);z-index:2}
  .dl-eye{display:block;width:34%;height:9px;border-top:4px solid #b9f4ff;border-radius:55% 55% 0 0;filter:drop-shadow(0 0 4px #67dfff);animation:dl-blink 5.8s infinite;transform-origin:center 70%}
  .dl-eye:last-child{animation-delay:.08s}
  .dl-orb-mouth{position:absolute;z-index:2;left:50%;top:64%;width:12%;height:5px;transform:translateX(-50%);border-bottom:2px solid #b9f4ff;border-radius:0 0 50% 50%;filter:drop-shadow(0 0 3px #67dfff)}
  .dl-expr-look .dl-orb-eyes{transform:translate(-46%,-50%) rotate(7deg)}
  .dl-expr-smile .dl-orb-mouth{width:23%;height:8px;border-bottom-width:3px}
  .dl-expr-laugh .dl-orb-mouth{width:18%;height:12px;border:2px solid #b9f4ff;border-top:0;border-radius:0 0 50% 50%;background:#8bdfff55}
  .dl-expr-laugh .dl-eye{height:4px;border-radius:50%;transform:rotate(-12deg)}
  .dl-expr-sleep .dl-eye{height:2px;background:transparent;border-top:2px solid #b9f4ff;box-shadow:none;animation:none}
  .dl-expr-sleep .dl-eye:after{display:none}
  .dl-expr-sleep .dl-orb-mouth{width:8%;height:3px;border:0;border-bottom:1px solid #b9f4ff;opacity:.65}
  .dl-expr-sleep{animation:dl-sleep-float 3s ease-in-out infinite}
  .dl-expr-think .dl-orb-eyes{transform:translate(-50%,-50%) rotate(-8deg)}
  .dl-expr-think .dl-eye:first-child{transform:scaleY(.7)}
  .dl-expr-think .dl-orb-mouth{width:5%;height:5px;border:1px solid #b9f4ff;border-radius:50%}
  @keyframes dl-sleep-float{0%,100%{transform:translateY(0)}50%{transform:translateY(2px)}}

  .dl-orb-listener{position:absolute;inset:-8%;border:1px solid #73dfff88;border-radius:50%;opacity:0;transform:scale(.82);pointer-events:none}
  .dl-state-listening .dl-orb-listener{opacity:1;animation:dl-listen-pulse 1.25s ease-out infinite}
  .dl-state-thinking:before{animation-duration:2.2s}.dl-state-thinking .dl-orb-cloud{animation-duration:1.8s;filter:blur(3px) brightness(1.35)}
  .dl-state-thinking .dl-eye{height:3px;border-top-width:3px;animation:dl-think 1s ease-in-out infinite alternate}
  .dl-state-speaking{animation:dl-speak-bob .34s ease-in-out infinite alternate}.dl-state-speaking .dl-eye{animation:dl-speak-eye .34s ease-in-out infinite alternate}
  @keyframes dl-nebula-turn{to{transform:rotate(360deg)}}@keyframes dl-cloud-drift{from{transform:translate(-3%,-2%) scale(.96)}to{transform:translate(4%,3%) scale(1.07)}}
  @keyframes dl-blink{0%,43%,47%,100%{transform:scaleY(1)}45%{transform:scaleY(.12)}}@keyframes dl-listen-pulse{0%{transform:scale(.82);opacity:.8}100%{transform:scale(1.22);opacity:0}}
  @keyframes dl-think{from{transform:scaleX(.65) translateY(1px)}to{transform:scaleX(1.05) translateY(-1px)}}@keyframes dl-speak-bob{from{transform:scale(.98)}to{transform:scale(1.035)}}@keyframes dl-speak-eye{from{transform:scaleY(.75)}to{transform:scaleY(1.2)}}
  @media(prefers-reduced-motion:reduce){.dl-orb:before,.dl-orb-cloud,.dl-eye,.dl-state-listening .dl-orb-listener,.dl-state-speaking{animation:none!important}}

  #dl-chat-panel{position:fixed;right:20px;bottom:96px;z-index:2147483001;width:min(390px,calc(100vw - 24px));height:min(620px,calc(100dvh - 125px));background:#fffefa;border:1px solid #e9e5dc;border-radius:22px;box-shadow:0 18px 65px #29292330;display:none;flex-direction:column;overflow:hidden;color:#292923}
  #dl-chat-panel.open{display:flex}
  .dl-chat-head{display:flex;align-items:center;gap:11px;padding:15px 16px;border-bottom:1px solid #eeeae2}
  .dl-chat-orb{--orb-size:39px}.dl-chat-brand{min-width:0;flex:1}.dl-chat-head #dl-chat-new,.dl-chat-head #dl-chat-history{border:1px solid #e9e5dc;background:#fffefa;border-radius:9px;padding:7px 8px;color:#5f5d56;font-size:11px;white-space:nowrap}.dl-chat-history{position:absolute;inset:65px 0 0;background:#fffefa;z-index:5;display:flex;flex-direction:column;overflow:auto;padding:12px}.dl-chat-history-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;font-size:13px}.dl-chat-history-item{display:flex;align-items:center;gap:8px;padding:10px 4px;border-bottom:1px solid #eeeae2}.dl-chat-history-open{flex:1;min-width:0;border:0;background:transparent;text-align:left;color:#292923;padding:3px}.dl-chat-history-open strong{display:block;font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dl-chat-history-open small{display:block;color:#85847b;font-size:10px;margin-top:3px}.dl-chat-history-item button:not(.dl-chat-history-open){border:0;background:transparent;color:#777;font-size:11px;padding:6px 4px}
  .dl-chat-head strong{font:500 19px Georgia,serif}.dl-chat-head small{display:block;color:#85847b;font-size:11px;margin-top:2px}
  .dl-chat-minimize,.dl-chat-close{border:0;background:transparent;font-size:23px;color:#777;padding:5px 8px;line-height:1}.dl-chat-minimize{margin-left:auto;font-size:27px}.dl-chat-close{margin-left:0}
  .dl-chat-messages{flex:1 1 0;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;padding:15px;display:flex;flex-direction:column;gap:12px;background:#fcfaf6;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
  .dl-chat-row{position:static!important;display:flex;flex-direction:column;align-items:flex-start;align-self:flex-start;flex:0 0 auto;width:auto;max-width:100%;min-width:0;height:auto!important;min-height:0;margin:0!important;padding:0!important;transform:none!important}
  .dl-chat-row.user{align-self:flex-end;align-items:flex-end}
  .dl-chat-msg{position:static!important;display:block;flex:0 0 auto;width:auto;max-width:88%;height:auto!important;min-height:0;margin:0!important;padding:10px 12px;border-radius:15px;background:#f0ede7;font-size:13px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;transform:none!important}
  .dl-chat-row.user .dl-chat-msg{align-self:flex-end;background:#292923;color:#fff}
  .dl-chat-msg.assistant p{margin:0 0 5px}.dl-chat-msg.assistant p:last-child{margin-bottom:0}
  .dl-chat-msg.assistant ul,.dl-chat-msg.assistant ol{margin:2px 0 5px;padding-left:19px}
  .dl-chat-msg.assistant li{margin:1px 0;padding:0}
  .dl-chat-msg.assistant strong{font-weight:700}.dl-chat-msg.assistant em{font-style:italic}
  .dl-chat-msg.assistant code{font-family:ui-monospace,SFMono-Regular,monospace;font-size:.92em;background:#e8e4dc;padding:1px 4px;border-radius:4px}
  .dl-chat-msg.assistant a{color:#65513e;text-decoration:underline;overflow-wrap:anywhere}
    .dl-chat-msg.error{border:1px solid #e8c6bd;background:#fff5f2}
  .dl-chat-msg-tools{position:static!important;display:flex;flex-direction:row;align-items:center;gap:8px;align-self:flex-start;width:auto;height:auto!important;margin:4px 0 0 2px!important;padding:0!important;opacity:.72;transform:none!important}
  .dl-chat-row.user .dl-chat-msg-tools{align-self:flex-end}
  .dl-chat-msg-tools button{position:static!important;display:inline-flex;align-items:center;min-height:24px;margin:0!important;padding:2px 6px;border:0;background:transparent;color:#777;font-size:11px;line-height:1.2;transform:none!important}
  .dl-chat-typing-row{position:static!important;display:flex;align-self:flex-start;flex:0 0 auto;width:auto;height:auto!important;margin:0!important;padding:0!important;transform:none!important}
  .dl-chat-typing-row .dl-chat-msg{display:flex;align-items:center;gap:5px;min-height:36px}
  .dl-chat-proposal{align-self:flex-start;max-width:92%;padding:12px;border:1px solid #d9c5ae;border-radius:14px;background:#fffaf2;font-size:13px;line-height:1.5}
  .dl-chat-proposal strong{display:block;margin-bottom:6px}.dl-chat-proposal .dl-proposal-actions{display:flex;gap:8px;margin-top:10px}
  .dl-chat-proposal button{border:1px solid #292923;border-radius:9px;padding:8px 12px;background:#292923;color:#fff}
  .dl-chat-proposal button.cancel{background:#fffefa;color:#5f5d56;border-color:#e9e5dc}
  .dl-chat-compose{padding:11px 12px;border-top:1px solid #eeeae2;background:#fffefa}
  .dl-chat-compose textarea{display:block;width:100%;min-height:43px;max-height:110px;resize:vertical;border:1px solid #e9e5dc;border-radius:12px;padding:10px;font:13px/1.4 inherit;color:#292923;background:white}
  .dl-chat-actions{display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap}
  .dl-chat-actions button{border:1px solid #e9e5dc;background:#fffefa;border-radius:10px;padding:8px 11px;color:#5f5d56;font-size:12px}
  .dl-chat-provider{display:flex;align-items:center;gap:5px;color:#777;font-size:10px;white-space:nowrap}
  .dl-chat-provider select{max-width:145px;min-height:34px;border:1px solid #e9e5dc;border-radius:9px;padding:5px 7px;background:#fffefa;color:#4f4b43;font-size:11px}
  .dl-chat-actions button.primary{background:#292923;color:white;border-color:#292923;margin-left:auto}
  @media(max-width:520px){.dl-chat-provider select{max-width:125px}.dl-chat-actions{gap:6px}.dl-chat-actions button{padding:7px 9px}}
  .dl-chat-status{font-size:10px;color:#85847b;margin-top:7px;min-height:14px}
  @media(max-width:520px){.dl-chat-head{gap:6px;padding:12px}.dl-chat-brand small{display:none}.dl-chat-head #dl-chat-new,.dl-chat-head #dl-chat-history{font-size:10px;padding:6px 5px}#dl-chat-launcher{right:15px;bottom:16px;width:56px;height:56px}#dl-chat-panel{right:8px;left:8px;bottom:8px;width:auto;height:calc(100dvh - 16px);max-height:calc(100dvh - 16px);border-radius:19px}#dl-chat-panel.open~#dl-chat-launcher{display:none!important}}

  /* Bloub-inspired character: soft black blob, white expressive eyes, orbit accents */
  #dl-chat-launcher{filter:drop-shadow(0 8px 16px #0003)}
  .dl-orb{background:#08090c!important;border:1px solid #22252c;box-shadow:0 8px 24px #0003,inset 0 1px 2px #ffffff18!important;overflow:visible!important;animation:dl-blob-breathe 4.8s ease-in-out infinite}
  .dl-orb:before{z-index:0;inset:-13%;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 9%,#ff7b9b 12%,#ffd36e 18%,#67d8d0 25%,#9c83ff 33%,transparent 42% 60%,#ff7b9b 68%,#67d8d0 77%,transparent 88%);filter:blur(1.5px);opacity:0;animation:dl-orbit-idle 9s linear infinite}
  .dl-orb:after{z-index:1;inset:-2%;border:1px solid #ffffff0c;background:transparent;box-shadow:none}
  .dl-orb-cloud{display:none}
  .dl-orb-eyes{top:47%;width:46%;align-items:center;gap:19%;justify-content:center}
  .dl-eye{width:31%;height:15px;background:#f7f7f5;border:0;border-radius:70% 42% 65% 45%;filter:none;box-shadow:none;animation:dl-blob-blink 5.5s infinite;transform:rotate(-18deg)}
  .dl-eye:last-child{transform:rotate(-18deg);animation-delay:.12s}
  .dl-orb-mouth{top:65%;width:0;height:0;border:0;border-bottom:0;filter:none;opacity:0}
  .dl-expr-look .dl-orb-eyes{top:45%;transform:translate(-46%,-50%) rotate(9deg)}
  .dl-expr-smile .dl-orb-mouth{opacity:1;top:62%;width:17%;height:9px;border:0;border-bottom:3px solid #f7f7f5;border-radius:0 0 50% 50%}
  .dl-expr-laugh .dl-orb-mouth{opacity:1;top:61%;width:13%;height:12px;border:0;border-radius:0 0 50% 50%;background:#f7f7f5}
  .dl-expr-laugh .dl-eye{height:5px;border-radius:50%;transform:rotate(-18deg) scaleY(.55)}
  .dl-expr-sleep .dl-eye{height:4px;background:#f7f7f5;border:0;border-radius:50%;animation:none;transform:rotate(-12deg) scaleY(.55)}
  .dl-expr-sleep .dl-orb-mouth{opacity:1;top:64%;width:7%;height:3px;border-bottom:2px solid #f7f7f5}
  .dl-expr-think .dl-eye:first-child{height:10px;transform:rotate(-18deg) scaleY(.72)}
  .dl-expr-think .dl-eye:last-child{height:17px;transform:rotate(-18deg)}
  .dl-expr-think .dl-orb-mouth{opacity:1;top:65%;width:5px;height:5px;border:2px solid #f7f7f5;border-radius:50%}
  .dl-expr-surprise .dl-eye{height:22px;width:27%;border-radius:50%;transform:rotate(0)}
  .dl-expr-surprise .dl-orb-mouth{opacity:1;top:64%;width:10px;height:12px;border:2px solid #f7f7f5;border-radius:50%}
  .dl-state-listening:before,.dl-state-thinking:before,.dl-state-speaking:before{opacity:.95;animation-duration:3.2s}
  .dl-state-listening .dl-orb-eyes{transform:translate(-50%,-50%) scale(1.12)}
  .dl-state-thinking .dl-orb-eyes{transform:translate(-50%,-50%) rotate(-7deg)}
  .dl-state-speaking{animation:dl-blob-talk .38s ease-in-out infinite alternate}
  .dl-state-speaking .dl-orb-mouth{opacity:1;top:62%;width:12%;height:8px;border:0;border-bottom:3px solid #f7f7f5;border-radius:0 0 50% 50%}
  .dl-orb-listener{inset:-17%;border:2px solid #79d8e8;border-radius:48% 52% 46% 54%;opacity:0}
  .dl-state-listening .dl-orb-listener{opacity:.8;animation:dl-listen-pulse 1.5s ease-out infinite}
  @keyframes dl-blob-breathe{0%,100%{border-radius:48% 52% 51% 49%/49% 47% 53% 51%;transform:scale(1)}50%{border-radius:53% 47% 46% 54%/46% 54% 46% 54%;transform:scale(1.025, .99)}}
  @keyframes dl-orbit-idle{to{transform:rotate(360deg)}}
  @keyframes dl-blob-blink{0%,44%,48%,100%{transform:rotate(-18deg) scaleY(1)}46%{transform:rotate(-18deg) scaleY(.08)}}
  @keyframes dl-blob-talk{from{transform:scale(1)}to{transform:scale(1.045,.97)}}
  @media(prefers-reduced-motion:reduce){.dl-orb,.dl-orb:before,.dl-eye,.dl-state-speaking{animation:none!important}}

  /* Minimal monochrome character: remove every orbit/rainbow layer in all states. */
  .dl-orb:before{display:none!important;content:none!important;animation:none!important;background:none!important;filter:none!important}
  .dl-orb{box-shadow:0 5px 16px #0002,inset 0 1px 2px #ffffff12!important;border-color:#202127!important}
  .dl-orb:after{border:0!important;background:transparent!important;box-shadow:none!important}
  .dl-orb-listener{border:1px solid #ffffff24!important;inset:-9%!important}
  .dl-state-listening .dl-orb-listener{animation:dl-listen-pulse 1.8s ease-out infinite!important;opacity:.55!important}
  .dl-state-thinking:before,.dl-state-speaking:before{display:none!important;opacity:0!important;animation:none!important}
  .dl-state-speaking{animation:dl-blob-talk .55s ease-in-out infinite alternate!important}
  .dl-state-speaking .dl-orb-mouth{border-bottom-color:#f7f7f5!important}
  @media(prefers-reduced-motion:reduce){.dl-orb,.dl-orb-listener,.dl-state-listening .dl-orb-listener,.dl-state-speaking{animation:none!important}}

  /* Keep the thinking state calm: a steady face and a tiny typing indicator. */
  .dl-state-thinking:before{opacity:0!important;animation:none!important}
  .dl-state-thinking .dl-orb-eyes{transform:translate(-50%,-50%)}
  .dl-state-thinking .dl-eye{height:15px;border:0;background:#f7f7f5;animation:dl-blob-blink 5.5s infinite}
  .dl-state-thinking{animation:none!important}
  .dl-chat-msg.dl-thinking{display:flex;align-items:center;gap:5px;min-height:36px}
  .dl-chat-msg-tools{display:flex;gap:5px;margin-top:5px;opacity:.72}.dl-chat-msg-tools button{border:0;background:transparent;color:#777;font-size:10px;padding:2px 5px}
  .dl-expr-shy .dl-orb-eyes{transform:translate(-50%,-43%) rotate(12deg) scale(.9)}.dl-expr-shy .dl-eye{height:10px!important;transform:rotate(-22deg) scaleY(.8)}
  .dl-expr-happy .dl-orb-mouth{opacity:1!important;top:62%;width:18%;height:8px;border:0;border-bottom:3px solid #f7f7f5;border-radius:0 0 50% 50%}
  .dl-expr-annoyed .dl-orb-eyes{transform:translate(-50%,-50%) rotate(-5deg)}.dl-expr-annoyed .dl-eye{height:7px!important;transform:rotate(12deg)}
  .dl-expr-happy{animation:dl-blob-breathe .35s ease-in-out 2}.dl-expr-shy{animation:dl-blob-breathe .6s ease-in-out 1}

  .dl-chat-msg.dl-thinking:after{content:"";width:4px;height:4px;margin-left:1px;border-radius:50%;background:#777;box-shadow:7px 0 #777,14px 0 #777;animation:dl-thinking-dots 1.2s ease-in-out infinite}
  @keyframes dl-thinking-dots{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-2px)}}

  /* Little touch reactions: bashful, cheerful, and grumpy Bloub. */
  .dl-expr-shy .dl-orb-eyes{top:51%;transform:translate(-50%,-50%) rotate(12deg) scale(.88)}
  .dl-expr-shy .dl-eye{height:9px;transform:rotate(-28deg) scaleY(.7)}
  .dl-expr-shy .dl-orb-mouth{opacity:1;top:65%;width:5px;height:5px;border:1.5px solid #f7f7f5;border-radius:50%}
  .dl-expr-happy .dl-orb-eyes{transform:translate(-50%,-50%) scale(1.12)}
  .dl-expr-happy .dl-eye{height:5px;border-radius:50%;transform:rotate(-18deg) scaleY(.65)}
  .dl-expr-happy .dl-orb-mouth{opacity:1;top:60%;width:20%;height:11px;border:0;border-bottom:3px solid #f7f7f5;border-radius:0 0 50% 50%}
  .dl-expr-annoyed .dl-orb-eyes{transform:translate(-50%,-50%) translateY(2px) scale(.96)}
  .dl-expr-annoyed .dl-eye:first-child{transform:rotate(18deg) scaleY(.7)}
  .dl-expr-annoyed .dl-eye:last-child{transform:rotate(-35deg) scaleY(.7)}
  .dl-expr-annoyed .dl-orb-mouth{opacity:1;top:65%;width:12%;height:0;border:0;border-top:2px solid #f7f7f5;border-radius:0}
  .dl-touch-shy{animation:dl-touch-shy .72s ease!important}
  .dl-touch-happy{animation:dl-touch-happy .72s cubic-bezier(.2,.8,.3,1.3)!important}
  .dl-touch-annoyed{animation:dl-touch-annoyed .62s ease!important}
  @keyframes dl-touch-shy{0%,100%{transform:scale(1)}25%{transform:translateX(-3px) rotate(-5deg) scale(.96)}55%{transform:translateX(2px) rotate(4deg) scale(1.03)}}
  @keyframes dl-touch-happy{0%,100%{transform:scale(1)}35%{transform:translateY(-7px) scale(1.08)}65%{transform:translateY(1px) scale(.98)}}
  @keyframes dl-touch-annoyed{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-3px) rotate(-3deg)}40%,80%{transform:translateX(3px) rotate(3deg)}}

  /* Calm chat motion: quick entrance, gentle message arrival, clear button feedback. */
  #dl-chat-launcher{transition:filter .2s ease,transform .2s cubic-bezier(.2,.75,.25,1)}
  #dl-chat-launcher:hover{transform:translateY(-2px);filter:drop-shadow(0 10px 19px #0004)}
  #dl-chat-launcher:active{transform:scale(.96)}
  #dl-chat-panel.open{animation:dl-chat-panel-in .24s cubic-bezier(.2,.75,.25,1) both;transform-origin:bottom right}
  @keyframes dl-chat-panel-in{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
  .dl-chat-row{animation:dl-chat-message-in .2s cubic-bezier(.2,.75,.25,1) both}
  @keyframes dl-chat-message-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
  #dl-chat-panel button{transition:background-color .16s ease,border-color .16s ease,box-shadow .16s ease,transform .14s ease}
  #dl-chat-panel button:active{transform:scale(.97)}
  #dl-chat-panel button:focus-visible{outline:2px solid #c49a7d;outline-offset:2px}
  @media(prefers-reduced-motion:reduce){
    #dl-chat-launcher,#dl-chat-panel.open,.dl-chat-row,#dl-chat-panel button{animation:none!important;transition:none!important}
    #dl-chat-launcher:hover,#dl-chat-launcher:active,#dl-chat-panel button:active{transform:none!important}
  }

  /* Daylight's warm particle-sphere identity — no blue glass orb. */
  #dl-chat-panel{
    right:24px;bottom:24px;width:min(548px,calc(100vw - 32px));
    height:min(690px,calc(100dvh - 48px));border-radius:26px;
    box-shadow:0 22px 76px rgba(28,35,44,.20);background:#fffefa;
  }
  .dl-chat-head{min-width:0;gap:10px;padding:16px 18px;flex-wrap:nowrap;background:#fffefa}
  .dl-chat-brand{flex:1 1 110px;min-width:90px}
  .dl-chat-head strong{font-size:21px}
  .dl-chat-head small{font-size:12px;white-space:normal}
  .dl-chat-head #dl-chat-new,.dl-chat-head #dl-chat-history{flex:0 0 auto;padding:8px 11px;font-size:12px}
  .dl-chat-minimize,.dl-chat-close{flex:0 0 auto}
  .dl-chat-orb{--orb-size:38px}
  .dl-chat-orb-stage{height:270px;flex:0 0 270px;display:grid;place-items:center;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 48%,#f5f0e6 0%,#fffefa 58%,#fffefa 100%);border-bottom:1px solid #f0eee8}
  .dl-chat-orb-stage:before,.dl-chat-orb-stage:after{content:"";position:absolute;width:300px;height:112px;border:1px solid #b9aa8b55;border-radius:50%;transform:rotate(-12deg);pointer-events:none}
  .dl-chat-orb-stage:after{width:320px;height:126px;border-color:#c9bba455;transform:rotate(12deg)}
  .dl-chat-orb-core{
    --orb-size:218px;position:relative;overflow:visible!important;border:0!important;border-radius:50%!important;
    background-color:transparent!important;
    background-image:
      radial-gradient(circle,#766a55 1.35px,transparent 1.8px),
      radial-gradient(circle,#b7a98c 1.05px,transparent 1.55px),
      radial-gradient(circle,#e0d3b8 1.2px,transparent 1.7px)!important;
    background-size:13px 13px,17px 17px,23px 23px!important;
    background-position:0 0,5px 4px,11px 8px!important;
    -webkit-mask-image:radial-gradient(circle at 50% 50%,#000 0 68%,transparent 69%)!important;
    mask-image:radial-gradient(circle at 50% 50%,#000 0 68%,transparent 69%)!important;
    box-shadow:none!important;filter:drop-shadow(0 9px 13px #8b7d6240);
    animation:dl-particle-orb-float 6s ease-in-out infinite!important;
  }
  .dl-chat-orb-core:before{display:none!important}
  .dl-chat-orb-core:after{content:""!important;position:absolute!important;inset:0!important;border:0!important;border-radius:50%!important;
    background:radial-gradient(circle at 32% 27%,#fff8e755 0%,transparent 42%),radial-gradient(circle at 68% 76%,#5d513522 0%,transparent 54%)!important;
    box-shadow:none!important;opacity:1}
  .dl-chat-orb-core .dl-orb-cloud,.dl-chat-orb-core .dl-orb-eyes,.dl-chat-orb-core .dl-orb-mouth{display:none!important}
  .dl-chat-orb-core .dl-orb-listener{inset:-12%!important;border:1px solid #b7a98c66!important;border-radius:50%!important}
  .dl-state-listening.dl-chat-orb-core{filter:drop-shadow(0 0 12px #b9a77b88)!important}
  @keyframes dl-particle-orb-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
  .dl-chat-messages{background:#fffefa;padding:14px 18px}
  .dl-chat-compose{padding:12px 16px;background:#fffefa}
  @media(max-width:600px){
    #dl-chat-panel{right:8px;left:8px;bottom:8px;width:auto;height:calc(100dvh - 16px);max-height:calc(100dvh - 16px);border-radius:21px}
    .dl-chat-head{gap:6px;padding:12px 10px}
    .dl-chat-head strong{font-size:18px}
    .dl-chat-head small{display:none}
    .dl-chat-head #dl-chat-new,.dl-chat-head #dl-chat-history{font-size:10px;padding:7px 6px}
    .dl-chat-orb-stage{height:190px;flex-basis:190px}
    .dl-chat-orb-core{--orb-size:min(148px,42vw)}
    .dl-chat-messages{padding:11px}
    .dl-chat-compose{padding:10px}
  }
  @media(prefers-reduced-motion:reduce){.dl-chat-orb-core{animation:none!important}}
  `;
  const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);

  const launcher=document.createElement('button');
  launcher.id='dl-chat-launcher';launcher.type='button';launcher.setAttribute('aria-label','Open Daylight assistant');launcher.innerHTML='<span class="dl-orb dl-state-idle" aria-hidden="true"><span class="dl-orb-cloud"></span><span class="dl-orb-eyes"><i class="dl-eye"></i><i class="dl-eye"></i></span><span class="dl-orb-mouth"></span><span class="dl-orb-listener"></span></span>';
  const panel=document.createElement('section');panel.id='dl-chat-panel';panel.setAttribute('aria-label','Daylight assistant chat');
  panel.innerHTML=`
    <header class="dl-chat-head"><div class="dl-chat-brand"><strong>Daylight</strong><small>Friendly · thoughtful · here to help</small></div><button id="dl-chat-new" type="button">New chat</button><button id="dl-chat-history" type="button" aria-label="Conversation history">History</button><button class="dl-chat-minimize" type="button" aria-label="Minimize chat" title="Minimize">−</button><button class="dl-chat-close" type="button" aria-label="Close chat">×</button></header>
    <div class="dl-chat-orb-stage" aria-hidden="true"><div class="dl-chat-orb-core dl-orb dl-state-idle"><span class="dl-orb-eyes"><i class="dl-eye"></i><i class="dl-eye"></i></span><span class="dl-orb-listener"></span></div></div>
    <div class="dl-chat-messages" id="dl-chat-messages" aria-live="polite"></div>
    <div class="dl-chat-compose"><textarea id="dl-chat-input" rows="2" placeholder="Message Daylight…"></textarea><div class="dl-chat-actions"><label class="dl-chat-provider">AI <select id="dl-ai-provider" aria-label="AI provider"><option value="gemini">Gemini Cloud</option><option value="local">Local Ollama · read-only</option></select></label><button id="dl-chat-mic" type="button" aria-label="Use voice input">🎙 Speak</button><button id="dl-chat-voice" type="button" aria-label="Enable voice replies" aria-pressed="false">🔈 Voice off</button><button id="dl-chat-send" class="primary" type="button">Send</button></div><div id="dl-chat-status" class="dl-chat-status">Ready when you are</div></div>`;
  document.body.append(launcher,panel);

  const $=id=>document.getElementById(id);
  let pendingProposal=null, minimized=false, activeConversationId=null, activeUserId=null, voiceOutputEnabled=false, chatSessionActive=false;
  window.DaylightAIContext={getUserId:()=>activeUserId};
  const close=()=>{panel.classList.remove('open');launcher.setAttribute('aria-expanded','false');minimized=false;window.speechSynthesis?.cancel();launcher.style.display=chatSessionActive?'grid':'none'};
  const minimize=()=>{minimized=true;panel.classList.remove('open');launcher.setAttribute('aria-expanded','false');launcher.style.display='grid'};
  const open=()=>{panel.classList.add('open');launcher.setAttribute('aria-expanded','true');launcher.style.display='none';if(!minimized)renderHistory();minimized=false};
  launcher.setAttribute('aria-expanded','false');
  let touchReactionIndex=0,touchReactionTimer=null;
  function playTouchReaction(){
    const reactions=['shy','happy','annoyed'];const reaction=reactions[touchReactionIndex++%reactions.length];
    orbNodes().forEach(el=>{el.classList.remove('dl-touch-shy','dl-touch-happy','dl-touch-annoyed');el.classList.add('dl-touch-'+reaction)});
    setExpression(reaction);
    clearTimeout(touchReactionTimer);
    touchReactionTimer=setTimeout(()=>{orbNodes().forEach(el=>el.classList.remove('dl-touch-shy','dl-touch-happy','dl-touch-annoyed'));setExpression('neutral')},850);
  }
  launcher.addEventListener('click',()=>{wakeOrb();playTouchReaction();panel.classList.contains('open')?close():open()});
  panel.querySelector('.dl-chat-close').addEventListener('click',()=>{wakeOrb();close()});
  panel.querySelector('.dl-chat-minimize').addEventListener('click',()=>minimize());
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open'))close()});

  function historyKey(userId){return 'dl_ai_chat_'+userId}
  function ensureMessageIds(items){
    const seen=new Set();return (Array.isArray(items)?items:[]).map(m=>{const item={...m};let id=typeof item.id==='string'&&item.id?item.id:null;if(!id||seen.has(id))id='msg-'+(crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));item.id=id;seen.add(id);return item}).slice(-50);
  }
  function getHistory(userId){try{return ensureMessageIds(JSON.parse(localStorage.getItem(historyKey(userId))||'[]'))}catch{return []}}
  function setHistory(userId,items){localStorage.setItem(historyKey(userId),JSON.stringify(ensureMessageIds(items)))}
  function mergeMessages(primary,fallback){const merged=[],seenIds=new Set(),seenContent=new Set();[...(Array.isArray(primary)?primary:[]),...(Array.isArray(fallback)?fallback:[])].forEach(m=>{const contentKey=[m?.role,String(m?.content||'').trim()].join('|');if((m?.id&&seenIds.has(m.id))||seenContent.has(contentKey))return;if(m?.id)seenIds.add(m.id);seenContent.add(contentKey);merged.push(m)});return ensureMessageIds(merged)}
  function scrollChatToBottom(){const box=$('dl-chat-messages');requestAnimationFrame(()=>{box.scrollTop=box.scrollHeight})}
  function conversationIdKey(userId){return 'dl_ai_conversation_id_'+userId}
  function migrationKey(userId){return 'dl_ai_conversations_migrated_'+userId}
  function conversationTitle(items){const first=items.find(m=>m?.role==='user'&&typeof m.content==='string')?.content||'Daylight conversation';return first.trim().slice(0,80)||'Daylight conversation'}
  async function saveConversation(userId,items){
    try{
    const messages=items.slice(-50),id=activeUserId===userId?activeConversationId:null;
    if(id){
      const updated=await cloudClient.from('daylight_ai_conversations').update({title:conversationTitle(messages),messages,updated_at:new Date().toISOString()}).eq('id',id).eq('user_id',userId).select('id').maybeSingle();
      if(!updated.error&&updated.data)return true;
      if(updated.error){console.error('Daylight conversation update failed:',updated.error);setStatus('Chat not saved');return false}
      localStorage.removeItem(conversationIdKey(userId));
    }
    const inserted=await cloudClient.from('daylight_ai_conversations').insert({user_id:userId,title:conversationTitle(messages),messages,updated_at:new Date().toISOString()}).select('id').single();
    if(inserted.error){console.error('Daylight conversation save failed:',inserted.error);setStatus('Chat not saved');return false}
    if(inserted.data?.id){activeUserId=userId;activeConversationId=inserted.data.id;localStorage.setItem(conversationIdKey(userId),inserted.data.id)}
    return !!inserted.data?.id;
    }catch(error){console.error('Daylight conversation save failed:',error);setStatus('Chat not saved');return false}
  }
  async function fetchConversations(userId){
    const {data,error}=await cloudClient.from('daylight_ai_conversations').select('id,title,messages,created_at,updated_at').eq('user_id',userId).order('updated_at',{ascending:false}).limit(50);
    if(error)throw error;
    return Array.isArray(data)?data:[];
  }
  async function loadConversations(userId){
    const local=getHistory(userId);
    try{
      let conversations=await fetchConversations(userId);
      if(local.length&&!localStorage.getItem(migrationKey(userId))){
        const signature=JSON.stringify(local.slice(-50));
        const duplicate=conversations.some(row=>{const existing=Array.isArray(row.messages)?row.messages:[];return existing.length>=local.length&&JSON.stringify(existing.slice(-local.length))===signature});
        if(!duplicate){
          const migrated=await cloudClient.from('daylight_ai_conversations').insert({user_id:userId,title:conversationTitle(local),messages:local.slice(-50),updated_at:new Date().toISOString()}).select('id,title,messages,created_at,updated_at').single();
          if(migrated.error)throw migrated.error;
          if(migrated.data?.id)conversations=[migrated.data,...conversations];
        }
        localStorage.setItem(migrationKey(userId),'1');
      }
      const latest=conversations[0],fresh=latest&&Date.now()-Date.parse(latest.updated_at||latest.created_at||0)<=12*60*60*1000;
      activeUserId=userId;activeConversationId=fresh?latest.id:null;
      if(fresh){
        localStorage.setItem(conversationIdKey(userId),latest.id);
        const messages=ensureMessageIds(latest.messages||[]);
        setHistory(userId,messages);return messages;
      }
      localStorage.removeItem(conversationIdKey(userId));
      setHistory(userId,[]);
      return [];
    }catch(error){console.error('Daylight conversations load/migration failed:',error);setStatus('Chat not saved');activeUserId=userId;activeConversationId=null;return local}
  }
  function appendInlineMarkdown(parent,text){
    const pattern=/(`[^`]*`|\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_|\[[^\]]+\]\([^\s)]+\))/g;
    let cursor=0,match;
    while((match=pattern.exec(text))){
      if(match.index>cursor)parent.appendChild(document.createTextNode(text.slice(cursor,match.index)));
      const token=match[0];let node=null;
      if(token.startsWith('`')){node=document.createElement('code');node.textContent=token.slice(1,-1)}
      else if(token.startsWith('**')||token.startsWith('__')){node=document.createElement('strong');appendInlineMarkdown(node,token.slice(2,-2))}
      else if(token.startsWith('*')||token.startsWith('_')){node=document.createElement('em');appendInlineMarkdown(node,token.slice(1,-1))}
      else{
        const parts=token.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/),url=parts?.[2];
        try{const parsed=new URL(url,location.href);if(['https:','http:','mailto:'].includes(parsed.protocol)){node=document.createElement('a');node.textContent=parts[1];node.href=parsed.href;node.target='_blank';node.rel='noopener noreferrer'}}catch{}
        if(!node)node=document.createTextNode(token);
      }
      parent.appendChild(node);cursor=pattern.lastIndex;
    }
    if(cursor<text.length)parent.appendChild(document.createTextNode(text.slice(cursor)));
  }
  function renderAssistantMarkdown(container,source){
    const lines=String(source??'').replace(/\r\n?/g,'\n').split('\n');let list=null,listType=null;
    const closeList=()=>{list=null;listType=null};
    lines.forEach(line=>{
      const bullet=line.match(/^\s*[*+-]\s+(.+)$/),number=line.match(/^\s*\d+[.)]\s+(.+)$/);
      if(bullet||number){
        const type=bullet?'ul':'ol';
        if(type!==listType){closeList();list=document.createElement(type);container.appendChild(list);listType=type}
        const li=document.createElement('li');appendInlineMarkdown(li,(bullet||number)[1]);list.appendChild(li);return;
      }
      closeList();
      if(!line){container.appendChild(document.createElement('br'));return}
      const p=document.createElement('p');appendInlineMarkdown(p,line);container.appendChild(p);
    });
  }
  function addMessageRow(message,index,{actions=true}={}){
    const box=$('dl-chat-messages'),row=document.createElement('div');row.className='dl-chat-row '+(message.role==='user'?'user':'assistant');row.dataset.messageId=message.id;
    const bubble=document.createElement('div');bubble.className='dl-chat-msg '+(message.role==='user'?'user':'assistant');bubble.dataset.messageId=message.id;if(message.role==='user')bubble.textContent=message.content||'';else renderAssistantMarkdown(bubble,message.content||'');row.appendChild(bubble);
    if(actions){const tools=document.createElement('div');tools.className='dl-chat-msg-tools';if(message.role==='user'){const edit=document.createElement('button');edit.type='button';edit.textContent='Edit';edit.addEventListener('click',()=>editChatMessage(index));tools.appendChild(edit)}const del=document.createElement('button');del.type='button';del.textContent='Delete';del.addEventListener('click',()=>deleteChatMessage(index));tools.appendChild(del);row.appendChild(tools)}
    box.appendChild(row);scrollChatToBottom();return bubble;
  }
  function addBubble(text,role,extra=''){const message={id:'msg-'+(crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)),role,content:text};const bubble=addMessageRow(message,-1,{actions:false});if(extra)bubble.classList.add(...extra.split(/\\s+/));return bubble}
  function addTypingRow(){const row=document.createElement('div');row.className='dl-chat-typing-row';row.dataset.typing='true';const bubble=document.createElement('div');bubble.className='dl-chat-msg assistant dl-thinking';bubble.textContent='Thinking';row.appendChild(bubble);$('dl-chat-messages').appendChild(row);scrollChatToBottom();return row}
  async function renderHistory(){
    const box=$('dl-chat-messages');box.replaceChildren();$('dl-chat-history-panel')?.remove();
    let userId=null;try{const {data:{session}}=await cloudClient.auth.getSession();userId=session?.user?.id||null}catch{}
    activeUserId=userId;
    const providerSelect=$('dl-ai-provider');
    if(providerSelect)providerSelect.value=userId&&localStorage.getItem('dl_ai_provider_'+userId)==='local'?'local':'gemini';
    setVoiceOutput(!!userId&&localStorage.getItem('dl_ai_voice_'+userId)==='1',false);
    const items=ensureMessageIds(userId?await loadConversations(userId):[]);if(userId)setHistory(userId,items);
    const canned=/^(hello!?\s*(i['’]m|it['’]s) daylight[.!]?.*|hello again!?\s*how['’]s everything going\?.*|hello!?\s*how can i help you make the most of your day today\?)$/i;
    const visible=items.filter(m=>!(m.role==='assistant'&&typeof m.content==='string'&&canned.test(m.content.trim())));
    if(!visible.length)addMessageRow({id:'welcome',role:'assistant',content:'Hello! I’m Daylight. I can help organise your day, think through decisions and understand your planner. What would you like to work on?'},-1,{actions:false});
    else visible.forEach(m=>addMessageRow(m,items.findIndex(x=>x.id===m.id)));
    scrollChatToBottom();
  }
  async function showConversationHistory(){
    const userId=activeUserId||((await cloudClient.auth.getSession()).data?.session?.user?.id);
    if(!userId)return;
    let rows=[];try{rows=await fetchConversations(userId)}catch(error){console.error('Daylight history load failed:',error);setStatus('History unavailable');return}
    const panel=document.createElement('div');panel.id='dl-chat-history-panel';panel.className='dl-chat-history';
    const head=document.createElement('div');head.className='dl-chat-history-head';const label=document.createElement('strong');label.textContent='Your conversations';const back=document.createElement('button');back.type='button';back.textContent='Back to chat';back.addEventListener('click',()=>panel.remove());head.append(label,back);panel.appendChild(head);
    if(!rows.length){const empty=document.createElement('p');empty.textContent='No saved conversations yet.';panel.appendChild(empty)}
    rows.forEach(row=>{
      const item=document.createElement('div');item.className='dl-chat-history-item';
      const openButton=document.createElement('button');openButton.type='button';openButton.className='dl-chat-history-open';
      const title=document.createElement('strong');title.textContent=row.title||'Daylight conversation';
      const date=document.createElement('small');const parsed=Date.parse(row.updated_at||row.created_at||'');date.textContent=Number.isFinite(parsed)?new Date(parsed).toLocaleString():'Date unavailable';openButton.append(title,date);
      openButton.addEventListener('click',()=>{activeUserId=userId;activeConversationId=row.id;localStorage.setItem(conversationIdKey(userId),row.id);const messages=ensureMessageIds(row.messages||[]);setHistory(userId,messages);panel.remove();const box=$('dl-chat-messages');box.replaceChildren();messages.forEach((message,index)=>addMessageRow(message,index));scrollChatToBottom();setStatus('Conversation loaded')});
      const rename=document.createElement('button');rename.type='button';rename.textContent='Rename';rename.addEventListener('click',async()=>{const next=prompt('Rename conversation:',row.title||'Daylight conversation');if(next===null||!next.trim())return;const result=await cloudClient.from('daylight_ai_conversations').update({title:next.trim().slice(0,80),updated_at:new Date().toISOString()}).eq('id',row.id).eq('user_id',userId);if(result.error){console.error('Daylight conversation rename failed:',result.error);setStatus('Rename failed');return}showConversationHistory()});
      const remove=document.createElement('button');remove.type='button';remove.textContent='Delete';remove.addEventListener('click',async()=>{if(!confirm('Delete this conversation permanently?'))return;const result=await cloudClient.from('daylight_ai_conversations').delete().eq('id',row.id).eq('user_id',userId);if(result.error){console.error('Daylight conversation delete failed:',result.error);setStatus('Delete failed');return}if(activeConversationId===row.id){activeConversationId=null;localStorage.removeItem(conversationIdKey(userId));setHistory(userId,[]);$('dl-chat-messages').replaceChildren()}showConversationHistory()});
      item.append(openButton,rename,remove);panel.appendChild(item);
    });
    $('dl-chat-panel').appendChild(panel);
  }
  function startNewChat(){
    if(!activeUserId)return;
    activeConversationId=null;localStorage.removeItem(conversationIdKey(activeUserId));setHistory(activeUserId,[]);
    $('dl-chat-history-panel')?.remove();$('dl-chat-messages').replaceChildren();
    addMessageRow({id:'welcome-'+Date.now(),role:'assistant',content:'Hello! I’m Daylight. What would you like to work on?'},-1,{actions:false});
    setStatus('New chat · not saved until your first message');
    $('dl-chat-input').focus();
  }
  function editChatMessage(index){const userId=window.cloudUser&&window.cloudUser.id;if(!userId)return;const items=getHistory(userId),item=items[index];if(!item||item.role!=='user')return;const next=prompt('Edit your message (this only updates chat history; it does not resend it):',item.content);if(next===null)return;if(!next.trim()){alert('Message cannot be empty.');return}items[index].content=next.trim();setHistory(userId,items);renderHistory()}
  function deleteChatMessage(index){const userId=window.cloudUser&&window.cloudUser.id;if(!userId)return;const items=getHistory(userId);if(!items[index]||!confirm('Delete this message from this device’s chat history?'))return;items.splice(index,1);setHistory(userId,items);renderHistory()}
  function setStatus(s){$('dl-chat-status').textContent=s}
  function setVoiceOutput(enabled,persist=true){
    const supported=!!(window.speechSynthesis&&window.SpeechSynthesisUtterance);
    voiceOutputEnabled=!!enabled&&supported;
    const button=$('dl-chat-voice');
    if(button){button.textContent=voiceOutputEnabled?'🔊 Voice on':'🔈 Voice off';button.setAttribute('aria-pressed',voiceOutputEnabled?'true':'false');button.setAttribute('aria-label',voiceOutputEnabled?'Disable voice replies':'Enable voice replies')}
    const userId=activeUserId||window.cloudUser?.id;
    if(persist&&userId)localStorage.setItem('dl_ai_voice_'+userId,voiceOutputEnabled?'1':'0');
    if(!voiceOutputEnabled)window.speechSynthesis?.cancel();
    return voiceOutputEnabled;
  }
  function speakAssistant(text){
    if(!voiceOutputEnabled||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
    window.speechSynthesis.cancel();
    const spoken=String(text||'').replace(/[*_#>]/g,' ').replace(/\s+/g,' ').trim();
    if(!spoken)return;
    const utterance=new window.SpeechSynthesisUtterance(spoken);
    utterance.lang='en-IN';utterance.rate=.96;utterance.pitch=1;
    const voices=window.speechSynthesis.getVoices?.()||[];
    const userId=activeUserId||window.cloudUser?.id||'guest';
    const preferred=localStorage.getItem('dl_ai_voice_choice_'+userId)||'';
    const selected=voices.find(voice=>voice.voiceURI===preferred);
    // Prefer a natural-sounding feminine English voice, prioritising Indian English
    // when the browser/operating system provides one. Voice inventories vary by device.
    const femaleHint=/female|woman|zira|samantha|aria|jenny|sonia|heera|priya|neerja|raveena|veena|kajal|google uk english female/i;
    const feminine=voices.filter(voice=>femaleHint.test(voice.name||''));
    const rank=voice=>{
      const lang=String(voice.lang||'').toLowerCase();
      return (lang==='en-in'?0:lang.startsWith('en-gb')?1:lang.startsWith('en-us')?2:lang.startsWith('en')?3:9)
        +(voice.localService?0:0.2);
    };
    const female=feminine.sort((a,b)=>rank(a)-rank(b))[0];
    const english=voices.find(voice=>/^en(-|_)/i.test(voice.lang||''));
    if(selected)utterance.voice=selected;
    else if(female)utterance.voice=female;
    else if(english)utterance.voice=english;
    utterance.rate=.94;utterance.pitch=1.08;
    utterance.onstart=()=>{setStatus('Speaking…');setOrbState('speaking')};
    utterance.onend=()=>{setStatus('Ready');setOrbState('idle')};
    utterance.onerror=()=>{setStatus('Voice playback is unavailable in this browser.');setOrbState('idle')};
    window.speechSynthesis.speak(utterance);
  }
  const orbNodes=()=>document.querySelectorAll('#dl-chat-launcher .dl-orb,.dl-chat-head .dl-orb,.dl-chat-orb-stage .dl-orb');
  function setExpression(expression){orbNodes().forEach(el=>{el.classList.remove('dl-expr-sleep','dl-expr-look','dl-expr-smile','dl-expr-laugh','dl-expr-think','dl-expr-surprise','dl-expr-shy','dl-expr-happy','dl-expr-annoyed');if(expression)el.classList.add('dl-expr-'+expression)})}
  function setOrbState(state){
    orbNodes().forEach(el=>{
      el.classList.remove('dl-state-idle','dl-state-listening','dl-state-thinking','dl-state-speaking');
      el.classList.add('dl-state-'+state);
    });
    if(state==='listening')setExpression('look');
    else if(state==='thinking')setExpression('think');
    else if(state==='speaking')setExpression('smile');
    else if(state==='idle'&&!document.querySelector('#dl-chat-launcher .dl-expr-sleep'))setExpression('neutral');
    lastOrbActivity=Date.now();scheduleSleep();
  }
  let idleTimer=null,lastOrbActivity=Date.now();
  function scheduleSleep(){
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>{
      if(Date.now()-lastOrbActivity>=60000){setExpression('sleep');setOrbStateClassOnly('idle');}
      else scheduleSleep();
    },60000);
  }
  function setOrbStateClassOnly(state){orbNodes().forEach(el=>{el.classList.remove('dl-state-listening','dl-state-thinking','dl-state-speaking');el.classList.add('dl-state-'+state)})}
  function wakeOrb(){lastOrbActivity=Date.now();setExpression('neutral');setOrbStateClassOnly('idle');scheduleSleep();}
  ['pointerdown','keydown','touchstart'].forEach(evt=>document.addEventListener(evt,()=>{lastOrbActivity=Date.now();if(document.querySelector('#dl-chat-launcher .dl-expr-sleep'))wakeOrb();else scheduleSleep()},{passive:true}));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)wakeOrb()});
  scheduleSleep();
  function proposalDescription(p){
    if(p.type==='add_note')return 'Notebook note: '+p.text;
    if(p.type==='save_memory')return 'Remember: '+p.content;
    if(p.type==='forget_memory')return 'Remove this saved memory: '+p.content;
    if(p.type==='create_event')return 'Calendar event: '+p.title+' · '+p.date;
    if(p.type==='add_task')return 'Task: '+p.title+' · '+p.category;
    if(p.type==='complete_task')return 'Mark completed: '+p.title;
    if(p.type==='edit_task')return 'Task: '+p.current_title+' → '+(p.new_title||p.current_title)+(p.category?' · '+p.category:'');
    if(p.type==='add_checklist_item')return 'Checklist item: '+p.item;
    if(p.type==='complete_checklist_item')return 'Complete checklist item: '+p.item;
    if(p.type==='remove_checklist_item')return 'Remove checklist item: '+p.item;
    return 'Requested planner change';
  }
  function showProposal(p){
    pendingProposal=p;
    const card=document.createElement('div');card.className='dl-chat-proposal';
    const heading=document.createElement('strong');heading.textContent=p.label||'Confirm this change';
    const detail=document.createElement('div');detail.textContent=proposalDescription(p);
    const actions=document.createElement('div');actions.className='dl-proposal-actions';
    const yes=document.createElement('button');yes.type='button';yes.textContent='Confirm & save';
    const no=document.createElement('button');no.type='button';no.className='cancel';no.textContent='Cancel';
    yes.addEventListener('click',confirmProposal);no.addEventListener('click',()=>{pendingProposal=null;card.remove();addBubble('No changes made.','assistant');setStatus('Ready');});
    actions.append(yes,no);card.append(heading,detail,actions);$('dl-chat-messages').appendChild(card);$('dl-chat-messages').scrollTop=$('dl-chat-messages').scrollHeight;
  }
  async function confirmProposal(){
    if(!pendingProposal)return;
    const proposal=pendingProposal;pendingProposal=null;
    const card=$('dl-chat-messages').querySelector('.dl-chat-proposal');
    if(card)card.remove();
    const bubble=addBubble('Saving your confirmed change…','assistant');
    $('dl-chat-send').disabled=true;setStatus('Saving securely…');setOrbState('thinking');
    try{
      const {data:{session}}=await cloudClient.auth.getSession();
      if(!session)throw new Error('Please sign in again.');
      const {data,error}=await cloudClient.functions.invoke('daylight-chat',{body:{confirmed:true,confirmAction:proposal}});
      if(error){let detail='';try{const p=await error.context?.json();detail=p?.error||''}catch{}throw new Error(detail||error.message);}
      if(!data?.saved)throw new Error(data?.error||'The change was not confirmed as saved.');
      bubble.textContent=data.reply||'Saved to your planner.';
      const userId=session.user.id,history=getHistory(userId);history.push({role:'assistant',content:bubble.textContent});setHistory(userId,history);
      const chatSaved=await saveConversation(userId,history);
      setStatus(chatSaved?'Saved · syncing planner':'Chat not saved');
      if(voiceOutputEnabled)speakAssistant(bubble.textContent);else{setOrbState('speaking');setExpression('surprise');setTimeout(()=>setOrbState('idle'),1500)}
    }catch(err){bubble.classList.add('error');bubble.textContent=err.message;setStatus('Save failed · no success reported');setOrbState('idle');}
    finally{$('dl-chat-send').disabled=false}
  }
  function localPlannerSnapshot(){
    const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback}catch{return fallback}};
    return {
      tasks:read('dl_tasks',[]),calendar:read('dl_events',[]),habits:read('dl_habits',[]),
      groceries:read('dl_groceries',[]),notes:read('dl_notes',''),rules:read('dl_rules',[]),
      habitHistory:read('dl_completion_by_date',{}),expenses:read('dl_expenses',[]),latestWeight:read('dl_weight',null),weightHistory:read('dl_weight_history',[]),fitnessSessions:read('dl_fitness_sessions',[]),
      activeSection:typeof active!=='undefined'?active:'Today',today:window.DaylightDailyProgress?.indiaDateKey(new Date())||new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date())
    };
  }
  async function sendLocal(message,history){
    const snapshot=localPlannerSnapshot();
    const {data:{session}}=await cloudClient.auth.getSession();
    if(!session)throw new Error('Please sign in again.');
    const {data:job,error:insertError}=await cloudClient
      .from('daylight_local_jobs')
      .insert({user_id:session.user.id,prompt:message,context:{snapshot,history:history.slice(-10)},status:'pending'})
      .select('id').single();
    if(insertError)throw new Error('Could not queue this message: '+insertError.message);
    setStatus('Waiting for your laptop’s local AI…');
    const started=Date.now();
    let sawProcessing=false;
    while(Date.now()-started<180000){
      await new Promise(resolve=>setTimeout(resolve,1500));
      const {data:current,error:readError}=await cloudClient
        .from('daylight_local_jobs')
        .select('status,response,error,updated_at')
        .eq('id',job.id).eq('user_id',session.user.id).single();
      if(readError)throw new Error('Could not check the local AI job: '+readError.message);
      if(current.status==='completed'&&current.response)return current.response;
      if(current.status==='failed')throw new Error(current.error||'The laptop agent could not answer.');
      if(current.status==='processing'){sawProcessing=true;setStatus('Your laptop is thinking…');const touched=Date.parse(current.updated_at||'');if(Number.isFinite(touched)&&Date.now()-touched>180000)throw new Error('The local AI worker stopped responding while processing. Restart Ollama and the Daylight local agent on your Windows laptop, then send your message again.');}
      if(current.status==='pending'&&Date.now()-started>30000)throw new Error('Your local AI worker appears to be offline. Start Ollama and run daylight-local-agent.ps1 on your Windows laptop. This message remains queued; send it again after the worker is online.');
    }
    throw new Error(sawProcessing?'The local AI worker did not finish within 3 minutes. Check Ollama on your Windows laptop.':'Your local AI worker appears to be offline. Start Ollama and run daylight-local-agent.ps1 on your Windows laptop.');
  }
  let sending=false;
  async function send(){
    const input=$('dl-chat-input'),message=input.value.trim();
    if(!message||sending)return;
    if(typeof cloudClient==='undefined'){setStatus('Planner is still connecting. Please wait a moment.');return}
    sending=true;$('dl-chat-send').disabled=true;
    setStatus('Connecting securely to Daylight…');setOrbState('thinking');
    let typingRow=null,timeoutId=null;
    try{
      const {data:{session},error:sessionError}=await cloudClient.auth.getSession();
      if(sessionError)throw new Error('Could not verify your sign-in. Please try again.');
      if(!session)throw new Error('Please sign in to use Daylight.');
      const userId=session.user.id,history=getHistory(userId);
      history.push({id:'msg-'+(crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)),role:'user',content:message});setHistory(userId,history);
      addMessageRow(history[history.length-1],history.length-1);input.value='';
      typingRow=addTypingRow();
      const provider=$('dl-ai-provider')?.value==='local'?'local':'gemini';
      localStorage.setItem('dl_ai_provider_'+userId,provider);
      let result;
      if(provider==='local'){
        setStatus('Local Ollama · read-only · waiting for your laptop…');
        const localReply=await sendLocal(message,history.slice(0,-1));
        result={reply:localReply};
      }else{
        setStatus('Daylight is thinking…');
        const invokePromise=cloudClient.functions.invoke('daylight-chat',{body:{message,history:history.slice(-12)}});
        timeoutId=null;
        const timeoutPromise=new Promise((_,reject)=>{timeoutId=setTimeout(()=>reject(new Error('Daylight AI took too long to respond. Please check your connection and try again.')),35000)});
        const response=await Promise.race([invokePromise,timeoutPromise]);
        clearTimeout(timeoutId);
        const {data,error}=response;
        if(error){
          let detail='';
          try{const payload=await error.context?.json();detail=payload?.error||payload?.message||''}catch{}
          throw new Error(detail||error.message||'The AI service could not respond.');
        }
        result=data;
      }
      if(!result||typeof result.reply!=='string')throw new Error('Daylight returned an unexpected response. Please try again.');
      typingRow?.remove();typingRow=null;
      const assistantMessage={id:'msg-'+(crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)),role:'assistant',content:result.reply};
      history.push(assistantMessage);setHistory(userId,history);
      addMessageRow(assistantMessage,history.length-1);scrollChatToBottom();
      if(result.actionProposal)showProposal(result.actionProposal);
      const chatSaved=await saveConversation(userId,history);
      if(chatSaved)setStatus('Ready');
      if(voiceOutputEnabled)speakAssistant(result.reply);else{setOrbState('speaking');setTimeout(()=>setOrbState('idle'),1600)}
    }catch(error){
      typingRow?.remove();typingRow=null;
      const errorMessage={id:'msg-'+(crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)),role:'assistant',content:error instanceof Error?error.message:'Daylight could not complete that request.'};
      addMessageRow(errorMessage,-1,{actions:false});$('dl-chat-messages').lastElementChild?.querySelector('.dl-chat-msg')?.classList.add('error');
      setStatus('Not sent · check your connection and try again');setOrbState('idle');scrollChatToBottom();
    }finally{
      if(timeoutId)clearTimeout(timeoutId);
      typingRow?.remove();
      sending=false;$('dl-chat-send').disabled=false;
    }
  }
  $('dl-chat-new').addEventListener('click',startNewChat);
  $('dl-chat-history').addEventListener('click',showConversationHistory);
  $('dl-chat-send').addEventListener('click',send);
  $('dl-ai-provider').addEventListener('change',()=>{
    const provider=$('dl-ai-provider').value;
    const userId=activeUserId||window.cloudUser?.id;
    if(userId)localStorage.setItem('dl_ai_provider_'+userId,provider);
    setStatus(provider==='local'?'Local Ollama is read-only and needs your Windows agent running.':'Gemini Cloud is ready.');
  });
  $('dl-chat-voice').addEventListener('click',()=>{
    const enabling=!voiceOutputEnabled;
    const enabled=setVoiceOutput(enabling,true);
    setStatus(enabling&&!enabled?'Voice playback is not supported in this browser.':enabled?'Voice replies enabled.':'Voice replies disabled.');
  });
  $('dl-chat-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});
  $('dl-chat-mic').addEventListener('click',()=>{
    const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Speech){setStatus('Speech recognition is not supported in this browser. Type your message instead.');return}
    const rec=new Speech();rec.lang='en-IN';rec.interimResults=false;setStatus('Listening…');setOrbState('listening');
    rec.onresult=e=>{$('dl-chat-input').value=e.results[0][0].transcript;setStatus('Voice captured. Review and tap Send.');setOrbState('idle')};
    rec.onerror=e=>{setStatus('Voice input unavailable: '+e.error);setOrbState('idle')};rec.onend=()=>setOrbState('idle');rec.start();
  });
  window.addEventListener('storage',e=>{if(e.key&&e.key.startsWith('dl_ai_chat_')&&panel.classList.contains('open'))renderHistory()});
  if(typeof cloudClient!=='undefined'){
    cloudClient.auth.getSession().then(({data})=>{chatSessionActive=!!data.session;launcher.style.display=chatSessionActive?'grid':'none'});
    cloudClient.auth.onAuthStateChange((_event,session)=>{chatSessionActive=!!session;launcher.style.display=chatSessionActive?'grid':'none';if(!session)close()});
  } else { launcher.style.display='none'; }
})();