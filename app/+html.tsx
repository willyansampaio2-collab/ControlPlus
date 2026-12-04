import { ScrollViewStyleReset } from "expo-router/html";
import { type PropsWithChildren } from "react";

// HTML base da versão web (só roda no build web, não no celular).
// Liga o manifesto do PWA e registra o service worker (public/sw.js).
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, shrink-to-fit=no, viewport-fit=cover" />
        <meta name="theme-color" content="#9D4EDD" />
        <meta name="description" content="Acompanhe e controle vícios e hábitos prejudiciais." />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="ControlPlus" />
        <link rel="manifest" href={`${BASE}/manifest.json`} />
        <link rel="apple-touch-icon" href={`${BASE}/icons/apple-touch-icon.png`} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: estiloSemZoom }} />
        <script dangerouslySetInnerHTML={{ __html: registrarServiceWorker }} />
        <script dangerouslySetInnerHTML={{ __html: bloquearZoom }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

// Caminho de publicação (ex.: "/ControlPlus" no GitHub Pages); vazio localmente.
const BASE = process.env.EXPO_BASE_URL ?? "";

// Sem zoom no app web/PWA (o app já é desenhado para o tamanho do celular):
// - o viewport acima trava a escala em 1;
// - text-size-adjust impede o navegador de aumentar o texto sozinho;
// - touch-action deixa só rolar (sem pinça e sem duplo toque para ampliar);
// - campos com fonte de 16px: com menos que isso o iPhone amplia a tela ao
//   tocar no campo e ela continua ampliada depois (o "abre com zoom");
// - barra de rolagem escondida (a rolagem continua funcionando), como num app;
// - sem o contorno branco do navegador no campo em foco (o Campo destaca a
//   borda em roxo no lugar) e sem o fundo amarelo/azul do preenchimento automático.
const estiloSemZoom = `
body{background-color:#05031A;}
html,body{-webkit-text-size-adjust:100%;text-size-adjust:100%;touch-action:pan-x pan-y;}
input,textarea,select{font-size:16px !important;}
input,textarea{outline:none;background-color:transparent;}
input:-webkit-autofill,input:-webkit-autofill:hover,input:-webkit-autofill:focus{-webkit-text-fill-color:#FFFFFF;caret-color:#FFFFFF;-webkit-box-shadow:0 0 0 1000px transparent inset;transition:background-color 99999s ease-in-out 0s;}
input:autofill{filter:none;}
*{scrollbar-width:none;-ms-overflow-style:none;}
*::-webkit-scrollbar{display:none;width:0;height:0;}
`;

// O Safari do iPhone ignora user-scalable=no; estes eventos bloqueiam a pinça nele.
const bloquearZoom = `
["gesturestart","gesturechange","gestureend"].forEach(function (nome) {
  document.addEventListener(nome, function (e) { e.preventDefault(); }, { passive: false });
});
document.addEventListener("touchmove", function (e) {
  if (e.touches && e.touches.length > 1) e.preventDefault();
}, { passive: false });
`;

const registrarServiceWorker = `
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("${BASE}/sw.js").catch(function (erro) {
      console.warn("Service worker não registrado:", erro);
    });
  });
}
`;
