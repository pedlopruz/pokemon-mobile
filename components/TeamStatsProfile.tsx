// components/TeamStatsProfile.tsx
import { View, Text, StyleSheet } from "react-native";
import { TeamStatsAnalysis } from "../logic/team-generator";

export const TeamStatsProfile = ({ data }: { data: TeamStatsAnalysis }) => {
  const totalDamage = data.physical + data.special;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📈 Perfil del equipo</Text>

      {/* Ofensivo vs defensivo */}
      <Text style={styles.subtitle}>⚔️ Ofensa vs Defensa</Text>
      <Bar label="Ofensa" value={data.offense} max={data.offense + data.defense} color="#EF4444" />
      <Bar label="Defensa" value={data.defense} max={data.offense + data.defense} color="#3B82F6" />

      {/* Físico vs Especial */}
      <Text style={styles.subtitle}>💥 Daño</Text>
      <Bar label="Físico" value={data.physical} max={totalDamage} color="#F97316" />
      <Bar label="Especial" value={data.special} max={totalDamage} color="#A855F7" />

      {/* Velocidad */}
      <Text style={styles.subtitle}>⚡ Velocidad media</Text>
      <Text style={styles.text}>
        {data.speedAvg.toFixed(1)} → Equipo {data.speedProfile}
      </Text>

      {/* Recomendaciones */}
      {data.recommendations.length > 0 && (
        <>
          <Text style={styles.subtitle}>🧠 Recomendaciones</Text>
          {data.recommendations.map((rec, i) => (
            <Text key={i} style={styles.recommendation}>• {rec}</Text>
          ))}
        </>
      )}
    </View>
  );
};

const Bar = ({
  label,
  value,
  max,
  color,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
}) => (
  <View style={styles.barRow}>
    <Text style={styles.barLabel}>{label}</Text>
    <View style={styles.barBg}>
      <View style={[styles.barFill, { width: `${(value / max) * 100}%`, backgroundColor: color }]} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#991B1B",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },
  title: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    color: "#FFF",
    fontWeight: "bold",
    marginTop: 8,
  },
  text: { color: "#FFF", marginTop: 4 },
  recommendation: { color: "#FDE68A", marginTop: 2 },
  barRow: { marginVertical: 4 },
  barLabel: { color: "#FFF", marginBottom: 2 },
  barBg: {
    height: 10,
    backgroundColor: "#7F1D1D",
    borderRadius: 6,
    overflow: "hidden",
  },
  barFill: { height: "100%" },
});
