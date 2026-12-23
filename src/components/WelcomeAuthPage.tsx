import { type FormEvent, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Moon, Sun, User } from 'lucide-react';
import { PROFILE_AVATAR_PRESETS, ROLE_META } from '../data/vinculoCatalog';
import type { ThemeMode, UserProfile, UserRole } from '../types/vinculo';
import { PranaLogo } from './brand/PranaLogo';

interface WelcomeAuthPageProps {
  isAuthenticated: boolean;
  authEmail: string | null;
  authDisplayName: string | null;
  existingProfile: UserProfile | null;
  selectedRole: UserRole;
  authBusy: boolean;
  authError: string | null;
  hasPendingAction?: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSelectRole: (role: UserRole) => void;
  onGoogleSignIn: () => Promise<void>;
  onCompleteOnboarding: (payload: {
    displayName: string;
    role: UserRole;
    city: string;
    bio: string;
    photoUrl?: string;
    specialty?: string;
    declaredTraining?: string;
    yearsExperience?: number;
    languages?: string;
    websiteOrChannel?: string;
  }) => Promise<void>;
  onEnterDashboard: () => void;
  onSignOut: () => Promise<void>;
  onBackToLanding: () => void;
}

const ROLES: UserRole[] = ['comprador', 'vendedor'];

