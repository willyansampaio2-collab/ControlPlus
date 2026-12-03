// Configuração dinâmica do Expo: parte de app.json e acrescenta o que depende do ambiente.
// EXPO_BASE_URL: caminho onde o site fica publicado. No GitHub Pages o app
// fica em /ControlPlus; localmente fica vazio (raiz do servidor).
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.EXPO_BASE_URL || "" },
});
