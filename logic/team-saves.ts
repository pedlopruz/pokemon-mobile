import AsyncStorage from "@react-native-async-storage/async-storage";
import { Pokemon } from "../logic/pokedex";

export type TeamSave = {
  id: number;
  name: string;
  pokemons: Pokemon[];
};

export const STORAGE_KEY = "@saved_teams";

/* ---------- Guardar ---------- */
export const saveTeam = async (team: Pokemon[], name: string): Promise<TeamSave> => {
  const clonedTeam: Pokemon[] = team.map((p) => ({
    id: p.id,
    name: p.name,
    pokedexNumber: p.pokedexNumber,
    spriteUrl: p.spriteUrl,
    types: [...p.types],
    builds: p.builds ? p.builds.map((b) => ({ ...b })) : [],
    generation: p.generation,
    isLegendary: p.isLegendary,
    isMega: p.isMega,
    hp: p.hp,
    attack: p.attack,
    defense: p.defense,
    specialAttack: p.specialAttack,
    specialDefense: p.specialDefense,
    speed: p.speed,
    typeEffectiveness: { ...p.typeEffectiveness },
  }));

  const newTeam: TeamSave = {
    id: Date.now(),
    name: name ,
    pokemons: clonedTeam,
  };

  const existing = await AsyncStorage.getItem(STORAGE_KEY);
  const teams: TeamSave[] = existing ? JSON.parse(existing) : [];
  teams.push(newTeam);

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(teams));

  console.log("🟢 Equipo guardado:", newTeam); // 👈 aquí

  return newTeam;
};

/* ---------- Cargar ---------- */
export const loadSavedTeams = async (): Promise<TeamSave[]> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const teams: TeamSave[] = stored ? JSON.parse(stored) : [];

    console.log("🔵 Equipos cargados crudos:", teams); // 👈 aquí

    // Clon profundo
    const clonedTeams = teams.map(team => ({
      ...team,
      pokemons: team.pokemons.map(p => ({
        ...p,
        types: [...p.types],
        builds: p.builds ? p.builds.map(b => ({ ...b })) : [],
      })),
    }));

    console.log("🔵 Equipos cargados clonados:", clonedTeams); // 👈 aquí

    return clonedTeams;
  } catch (error) {
    console.error("Error cargando equipos guardados:", error);
    return [];
  }
};


/* ---------- Borrar ---------- */
export const deleteSavedTeam = async (id: number): Promise<void> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const teams: TeamSave[] = stored ? JSON.parse(stored) : [];
    const filtered = teams.filter((t) => t.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error borrando equipo guardado:", error);
  }
};

/* ---------- Borrar todo ---------- */
export const clearAllSavedTeams = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Error borrando todos los equipos guardados:", error);
  }
};

/* ---------- AñadirPokemonAlEquipo ---------- */
export const addPokemonToSavedTeam = async (
  pokemon: Pokemon
): Promise<void> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const teams: TeamSave[] = stored ? JSON.parse(stored) : [];
    if (teams.length === 0) return;

    teams[teams.length - 1].pokemons.push(pokemon);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(teams));
  } catch (error) {
    console.error("Error añadiendo Pokémon al equipo guardado:", error);
  }
};



/* ---------- Obtener equipo completo ---------- */
export const getTeamById = async (
  teamId: number
): Promise<TeamSave | null> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const teams: TeamSave[] = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(teams)) return null; // <-- prevenir errores de forEach
    const team = teams.find((t) => t.id === teamId);
    return team || null;
  } catch (error) {
    console.error("Error obteniendo el equipo guardado:", error);
    return null;
  }
};

/* ---------- Actualizar equipo ---------- */
export const updateSavedTeam = async (
  updatedTeam: TeamSave,
): Promise<void> => { 
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const teams: TeamSave[] = stored && Array.isArray(JSON.parse(stored))
      ? JSON.parse(stored)
      : [];

    const index = teams.findIndex((t) => t.id === updatedTeam.id);
    if (index !== -1) {
      teams[index] = updatedTeam;
    } else {
      teams.push(updatedTeam);
    }

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(teams));
  } catch (error) {
    console.error("Error actualizando equipo guardado:", error);
  }
};
