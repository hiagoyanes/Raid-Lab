// Team tab, list view: one compact row per saved Pokémon, so a large imported team is easy to scan.
import React from 'react';
import { localizeMoveName, TRANSLATIONS, type Locale } from '@raid-lab/i18n';
import { ClickablePokemonAvatar } from '../../ClickablePokemonAvatar';
import { TypeIcon } from '@raid-lab/ui';
import { ShadowAuraIcon } from '@raid-lab/ui';
import { TeamMemberActions } from './TeamMemberActions';
import { formatLevel } from './TeamGalleryCard';
import type { EnrichedTeamMember } from './useEnrichedTeam';

interface TeamListRowProps {
  entry: EnrichedTeamMember;
  locale: Locale;
  onLoad: () => void;
  onDelete: () => void;
}

export const TeamListRow: React.FC<TeamListRowProps> = ({ entry, locale, onLoad, onDelete }) => {
  const t = TRANSLATIONS[locale];
  const { member, pokemon, pokemonName, fastMove, chargedMove, secondChargedMove, cp, battleRes, isActive } = entry;

  return (
    <li
      className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-2 sm:py-2.5 ${
        isActive ? 'bg-sky-500/[0.07] dark:bg-sky-400/[0.09]' : 'hover:bg-white/60 dark:hover:bg-white/[0.04]'
      }`}
    >
      <ClickablePokemonAvatar
        pokemonId={pokemon.id}
        name={pokemonName}
        primaryType={pokemon.types[0]}
        size={36}
        locale={locale}
        isShadow={member.isShadow}
      />

      <div className="min-w-0 flex-1 grid gap-x-4 gap-y-0.5 sm:items-center sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)]">
        <div className="min-w-0 flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
          <span className="min-w-0 flex items-center gap-1.5">
            <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">
              {member.nickname || pokemonName}
            </span>
            {member.isShadow && (
              <span className="shrink-0" title={t.teamShadowTag}>
                <ShadowAuraIcon size={12} />
                <span className="sr-only">{t.teamShadowTag}</span>
              </span>
            )}
          </span>
          <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 truncate">
            {member.atkIV}/{member.defIV}/{member.staIV} · {t.lvShort} {formatLevel(member.level)} · {t.cp}{' '}
            {cp.toLocaleString(t.numberLocale)}
          </span>
        </div>
        <div className="min-w-0 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex min-w-0 items-center gap-1">
            <TypeIcon type={fastMove.type} size={13} locale={locale} />
            <span className="truncate">{localizeMoveName(fastMove.id, fastMove.name, locale)}</span>
          </span>
          <span className="text-slate-400">/</span>
          <span className="inline-flex min-w-0 items-center gap-1">
            <TypeIcon type={chargedMove.type} size={13} locale={locale} />
            <span className="truncate font-medium">{localizeMoveName(chargedMove.id, chargedMove.name, locale)}</span>
          </span>
          {secondChargedMove && (
            <>
              <span className="text-slate-400">+</span>
              <span className="inline-flex min-w-0 items-center gap-1">
                <TypeIcon type={secondChargedMove.type} size={13} locale={locale} />
                <span className="truncate font-medium">
                  {localizeMoveName(secondChargedMove.id, secondChargedMove.name, locale)}
                </span>
              </span>
            </>
          )}
        </div>
      </div>

      {battleRes && (
        <div className="shrink-0 text-right">
          <div className="font-mono text-sm font-bold tabular-nums text-sky-600 dark:text-sky-400">
            {battleRes.dps.toFixed(1)}
          </div>
          <div className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
            <span className="hidden sm:inline">TDO {battleRes.tdo.toFixed(0)}</span>
            <span className="sm:hidden">DPS</span>
          </div>
        </div>
      )}

      <TeamMemberActions isActive={isActive} locale={locale} compact onLoad={onLoad} onDelete={onDelete} />
    </li>
  );
};
