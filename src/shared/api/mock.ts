/** Simula la latencia de red para los repositorios en memoria. */
export const simulateLatency = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));
