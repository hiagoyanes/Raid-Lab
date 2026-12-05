// Clickable Pokémon avatar button that opens the floating Quick Pokédex modal without losing context.
import React from 'react';
import type { PokemonType } from '@raid-lab/engine/types';
import { TRANSLATIONS, type Locale } from '@raid-lab/i18n';
import { PokemonIcon } from '@raid-lab/ui';
import { openQuickDex } from './quickDexBus';

interface ClickablePokemonAvatarProps {
  pokemonId: string;
  name: string;
  primaryType: PokemonType;
  size: number;
  locale: Locale;
  isShadow?: boolean;
  variant?: 'icon' | 'artwork';
  dex?: number;
  showBadges?: boolean;
  className?: string;
}

export const ClickablePokemonAvatar: React.FC<ClickablePokemonAvatarProps> = ({
  pokemonId,
  name,
  primaryType,
  size,
  locale,
  isShadow = false,
  variant = 'icon',
  dex,
  showBadges = true,
  className = '',
}) => {
  const label = TRANSLATIONS[locale].dexDetail.quickDexOpen(name);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        openQuickDex(pokemonId);
      }}
      aria-label={label}
      title={label}
      className={`group relative inline-flex shrink-0 items-center justify-center rounded-2xl transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 cursor-pointer ${className}`}
    >
      <PokemonIcon
        pokemonId={pokemonId}
        name={name}
        primaryType={primaryType}
        size={size}
        isShadow={isShadow}
        variant={variant}
        dex={dex}
        showBadges={showBadges}
      />
    </button>
  );
};
