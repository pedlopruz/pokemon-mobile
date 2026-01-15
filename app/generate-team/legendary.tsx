import { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Alert
} from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  generateTeamNumberLegendaryAndMegaEvolution,
  generateTeamTxt,
  analyzeTeamTypes,
  analyzeTeamStats,
} from "../../logic/team-generator";
import { Pokemon } from "../../logic/pokedex";
import { TeamAnalysis } from "../../components/TeamAnalysis";
import { TeamStatsProfile } from "../../components/TeamStatsProfile";
import { saveTeam } from "../../logic/team-saves";
const typeColors: Record<string, string> = {
  fire: "#f51111ff",
  water: "#3B82F6",
  grass: "#22C55E",
  electric: "#FACC15",
  ice: "#67E8F9",
  fighting: "#ea580cff",
  poison: "#A855F7",
  ground: "#B45309",
  flying: "#818CF8",
  psychic: "#EC4899",
  bug: "#84CC16",
  rock: "#6B7280",
  ghost: "#4338CA",
  dragon: "#7C3AED",
  dark: "#374151",
  steel: "#9CA3AF",
  fairy: "#F9A8D4",
  normal: "#D1D5DB",
};

export default function GenerateLegendaryTeamScreen() {
  const [legendaryCount, setLegendaryCount] = useState(1);
  const [teamSize, setTeamSize] = useState(6);
  const [team, setTeam] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(false);
  const [isMega, setIsMega] = useState(false);
  const [saved, setSaved] = useState(false)

  const [buildPages, setBuildPages] = useState<Record<number, number>>({});
  const [selectedBuilds, setSelectedBuilds] = useState<Record<number, number>>({});
  const BUILDS_PER_PAGE = 1;

  /* 🔥 Animación toggle Mega */
  const megaAnim = useRef(new Animated.Value(0)).current;

  /* 🟢 Fetch inicial */
  useEffect(() => {
    fetchTeam(legendaryCount, teamSize, isMega);
  }, []);

  /* 🔥 Animación sincronizada con estado */
  useEffect(() => {
    Animated.timing(megaAnim, {
      toValue: isMega ? 1 : 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [isMega]);

  /* 🔄 Generar equipo */
  const fetchTeam = async (legendaryNum: number, size: number, mega: boolean) => {
    try {
      setLoading(true);
      const data = await generateTeamNumberLegendaryAndMegaEvolution(
        legendaryNum, // legendarios
        size,         // TEAMSIZE
        mega          // allowMega
      );

      setTeam(data);

      const pages: Record<number, number> = {};
      const selections: Record<number, number> = {};

      data.forEach((p) => {
        pages[p.id] = 1;
        if (p.builds?.length) selections[p.id] = p.builds[0].id;
      });

      setBuildPages(pages);
      setSelectedBuilds(selections);
    } catch (err) {
      console.error("Error generando equipo legendario:", err);
      setTeam([]);
    } finally {
      setLoading(false);
    }
  };

  /* 🔁 Builds */
  const changeBuildPage = (pokemonId: number, delta: number, totalPages: number) => {
    setBuildPages((prev) => ({
      ...prev,
      [pokemonId]: Math.min(
        Math.max(1, (prev[pokemonId] || 1) + delta),
        totalPages
      ),
    }));
  };

  const selectBuild = (pokemonId: number, buildId: number) => {
    setSelectedBuilds((prev) => ({ ...prev, [pokemonId]: buildId }));
  };

  /* 📥 Descargar TXT */
  const downloadTxt = async () => {
    try {
      const txtContent = await generateTeamTxt(team);
      const fileUri = `${FileSystem.documentDirectory}team.txt`;
      await FileSystem.writeAsStringAsync(fileUri, txtContent, {
        encoding: "utf8",
      });
      await Sharing.shareAsync(fileUri);
    } catch (err) {
      console.error("Error generando o compartiendo el TXT:", err);
    }
  };

  /* 🔄 Toggle Mega (solo cambia estado) */
  const toggleMega = () => {
    setIsMega((prev) => {
      const newMega = !prev;
      fetchTeam(legendaryCount, teamSize, newMega);
      return newMega;
    });
  };

  /* 🔄 Selector legendarios */
  const increaseLegendaryCount = () => {
    if (legendaryCount < teamSize) {
      const value = legendaryCount + 1;
      setLegendaryCount(value);
      fetchTeam(value, teamSize, isMega);
    }
  };

  const decreaseLegendaryCount = () => {
    if (legendaryCount > 0) {
      const value = legendaryCount - 1;
      setLegendaryCount(value);
      fetchTeam(value, teamSize, isMega);
    }
  };

  /* 🔄 Tamaño equipo */
  const increaseTeamSize = () => {
    if (teamSize < 6) {
      const value = teamSize + 1;
      setTeamSize(value);
      fetchTeam(legendaryCount, value, isMega);
    }
  };

  const decreaseTeamSize = () => {
    if (teamSize > 2) {
      const value = teamSize - 1;
      setTeamSize(value);
      fetchTeam(legendaryCount, value, isMega);
    }
  };

  const handleSaveTeam = async () => {
    try {
      const ahora = new Date();
      const opciones = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      } as const;
      let name = `Equipo ${ahora.toLocaleString('es-ES', opciones)}`;
      
      await saveTeam(team, name);
      setSaved(true);
      Alert.alert("Equipo guardado", "Tu equipo se ha guardado correctamente.");
    } catch (err) {
      console.error("Error guardando equipo:", err);
      Alert.alert("Error", "No se pudo guardar el equipo.");
    }
  };

  {loading && (
  <View style={styles.loadingOverlay}>
    <ActivityIndicator size="large" color="#FFF" />
    <Text style={styles.loading}>Generando equipo legendario...</Text>
  </View>
)}

  return (
    <SafeAreaView style={styles.safe}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
    >
      {/* Selector legendarios */}
      <View style={styles.centeredContainer}>
        <Text style={styles.label}>Número de legendarios:</Text>
        <View style={styles.sizeControls}>
          <TouchableOpacity
            disabled={legendaryCount === 0}
            onPress={decreaseLegendaryCount}
          >
            <Text style={styles.sizeBtn}>−</Text>
          </TouchableOpacity>
          <Text style={styles.sizeValue}>{legendaryCount}</Text>
          <TouchableOpacity
            disabled={legendaryCount === teamSize}
            onPress={increaseLegendaryCount}
          >
            <Text style={styles.sizeBtn}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Toggle Mega */}
      <View style={styles.megaContainer}>
        <Text style={styles.megaLabel}>Mega Evolución</Text>
        <TouchableOpacity onPress={toggleMega}>
          <Animated.View
            style={[
              styles.megaToggle,
              {
                backgroundColor: megaAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["#E5E7EB", "#22C55E"],
                }),
              },
            ]}
          >
            <Animated.View
              style={[
                styles.megaKnob,
                {
                  transform: [
                    {
                      translateX: megaAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [2, 34],
                      }),
                    },
                  ],
                },
              ]}
            />
          </Animated.View>
        </TouchableOpacity>
        <Text style={styles.megaStatus}>
          {isMega ? "Activada" : "Desactivada"}
        </Text>
      </View>

      {/* Tamaño equipo */}
      <View style={styles.centeredContainer}>
        <Text style={styles.label}>Tamaño del equipo:</Text>
        <View style={styles.sizeControls}>
          <TouchableOpacity
            disabled={teamSize === 2}
            onPress={decreaseTeamSize}
          >
            <Text style={styles.sizeBtn}>−</Text>
          </TouchableOpacity>
          <Text style={styles.sizeValue}>{teamSize}</Text>
          <TouchableOpacity
            disabled={teamSize === 6}
            onPress={increaseTeamSize}
          >
            <Text style={styles.sizeBtn}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {team.length > 0 && (
        <>
          <TeamAnalysis data={analyzeTeamTypes(team)} teamSize={teamSize} />
          <TeamStatsProfile data={analyzeTeamStats(team)} />
          {/* Guardar */}
                    <TouchableOpacity
                      style={[styles.saveBtn, saved && styles.saveBtnDisabled]}
                      onPress={handleSaveTeam}
                      disabled={saved}
                    >
                      <Text style={styles.saveText}>
                        {saved ? "Equipo guardado ✔" : "Guardar equipo"}
                      </Text>
                    </TouchableOpacity>
        </>
      )}

      {team.length > 0 && (
        <TouchableOpacity style={styles.downloadBtn} onPress={downloadTxt}>
          <Text style={styles.downloadText}>Descargar TXT del equipo</Text>
        </TouchableOpacity>
      )}

      {team.map((pokemon) => {
        const totalPages = Math.ceil(
          (pokemon.builds?.length || 0) / BUILDS_PER_PAGE
        );
        const page = buildPages[pokemon.id] || 1;
        const start = (page - 1) * BUILDS_PER_PAGE;
        const builds =
          pokemon.builds?.slice(start, start + BUILDS_PER_PAGE) || [];

        return (
          <View key={pokemon.id} style={styles.card}>
            <Image source={{ uri: pokemon.spriteUrl }} style={styles.sprite} />
            <Text style={styles.name}>{pokemon.name}</Text>
            <Text style={styles.number}>#{pokemon.pokedexNumber}</Text>

            <View style={styles.types}>
              {pokemon.types.map((type) => (
                <View
                  key={type}
                  style={[
                    styles.typeBadge,
                    { backgroundColor: typeColors[type] || "#999" },
                  ]}
                >
                  <Text style={styles.typeText}>{type}</Text>
                </View>
              ))}
            </View>

            {builds.map((build) => (
              <TouchableOpacity
                key={build.id}
                style={[
                  styles.buildCard,
                  selectedBuilds[pokemon.id] === build.id &&
                    styles.buildSelected,
                ]}
                onPress={() => selectBuild(pokemon.id, build.id)}
              >
                <Text>{build.buildText}</Text>
                {/* Pokeball al seleccionar */}
                    {selectedBuilds[pokemon.id] === build.id && (
                      <Image
                        source={{
                           uri: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png",
                            }}
                        style={styles.pokeballIcon}
                      />
                )}
              </TouchableOpacity>
            ))}

            {pokemon.builds && pokemon.builds.length > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  disabled={page === 1}
                  onPress={() =>
                    changeBuildPage(pokemon.id, -1, totalPages)
                  }
                >
                  <Text style={styles.pageBtn}>Anterior</Text>
                </TouchableOpacity>
                <Text>
                  {page}/{totalPages}
                </Text>
                <TouchableOpacity
                  disabled={page === totalPages}
                  onPress={() =>
                    changeBuildPage(pokemon.id, 1, totalPages)
                  }
                >
                  <Text style={styles.pageBtn}>Siguiente</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );
      })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#7F1D1D", padding: 12 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  centeredContainer: { alignItems: "center", marginBottom: 16 },
  loading: { color: "#FFF", marginTop: 12, fontSize: 16 },

  label: { color: "#FFF", fontWeight: "bold", marginBottom: 6 },

  sizeControls: { flexDirection: "row", alignItems: "center", gap: 20 },
  sizeBtn: { fontSize: 28, color: "#FFF", fontWeight: "bold" },
  sizeValue: { fontSize: 22, color: "#FDE68A", fontWeight: "bold" },

  megaContainer: {
    backgroundColor: "#991B1B",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginVertical: 12,
  },
  megaLabel: { color: "#FFF", fontWeight: "bold", marginBottom: 8 },
  megaToggle: {
    width: 64,
    height: 32,
    borderRadius: 20,
    padding: 2,
    justifyContent: "center",
  },
  megaKnob: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFF",
  },
  megaStatus: { color: "#FFF", marginTop: 6 },

  card: {
    backgroundColor: "#EF4444",
    borderRadius: 20,
    padding: 12,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: "#000",
    alignItems: "center",
  },
  sprite: { width: 100, height: 100 },
  name: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFF",
    textTransform: "capitalize",
  },
  number: { color: "#FFF" },

  types: {
    flexDirection: "row",
    gap: 6,
    marginVertical: 6,
    flexWrap: "wrap",
  },
  typeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  typeText: { color: "#FFF", fontWeight: "bold", fontSize: 12 },

  buildCard: {
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    padding: 8,
    marginTop: 8,
    width: "100%",
  },
  buildSelected: { borderWidth: 2, borderColor: "#000" },

  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 8,
  },
  pageBtn: { fontWeight: "bold", color: "#FFF" },

  downloadBtn: {
    backgroundColor: "#000",
    padding: 14,
    borderRadius: 12,
    marginVertical: 24,
  },
  downloadText: {
    color: "#FFF",
    textAlign: "center",
    fontSize: 16,
  },
  loadingOverlay: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.6)",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 999,
},

saveBtn: {
    backgroundColor: "#22C55E",
    padding: 14,
    borderRadius: 12,
    marginTop: 12,
},

  saveBtnDisabled: {
    backgroundColor: "#86EFAC",
  },

  saveText: {
    color: "#000",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
  },
pokeballIcon: {
    width: 30,
    height: 30,
    position: "absolute",
    top: 5,
    right: 5,
},
safe: {
  flex: 1,
  backgroundColor: "#7F1D1D",
},

scrollContent: {
  paddingBottom: 40, // espacio extra para botones del sistema
},

});
