// components/TeamAnalysis.tsx
import { View, Text, StyleSheet } from "react-native";
import { TeamTypeAnalysis } from "../logic/team-generator";

export const TeamAnalysis = ({
  data,
  teamSize,
}: {
  data: TeamTypeAnalysis[];
  teamSize: number;
}) => {
  const dangerThreshold = teamSize <= 3 ? 1 : teamSize <= 5 ? 2 : 3;
  const strongThreshold = dangerThreshold;

  const dangerous = data.filter(d => d.weak >= dangerThreshold);
  const strong = data.filter(d => d.resist + d.immune >= strongThreshold);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📊 Análisis del equipo</Text>

      {dangerous.length === 0 && strong.length === 0 && (
        <Text style={styles.emptyText}>
          Este equipo no tiene debilidades ni fortalezas destacadas
        </Text>
      )}

      {dangerous.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Debilidades importantes</Text>
          {dangerous.map(d => (
            <TypeBar
              key={d.type}
              label={d.type}
              value={d.weak}
              max={teamSize}
              color="#EF4444"
            />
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
              max={teamSize}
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
    <View style={styles.barBackground}>
      <View
        style={[
          styles.barFill,
          { width: `${(value / max) * 100}%`, backgroundColor: color },
        ]}
      />
    </View>
    <Text style={styles.barValue}>
      {value}/{max}
    </Text>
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
    marginBottom: 8,
    textAlign: "center",
  },
  sectionTitle: {
    color: "#FFF",
    fontWeight: "bold",
    marginTop: 8,
    marginBottom: 4,
  },
  emptyText: {
    color: "#FFF",
    fontStyle: "italic",
    textAlign: "center",
    marginVertical: 8,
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
