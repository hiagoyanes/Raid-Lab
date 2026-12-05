// Team tab, gallery view: one card per saved Pokémon with its moves and live result against the boss.
import React from 'react';
import { localizeMoveName, TRANSLATIONS, type Locale } from '@raid-lab/i18n';
import { ClickablePokemonAvatar } from '../../ClickablePokemonAvatar';
import { TypeIcon, TypeInlineList } from '@raid-lab/ui';
import { BestBuddyRibbonIcon, ShadowAuraIcon } from '@raid-lab/ui';
import { TeamMemberActions } from './TeamMemberActions';
import type { EnrichedTeamMember } from './useEnrichedTeam';

interface TeamGalleryCardProps {
  entry: EnrichedTeamMember;
  defenderName: string;
  tierShort: string;
  locale: Locale;
  onLoad: () => void;
  onDelete: () => void;
}

export const formatLevel = (level: number): string => level.toFixed(level % 1 === 0 ? 0 : 1);

export const TeamGalleryCard: React.FC<TeamGalleryCardProps> = ({
  entry,
  defenderName,
  tierShort,
  locale,
  onLoad,
  onDelete,
}) => {
  const t = TRANSLATIONS[locale];
  const { member, pokemon, pokemonName, fastMove, chargedMove, secondChargedMove, cp, battleRes, isActive } = entry;

  return (
    <article
      className={`rounded-[20px] border p-4 flex flex-col justify-between gap-4 transition-all ${
        isActive
          ? 'border-sky-500/45 bg-sky-500/[0.07] dark:bg-sky-400/[0.09]'
          : 'border-slate-900/[0.08] dark:border-white/[0.09] bg-white/50 dark:bg-white/[0.03] hover:bg-white/75 dark:hover:bg-white/[0.05]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <ClickablePokemonAvatar
            pokemonId={pokemon.id}
            name={pokemonName}
            primaryType={pokemon.types[0]}
            size={52}
            locale={locale}
            isShadow={member.isShadow}
          />
          <div className="min-w-0">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
              {member.nickname || pokemonName}
            </h3>
            {member.nickname && (
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">{pokemonName}</div>
            )}
            <div className="mt-1 flex items-center gap-2">
              <TypeInlineList types={pokemon.types} iconSize={14} locale={locale} showText={false} />
              {member.isShadow && (
                <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-purple-600 dark:text-purple-400">
                  <ShadowAuraIcon size={12} />
                  {t.teamShadowTag}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="inline-flex items-center gap-1 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
            {member.level >= 50.5 && <BestBuddyRibbonIcon size={14} />}
            <span>
              {t.cp} {cp.toLocaleString(t.numberLocale)}
            </span>
          </div>
          <div className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
            {t.lvShort} {formatLevel(member.level)} · {member.atkIV}/{member.defIV}/{member.staIV}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-100 truncate">
            <TypeIcon type={fastMove.type} size={15} locale={locale} />
            <span className="truncate">{localizeMoveName(fastMove.id, fastMove.name, locale)}</span>
          </span>
          <span className="font-mono text-[10px] text-slate-400 shrink-0">{t.fastAttack}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white truncate">
            <TypeIcon type={chargedMove.type} size={15} locale={locale} />
            <span className="truncate">{localizeMoveName(chargedMove.id, chargedMove.name, locale)}</span>
          </span>
          <span className="font-mono text-[10px] text-slate-400 shrink-0">{t.chargedAttack}</span>
        </div>
        {secondChargedMove && (
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white truncate">
              <TypeIcon type={secondChargedMove.type} size={15} locale={locale} />
              <span className="truncate">{localizeMoveName(secondChargedMove.id, secondChargedMove.name, locale)}</span>
            </span>
            <span className="font-mono text-[10px] text-slate-400 shrink-0">{t.chargedAttack} 2</span>
          </div>
        )}
      </div>

      {battleRes && (
        <div className="rounded-[14px] border border-slate-900/[0.06] dark:border-white/[0.07] bg-slate-900/[0.03] dark:bg-white/[0.03] px-3 py-2.5">
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span className="truncate">{t.teamVsBossLabel(defenderName)}</span>
            <span className="font-mono shrink-0">{tierShort}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">DPS</div>
              <div className="font-mono text-sm font-bold tabular-nums text-sky-600 dark:text-sky-400">
                {battleRes.dps.toFixed(1)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">TDO</div>
              <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {battleRes.tdo.toFixed(0)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">TTW</div>
              <div className="font-mono text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                {battleRes.totalTimeWithRelobby.toFixed(0)}s
              </div>
            </div>
          </div>
        </div>
      )}

      <TeamMemberActions isActive={isActive} locale={locale} onLoad={onLoad} onDelete={onDelete} />
    </article>
  );
};
