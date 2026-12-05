// Floating Quick Pokédex Glass Modal: opens over a blurred backdrop so users never lose simulator context.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import {
  ALL_TYPES,
  computeCp,
  formatDexNumber,
  getDefaultMoveForPokemon,
  getEffectiveness,
  isEliteMove,
  MOVES_MAP,
  POKEMON_MAP,
} from '@raid-lab/engine';
import { localizeMoveName, localizePokemonName, TRANSLATIONS, TYPE_NAMES, type Locale } from '@raid-lab/i18n';
import { LegacyBadge, PokemonIcon, TypeIcon, TypeInlineList } from '@raid-lab/ui';
import { QUICK_DEX_EVENT, type QuickDexDetail } from './quickDexBus';

function encodeSimHash(payload: Record<string, unknown>): string {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return `#s=${btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

export const PokemonQuickDexModal: React.FC<{ locale: Locale }> = ({ locale }) => {
  const [pokemonId, setPokemonId] = useState<string | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<QuickDexDetail>).detail?.pokemonId;
      if (!id || !Object.hasOwn(POKEMON_MAP, id)) return;
      openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setPokemonId(id);
    };
    window.addEventListener(QUICK_DEX_EVENT, onOpen);
    return () => window.removeEventListener(QUICK_DEX_EVENT, onOpen);
  }, []);

  const close = () => {
    setPokemonId(null);
    window.setTimeout(() => openerRef.current?.focus(), 0);
  };

  useEffect(() => {
    if (!pokemonId) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [pokemonId]);

  const data = useMemo(() => {
    if (!pokemonId) return null;
    const pokemon = POKEMON_MAP[pokemonId];
    if (!pokemon) return null;
    const isShadow = pokemon.id.endsWith('_shadow');
    const fastMoves = pokemon.quick.map((id) => MOVES_MAP[id]).filter(Boolean);
    const chargedMoves = pokemon.charged.map((id) => MOVES_MAP[id]).filter(Boolean);
    const defaultFastId = getDefaultMoveForPokemon(pokemon, 'fast');
    const defaultChargedId = getDefaultMoveForPokemon(pokemon, 'charged');

    const doubleWeak = ALL_TYPES.filter((tp) => getEffectiveness(tp, pokemon.types) >= 2.5);
    const weak = ALL_TYPES.filter((tp) => {
      const eff = getEffectiveness(tp, pokemon.types);
      return eff >= 1.5 && eff < 2.5;
    });
    const resists = ALL_TYPES.filter((tp) => getEffectiveness(tp, pokemon.types) <= 0.7);

    return {
      pokemon,
      isShadow,
      cp40: computeCp(pokemon, 40, 15, 15, 15),
      cp50: computeCp(pokemon, 50, 15, 15, 15),
      fastMoves,
      chargedMoves,
      doubleWeak,
      weak,
      resists,
      simAttackerHref: `/${locale}/raids${encodeSimHash({
        attackerId: pokemon.id,
        atkFastId: defaultFastId,
        atkChargedId: defaultChargedId,
        atkShadow: isShadow,
      })}`,
      simBossHref: `/${locale}/raids${encodeSimHash({
        defenderId: pokemon.id,
        defType1: pokemon.types[0],
        defType2: pokemon.types[1] ?? '',
        defFastId: defaultFastId,
        defChargedId: defaultChargedId,
        bossShadow: isShadow,
      })}`,
      roiHref: `/${locale}/roi#p=${encodeURIComponent(pokemon.id)}`,
      fullDexHref: `/${locale}/dex/${pokemon.id}/`,
    };
  }, [pokemonId, locale]);

  if (!data) return null;

  const t = TRANSLATIONS[locale];
  const d = t.dexDetail;
  const v2 = t.raidV2;
  const { pokemon } = data;
  const displayName = localizePokemonName(pokemon.name, locale);
  const statRows = [
    { label: d.statAttack, value: pokemon.atk, bar: 'bg-rose-500' },
    { label: d.statDefense, value: pokemon.def, bar: 'bg-sky-500' },
    { label: d.statStamina, value: pokemon.sta, bar: 'bg-emerald-500' },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/50 backdrop-blur-md"
      onClick={close}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-dex-title"
        onClick={(e) => e.stopPropagation()}
        className="glass-panel relative w-full max-w-2xl max-h-[88vh] overflow-y-auto apple-scroll p-5 sm:p-6 shadow-2xl space-y-5 bg-white/92 dark:bg-slate-900/92"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <PokemonIcon
              pokemonId={pokemon.id}
              name={displayName}
              primaryType={pokemon.types[0]}
              size={84}
              isShadow={data.isShadow}
              variant="artwork"
              dex={pokemon.dex}
            />
            <div className="min-w-0">
              <div className="font-mono text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
                {formatDexNumber(pokemon.dex)}
              </div>
              <h2
                id="quick-dex-title"
                className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate"
              >
                {displayName}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <TypeInlineList types={pokemon.types} iconSize={16} locale={locale} />
                <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                  · {t.lvShort} 40: {data.cp40.toLocaleString(t.numberLocale)} · {t.lvShort} 50:{' '}
                  {data.cp50.toLocaleString(t.numberLocale)}
                </span>
              </div>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={close}
            aria-label={d.quickDexClose}
            className="glass-control inline-flex h-9 w-9 shrink-0 items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/15"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {statRows.map((s) => (
            <div
              key={s.label}
              className="rounded-[14px] border border-slate-900/[0.07] dark:border-white/[0.08] bg-white/55 dark:bg-white/[0.03] px-3 py-2 space-y-1"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">{s.label}</span>
                <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">{s.value}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-900/[0.08] dark:bg-white/[0.08] overflow-hidden">
                <div
                  className={`h-full rounded-full ${s.bar}`}
                  style={{ width: `${Math.min(100, (s.value / 420) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-[16px] border border-slate-900/[0.07] dark:border-white/[0.08] bg-white/50 dark:bg-white/[0.02] p-3.5 space-y-2 text-xs">
          {data.doubleWeak.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-rose-700 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                2.56×
              </span>
              {data.doubleWeak.map((tp) => (
                <span key={tp} className="inline-flex items-center gap-1 text-slate-800 dark:text-slate-100">
                  <TypeIcon type={tp} size={14} locale={locale} />
                  {TYPE_NAMES[locale][tp]}
                </span>
              ))}
            </div>
          )}
          {data.weak.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-amber-700 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                1.6×
              </span>
              {data.weak.map((tp) => (
                <span key={tp} className="inline-flex items-center gap-1 text-slate-800 dark:text-slate-100">
                  <TypeIcon type={tp} size={14} locale={locale} />
                  {TYPE_NAMES[locale][tp]}
                </span>
              ))}
            </div>
          )}
          {data.resists.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-emerald-700 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                ≤0.625×
              </span>
              {data.resists.map((tp) => (
                <span key={tp} className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
                  <TypeIcon type={tp} size={14} locale={locale} />
                  {TYPE_NAMES[locale][tp]}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1.5">
            <h3 className="font-bold text-slate-700 dark:text-slate-200">{d.fastMovesTitle}</h3>
            <ul className="space-y-1">
              {data.fastMoves.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-900/[0.06] dark:border-white/[0.07] bg-white/55 dark:bg-white/[0.03] px-2.5 py-1.5"
                >
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <TypeIcon type={m.type} size={14} locale={locale} />
                    <span className="truncate font-semibold text-slate-900 dark:text-white">
                      {localizeMoveName(m.id, m.name, locale)}
                    </span>
                    {isEliteMove(pokemon, m.id) && <LegacyBadge locale={locale} />}
                    {m.duration <= 0.5 && (
                      <span className="rounded bg-emerald-500/15 px-1 py-0.5 font-mono text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                        {v2.dexFastHalfSec}
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {m.power} · {m.duration.toFixed(1)}s
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-bold text-slate-700 dark:text-slate-200">{d.chargedMovesTitle}</h3>
            <ul className="space-y-1">
              {data.chargedMoves.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-900/[0.06] dark:border-white/[0.07] bg-white/55 dark:bg-white/[0.03] px-2.5 py-1.5"
                >
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <TypeIcon type={m.type} size={14} locale={locale} />
                    <span className="truncate font-semibold text-slate-900 dark:text-white">
                      {localizeMoveName(m.id, m.name, locale)}
                    </span>
                    {isEliteMove(pokemon, m.id) && <LegacyBadge locale={locale} />}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {m.power} · {m.energy}E
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-900/[0.08] dark:border-white/[0.09]">
          <a
            href={data.fullDexHref}
            className="rounded-[12px] bg-sky-700 px-3.5 py-2 inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:bg-sky-800 transition-colors"
          >
            <span>{d.quickDexFullPage}</span>
            <ExternalLink size={13} />
          </a>
          <a
            href={data.simAttackerHref}
            className="glass-control px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            {d.simAttacker}
          </a>
          <a
            href={data.simBossHref}
            className="glass-control px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            {d.simBoss}
          </a>
          <a
            href={data.roiHref}
            className="glass-control px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            {d.quickDexEvalRoi}
          </a>
        </div>
      </div>
    </div>
  );
};
