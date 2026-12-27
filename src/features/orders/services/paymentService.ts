// Simulación: no hay pasarela real. Solo espera un momento y "aprueba".
export function simulatePayment(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 1500))
}