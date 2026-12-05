// Lightweight browser CustomEvent bus to open the floating Quick Pokédex modal from any tool.
export const QUICK_DEX_EVENT = 'raidlab:open-dex';

export interface QuickDexDetail {
  pokemonId: string;
}

export function openQuickDex(pokemonId: string): void {
  if (typeof window === 'undefined' || !pokemonId) return;
  window.dispatchEvent(new CustomEvent<QuickDexDetail>(QUICK_DEX_EVENT, { detail: { pokemonId } }));
}
