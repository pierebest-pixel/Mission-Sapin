export const CSS = `
#manoir{position:fixed;inset:0;z-index:50;overflow:hidden;background:#060607;color:#f3e7cf;font-family:Baskerville,"Libre Baskerville",Georgia,serif;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
#manoir *{box-sizing:border-box}
#manoir>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#manoir .grain{position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 50% 48%,#0000 52%,#000000a8 100%)}
#manoir .bande{position:absolute;left:0;right:0;height:0;background:#000;transition:height .7s;pointer-events:none;z-index:3}
#manoir .bande.h{top:0}#manoir .bande.b{bottom:0}
#manoir.film .bande{height:9%}
#manoir button{font:inherit;color:inherit;cursor:pointer;-webkit-appearance:none;touch-action:manipulation}
#manoir button:focus-visible{outline:3px solid #ffd98a;outline-offset:3px}
#manoir .quitter{position:absolute;z-index:30;top:calc(10px + env(safe-area-inset-top));right:12px;width:46px;height:46px;border-radius:50%;background:#0b0a09c4;border:1.5px solid #c9a05c;font-size:24px;line-height:1;padding:0}
#manoir .accueil{position:absolute;inset:0;z-index:12;overflow:hidden;transition:opacity .7s}
#manoir .accueil>img{position:absolute;left:50%;top:0;height:100%;transform:translateX(-50%);animation:mnz 26s ease-in-out infinite alternate;transform-origin:50% 62%;filter:saturate(.7) contrast(1.06)}
#manoir .accueil canvas{position:absolute;inset:0;width:100%;height:100%}
@keyframes mnz{to{scale:1.09}}
#manoir .titre{position:absolute;left:0;right:0;top:calc(66px + env(safe-area-inset-top));text-align:center;padding:0 16px;text-shadow:0 3px 14px #000,0 0 3px #000}
#manoir .titre small{display:block;font-size:18px;letter-spacing:.16em;text-transform:uppercase;color:#e2b873}
#manoir .titre h1{font-size:clamp(34px,10.4vw,46px);line-height:1.02;margin:8px 0 0;font-weight:700}
#manoir .barre{position:absolute;z-index:6;left:0;right:0;bottom:0;padding:30px 14px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(#07080a00,#07080ae0 40%);display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none;transition:opacity .4s}
#manoir .phrase{margin:0;text-align:center;font-size:20px;line-height:1.3;min-height:26px;text-shadow:0 2px 6px #000,0 0 2px #000;max-width:360px}
#manoir .bouton{pointer-events:auto;min-height:54px;padding:12px 28px;font-size:21px;font-weight:700;color:#fff3dc;background:linear-gradient(#a3171a,#6c0b0f);border:1.5px solid #e0ab5e;border-radius:3px;box-shadow:0 8px 22px #000a,inset 0 1px 0 #ff8c7a66;letter-spacing:.02em}
#manoir .bouton.sobre{background:linear-gradient(#26221d,#12100e)}
#manoir .bouton[disabled]{filter:grayscale(1) brightness(.7)}
#manoir .cases{display:flex;gap:12px}
#manoir .case{width:58px;height:58px;padding:0;border:1.5px solid #8d7142;background:#0d0c0bd8 center/cover;border-radius:4px;display:grid;place-items:center;font-size:27px;color:#8d7142;box-shadow:0 4px 14px #000a,inset 0 0 12px #000}
#manoir .case.la{border-color:#ffd98a;pointer-events:auto}
#manoir .agir{position:absolute;z-index:7;left:50%;bottom:calc(178px + env(safe-area-inset-bottom));transform:translateX(-50%);transition:opacity .25s;white-space:nowrap}
#manoir .agir.non{opacity:0;pointer-events:none}
#manoir .signe{position:absolute;z-index:4;left:0;top:0;width:64px;height:64px;margin:-32px 0 0 -32px;pointer-events:none;transition:opacity .3s}
#manoir .signe i{position:absolute;inset:8px;border:2.5px solid #ffd98a;border-radius:50%;box-shadow:0 0 14px #ffb03a,inset 0 0 10px #ffb03a88;animation:mnp 1.5s ease-out infinite}
#manoir .signe b{position:absolute;inset:0;display:none;filter:drop-shadow(0 0 7px #ffa51f) drop-shadow(0 2px 2px #000)}
#manoir .signe.bord i{display:none}#manoir .signe.bord b{display:block}
#manoir .signe b:before{content:"";position:absolute;left:12px;top:10px;width:42px;height:44px;background:linear-gradient(90deg,#c98a2c,#ffe6a8);clip-path:polygon(0 0,100% 50%,0 100%,26% 50%);animation:mnf .8s ease-in-out infinite alternate}
@keyframes mnp{from{transform:scale(.45);opacity:1}to{transform:scale(1.15);opacity:0}}
@keyframes mnf{to{translate:7px 0}}
#manoir .manche{position:absolute;z-index:4;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;border:2px solid #e2b87366;background:#0b0a0944;pointer-events:none;opacity:0;transition:opacity .2s}
#manoir .manche:after{content:"";position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#e9c98d,#7a5422);box-shadow:0 4px 12px #000a;transform:translate(var(--x,0),var(--y,0))}
#manoir .carte{position:absolute;inset:0;z-index:9;display:grid;align-items:end;justify-items:center;padding-bottom:calc(16px + env(safe-area-inset-bottom));opacity:0;pointer-events:none;transition:opacity .35s}
#manoir .carte.la{opacity:1;pointer-events:auto}
#manoir .fiche{width:min(340px,88vw);background:#e9dcc0;color:#1b1510;padding:16px 16px 16px;box-shadow:0 24px 60px #000,0 0 0 1px #0008;text-align:center;background-image:radial-gradient(#0000 60%,#6b4a1e33),repeating-linear-gradient(3deg,#0000 0 3px,#8a6a3a0d 3px 4px)}
#manoir .fiche h2{font-size:26px;margin:0 0 5px;line-height:1.15}
#manoir .fiche p{font-size:20px;line-height:1.3;margin:0}
#manoir .fiche .bouton{margin-top:13px;width:100%}
#manoir .bas{position:absolute;z-index:9;left:0;right:0;bottom:0;padding:44px 18px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(#0a090800,#0a0908ee 20%);text-align:center;opacity:0;pointer-events:none;transition:opacity .3s}
#manoir .bas.la{opacity:1;pointer-events:auto}
#manoir .bas h2{margin:0;font-size:27px;line-height:1.1}
#manoir .bas .role{margin:2px 0 8px;font-size:18px;color:#e2b873;font-style:italic}
#manoir .bas .mot{margin:0 auto 10px;font-size:19px;line-height:1.28;max-width:350px}
#manoir .traits{display:flex;flex-wrap:wrap;gap:6px 7px;justify-content:center;margin:0 0 13px;padding:0;list-style:none}
#manoir .traits li{font-size:17px;padding:5px 10px;border:1px solid #9b7a45;background:#1a1613}
#manoir .rang{display:flex;gap:10px;justify-content:center}
#manoir .rang .bouton{flex:1;max-width:220px;padding:12px 8px}
#manoir .rang .bouton:only-child{max-width:310px}
#manoir .voile{position:absolute;inset:0;z-index:20;background:#050506;pointer-events:none;transition:opacity .5s}
@media (max-height:700px){#manoir .phrase{font-size:19px}#manoir .case{width:50px;height:50px}#manoir .titre{top:calc(52px + env(safe-area-inset-top))}#manoir .bas .mot{margin-bottom:8px;font-size:18px}#manoir .agir{bottom:calc(160px + env(safe-area-inset-bottom))}}
@media (prefers-reduced-motion:reduce){#manoir *{animation:none!important;transition-duration:.01s!important}}`;
