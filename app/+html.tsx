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
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover" />
        <meta name="theme-color" content="#9D4EDD" />
        <meta name="description" content="Acompanhe e controle vícios e hábitos prejudiciais." />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="ControlPlus" />
        <link rel="manifest" href={`${BASE}/manifest.json`} />
        <link rel="apple-touch-icon" href={`${BASE}/icons/apple-touch-icon.png`} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: "body{background-color:#05031A;}" }} />
        <script dangerouslySetInnerHTML={{ __html: registrarServiceWorker }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

// Caminho de publicação (ex.: "/ControlPlus" no GitHub Pages); vazio localmente.
const BASE = process.env.EXPO_BASE_URL ?? "";

const registrarServiceWorker = `
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("${BASE}/sw.js").catch(function (erro) {
      console.warn("Service worker não registrado:", erro);
    });
  });
}
`;
