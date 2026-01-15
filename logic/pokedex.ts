import pokedexData from "../data/pokemon.json";

export interface PokemonBuild {
  id: number;
  buildText: string;
}

export interface Pokemon {
  id: number;
  pokedexNumber: number;
  name: string;
  types: string[];
  generation: number;
  isLegendary: boolean;
  isMega: boolean;
  spriteUrl: string;

  // Stats base
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;

  // Efectividad de tipos (opción B: todos los tipos con multiplicador)
  typeEffectiveness: Record<string, number>;

  // Relación opcional con builds
  builds?: PokemonBuild[];
}

const pokedex: Pokemon[] = pokedexData as Pokemon[];

// Obtener todos los Pokémon
export const findAllPokemons = async (): Promise<Pokemon[]> => {
  return [...pokedex].sort((a, b) => a.pokedexNumber - b.pokedexNumber);
};

// Buscar por número de Pokédex
export const findPokemonsByPokedexNumbers = async (pokedexNumber: number): Promise<Pokemon[]> => {
  return pokedex.filter((p) => p.pokedexNumber === pokedexNumber);
};

// Obtener Pokémon por ID
export const findPokemonById = async (id: number): Promise<Pokemon | null> => {
  return pokedex.find((p) => p.id === id) || null;
};

// Obtener Pokémon por nombre (búsqueda parcial, case insensitive)
export const findPokemonByName = async (name: string): Promise<Pokemon[]> => {
  return pokedex.filter((p) => p.name.toLowerCase().includes(name.toLowerCase()));
};

// Obtener Pokémon por nombre exacto (case insensitive)
export const findPokemonByExactName = async (name: string): Promise<Pokemon | null> => {
  return pokedex.find((p) => p.name.toLowerCase() === name.toLowerCase()) || null;
}

// Filtrar por tipos (OR)
export const findPokemonsByTypes = async (types: string[]): Promise<Pokemon[]> => {
  return pokedex.filter((p) => p.types.some((t) => types.includes(t)));
};

// Filtrar por tipos exactos (AND)
export const findPokemonsByBothTypes = async (types: string[]): Promise<Pokemon[]> => {
  return pokedex.filter((p) => types.every((t) => p.types.includes(t)));
};

// Filtrar por generación
export const findPokemonsByGeneration = async (generation: number): Promise<Pokemon[]> => {
  return pokedex.filter((p) => p.generation === generation);
};

// Filtrar legendarios
export const findLegendaryPokemons = async (): Promise<Pokemon[]> => {
  return pokedex.filter((p) => p.isLegendary);
};

// Filtrar por tipo y generación (OR)
export const findPokemonsByTypeAndGeneration = async (types: string[], generation: number): Promise<Pokemon[]> => {
  return pokedex.filter((p) => p.generation === generation && p.types.some((t) => types.includes(t)));
};

// Filtrar por tipos exactos y generación (AND)
export const findPokemonsByBothTypeAndGeneration = async (types: string[], generation: number): Promise<Pokemon[]> => {
  return pokedex.filter((p) => p.generation === generation && types.every((t) => p.types.includes(t)));
};

// Legendarios por generación
export const findLegendaryPokemonsByGeneration = async (generation: number): Promise<Pokemon[]> => {
  return pokedex.filter((p) => p.generation === generation && p.isLegendary);
};

// Filtrar legendarios por tipos exactos
export const findPokemonsByTypeAndLegendary = async (types: string[]): Promise<Pokemon[]> => {
  return pokedex.filter((p) => p.isLegendary && types.every((t) => p.types.includes(t)));
};

// Buscar por número de Pokédex
export const findPokemonsByPokedexNumber = async (pokedexNumber: number): Promise<Pokemon | null> => {
  return pokedex.find((p) => p.pokedexNumber === pokedexNumber) || null;
};
