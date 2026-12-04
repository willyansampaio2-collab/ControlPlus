import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";

// Divide a diferença em dias, horas, minutos e segundos.
export function partesDoTempo(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    dias: Math.floor(total / 86_400),
    horas: Math.floor((total % 86_400) / 3600),
    minutos: Math.floor((total % 3600) / 60),
    segundos: total % 60,
  };
}

// Contador que anda a cada segundo desde o início (AAAA-MM-DD, meia-noite local).
// desde = null: ainda não há registro; mostra zeros parados e um convite.
export default function ContadorAoVivo({ desde }: { desde: string | null }) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    if (desde === null) return;
    setAgora(Date.now());
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, [desde]);

  let inicio = agora;
  if (desde !== null) {
    const [a, m, d] = desde.split("-").map(Number);
    inicio = new Date(a, m - 1, d).getTime();
  }
  const partes = partesDoTempo(agora - inicio);
  const blocos = [
    { valor: partes.dias, rotulo: "dias" },
    { valor: partes.horas, rotulo: "horas" },
    { valor: partes.minutos, rotulo: "min" },
    { valor: partes.segundos, rotulo: "seg" },
  ];

  return (
    <View>
      <View style={styles.linha} accessibilityLabel={`${partes.dias} dias, ${partes.horas} horas e ${partes.minutos} minutos sem recaída`}>
        {blocos.map((b) => (
          <View key={b.rotulo} style={styles.bloco}>
            <Text style={styles.valor}>{String(b.valor).padStart(2, "0")}</Text>
            <Text style={styles.rotulo}>{b.rotulo}</Text>
          </View>
        ))}
      </View>
      {desde === null && <Text style={styles.aviso}>O contador começa no seu primeiro registro.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: "row", gap: 8, marginTop: 10 },
  bloco: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: "rgba(10, 6, 35, 0.6)",
    borderWidth: 1,
    borderColor: "rgba(34, 211, 238, 0.35)",
  },
  valor: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 22, textShadowColor: "rgba(34, 211, 238, 0.7)", textShadowRadius: 10 },
  aviso: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, marginTop: 8, textAlign: "center" },
  rotulo: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 11 },
});