export function WelcomeAuthPage({
  isAuthenticated,
  authEmail,
  authDisplayName,
  existingProfile,
  selectedRole,
  authBusy,
  authError,
  hasPendingAction,
  theme,
  onToggleTheme,
  onSelectRole,
  onGoogleSignIn,
  onCompleteOnboarding,
  onEnterDashboard,
  onSignOut,
  onBackToLanding,
}: WelcomeAuthPageProps) {
  const [nameInput, setNameInput] = useState(
    existingProfile?.displayName || authDisplayName || ''
  );
  const [cityInput, setCityInput] = useState(existingProfile?.city || '');
  const [bioInput, setBioInput] = useState(existingProfile?.bio || '');
  const [photoInput, setPhotoInput] = useState(
    existingProfile?.photoUrl || PROFILE_AVATAR_PRESETS[0].url
  );
  const [specialtyInput, setSpecialtyInput] = useState(
    existingProfile?.specialty || ''
  );
  const [formError, setFormError] = useState<string | null>(null);

  async function handleOnboardingSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = (nameInput || authDisplayName || '').trim();
    if (cleanName.length < 2) {
      setFormError('Escribe tu nombre para identificarte en tu espacio privado.');
      return;
    }
    setFormError(null);
    await onCompleteOnboarding({
      displayName: cleanName,
      role: selectedRole,
      city: cityInput.trim(),
      bio: bioInput.trim(),
      photoUrl: photoInput.trim(),
      specialty: specialtyInput.trim(),
      languages: 'Español',
    });
  }

  const inputStyle = {
    background: 'var(--bg-input)',
    color: 'var(--text-primary)',
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      <header className="site-header scrolled">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={onBackToLanding}
            className="nav-link-pu inline-flex items-center gap-1.5 bg-transparent border-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Inicio</span>
          </button>

          <PranaLogo theme={theme} className="h-8 w-auto object-contain select-none" />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="header-icon-btn"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 sm:px-8 py-14 lg:py-20">
        <div className="w-full max-w-[1080px] grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: 2 Account Types */}
          <div className="lg:col-span-7 text-layer">
            <p className="eyebrow reveal mb-3">
              {hasPendingAction
                ? 'Inicia sesión para completar tu reserva'
                : 'Acceso a prana'}
            </p>
            <h1
              className="reveal delay-1 title-shadow font-display font-bold tracking-tight leading-[1.06] text-balance"
              style={{
                fontSize: 'clamp(2.2rem, 3.8vw, 3.35rem)',
                color: 'var(--text-primary)',
              }}
            >
              Elige tu modo de <span className="accent-it">cuenta.</span>
            </h1>

            <div className="reveal delay-3 mt-8 space-y-5">
              {ROLES.map((roleKey) => {
                const meta = ROLE_META[roleKey];
                const active = selectedRole === roleKey;
                return (
                  <button
                    key={roleKey}
                    type="button"
                    onClick={() => onSelectRole(roleKey)}
                    className="vinculo-card w-full text-left rounded-3xl p-7 sm:p-8 cursor-pointer"
                    style={{
                      background: active ? 'var(--bg-surface-hover)' : 'var(--bg-surface)',
                      boxShadow: active
                        ? 'var(--card-shadow-hover), 0 0 0 2px var(--accent)'
                        : 'var(--card-shadow)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold" style={{ color: 'var(--text-accent-em)' }}>
                          {meta.shortLabel} · {meta.badge}
                        </p>
                        <h2
                          className="mt-1.5 font-display text-2xl font-bold tracking-tight"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {meta.headline}
                        </h2>
                      </div>
                      <span
                        aria-hidden="true"
                        className="mt-1 w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                        style={{
                          background: active ? 'var(--btn-primary-bg)' : 'var(--bg-input)',
                          color: active ? 'var(--btn-primary-fg)' : 'transparent',
                        }}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Login / Profile Confirmation */}
          <div className="lg:col-span-5 reveal delay-2">
            <div className="vinculo-panel-surface rounded-3xl p-8 sm:p-10 shadow-2xl">
              {!isAuthenticated ? (
                <div>
                  <p className="eyebrow">
                    {ROLE_META[selectedRole].shortLabel} · {ROLE_META[selectedRole].badge}
                  </p>
                  <h2
                    className="mt-2 title-shadow font-display text-2xl sm:text-3xl font-bold tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Inicia sesión
                  </h2>

                  <ul
                    className="mt-6 rounded-2xl p-5 space-y-3 text-sm"
                    style={{ background: 'var(--bg-surface-alt)', color: 'var(--text-body)' }}
                  >
                    {ROLE_META[selectedRole].capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 mt-0.5 shrink-0"
                          style={{ color: 'var(--accent)' }}
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>

                  {authError && (
                    <p className="mt-5 text-sm" style={{ color: 'var(--error-text)' }} role="alert">
                      {authError}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void onGoogleSignIn()}
                    className="btn-pu btn-pu-primary mt-7 w-full disabled:opacity-60"
                  >
                    <span>{authBusy ? 'Conectando con Google...' : 'Continuar con Google'}</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              ) : existingProfile ? (
                <div>
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-12 h-14 rounded-xl overflow-hidden shrink-0 flex items-center justify-center"
                      style={{ background: 'var(--bg-input)' }}
                    >
                      {existingProfile.photoUrl ? (
                        <img
                          src={existingProfile.photoUrl}
                          alt={existingProfile.displayName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="eyebrow truncate">Sesión iniciada · {authEmail}</p>
                      <h2
                        className="mt-0.5 font-display text-2xl font-semibold tracking-tight truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        Hola, {existingProfile.displayName}
                      </h2>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
                    Entrarás con el perfil{' '}
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {ROLE_META[selectedRole].label}
                    </strong>
                    .
                  </p>

                  {authError && (
                    <p className="mt-4 text-sm" style={{ color: 'var(--error-text)' }} role="alert">
                      {authError}
                    </p>
                  )}

                  <div className="mt-6 space-y-3">
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => {
                        if (existingProfile.role !== selectedRole) {
                          void onCompleteOnboarding({
                            displayName: existingProfile.displayName,
                            role: selectedRole,
                            city: existingProfile.city,
                            bio: existingProfile.bio,
                            photoUrl: existingProfile.photoUrl,
                            specialty: existingProfile.specialty,
                            declaredTraining: existingProfile.declaredTraining,
                            yearsExperience: existingProfile.yearsExperience,
                            languages: existingProfile.languages,
                            websiteOrChannel: existingProfile.websiteOrChannel,
                          });
                        } else {
                          onEnterDashboard();
                        }
                      }}
                      className="btn-pu btn-pu-primary w-full disabled:opacity-60"
                    >
                      <span>{authBusy ? 'Abriendo espacio...' : 'Entrar al Marketplace'}</span>
                      <ArrowRight size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => void onSignOut()}
                      className="btn-pu btn-pu-ghost btn-pu-sm w-full"
                    >
                      Cambiar de cuenta
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleOnboardingSubmit} className="space-y-4">
                  <div>
                    <p className="eyebrow">Primer acceso · {authEmail}</p>
                    <h2
                      className="mt-1.5 font-display text-3xl font-semibold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Completa tu ficha
                    </h2>
                    <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Cuenta: {ROLE_META[selectedRole].label}.
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                      Foto de perfil
                    </p>
                    <div className="flex items-center gap-2.5">
                      {PROFILE_AVATAR_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setPhotoInput(preset.url)}
                          className="w-11 h-11 rounded-xl overflow-hidden border-0 cursor-pointer transition-all hover:scale-105"
                          style={{
                            boxShadow:
                              photoInput === preset.url ? '0 0 0 2px var(--accent)' : 'none',
                            opacity: photoInput === preset.url ? 1 : 0.72,
                          }}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="onboard-name"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Nombre visible
                    </label>
                    <input
                      id="onboard-name"
                      type="text"
                      required
                      maxLength={80}
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder={authDisplayName || 'Ej. Elena Vargas'}
                      style={inputStyle}
                      className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="onboard-city"
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Ciudad o modalidad
                      </label>
                      <input
                        id="onboard-city"
                        type="text"
                        maxLength={80}
                        value={cityInput}
                        onChange={(e) => setCityInput(e.target.value)}
                        placeholder="Madrid · Online"
                        style={inputStyle}
                        className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="onboard-specialty"
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Interés o especialidad
                      </label>
                      <input
                        id="onboard-specialty"
                        type="text"
                        maxLength={120}
                        value={specialtyInput}
                        onChange={(e) => setSpecialtyInput(e.target.value)}
                        placeholder="Sistémica, silencio..."
                        style={inputStyle}
                        className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="onboard-bio"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Breve presentación (opcional)
                    </label>
                    <textarea
                      id="onboard-bio"
                      rows={2}
                      maxLength={400}
                      value={bioInput}
                      onChange={(e) => setBioInput(e.target.value)}
                      placeholder="Qué buscas o cómo acompañas en prana."
                      style={inputStyle}
                      className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>

                  {(formError || authError) && (
                    <p className="text-sm" style={{ color: 'var(--error-text)' }} role="alert">
                      {formError || authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="btn-pu btn-pu-primary w-full disabled:opacity-60"
                  >
                    <span>{authBusy ? 'Guardando tu cuenta...' : 'Crear cuenta y entrar'}</span>
                    <ArrowRight size={15} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
