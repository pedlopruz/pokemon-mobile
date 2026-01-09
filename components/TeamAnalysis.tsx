// components/TeamAnalysis.tsx
import { View, Text, StyleSheet } from "react-native";
import { TeamTypeAnalysis } from "../logic/team-generator";

const MAX_TEAM = 6;

export const TeamAnalysis = ({ data }: { data: TeamTypeAnalysis[] }) => {
  const dangerous = data.filter(d => d.weak >= 3);
  const strong = data.filter(d => d.resist + d.immune >= 3);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📊 Análisis del equipo</Text>

      {dangerous.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Debilidades importantes</Text>
          {dangerous.map(d => (
            <TypeBar key={d.type} label={d.type} value={d.weak} color="#EF4444" />
          ))}
        </>
      )}

      {strong.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Fortalezas del equipo</Text>
          {strong.map(d => (
            <TypeBar
              key={d.type}
              label={d.type}
              value={d.resist + d.immune}
              color="#22C55E"
            />
          ))}
        </>
      )}
    </View>
  );
};

const TypeBar = ({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) => {
  return (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.barBackground}>
        <View style={[styles.barFill, { width: `${(value / MAX_TEAM) * 100}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.barValue}>{value}/6</Text>
    </View>
  );
};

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
    marginBottom: 8,
    textAlign: "center",
  },
  sectionTitle: {
    color: "#FFF",
    fontWeight: "bold",
    marginTop: 8,
    marginBottom: 4,
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 4,
  },
  barLabel: {
    width: 70,
    color: "#FFF",
    textTransform: "capitalize",
  },
  barBackground: {
    flex: 1,
    height: 10,
    backgroundColor: "#7F1D1D",
    borderRadius: 6,
    overflow: "hidden",
    marginHorizontal: 6,
  },
  barFill: {
    height: "100%",
    borderRadius: 6,
  },
  barValue: {
    color: "#FFF",
    width: 40,
    textAlign: "right",
  },
});
