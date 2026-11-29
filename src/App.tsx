import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  LogOut,
  Monitor,
  Plus,
  RotateCcw,
  Send,
  Smartphone,
} from 'lucide-react';
import { AuthGate } from './components/AuthGate';
import { GuestManager } from './components/GuestManager';
import { InvitationPreview } from './components/InvitationPreview';
import { RsvpDashboard } from './components/RsvpDashboard';
import { ShareWhatsappModal } from './components/ShareWhatsappModal';
import { StudioEditor } from './components/StudioEditor';
import { ThemeShowcase } from './components/ThemeShowcase';
import { DEFAULT_WEDDING_CONFIG } from './data/defaultWedding';
import {
  GiftTransferEntry,
  RsvpEntry,
  ThemeId,
  UserSession,
  WeddingConfig,
  WeddingProject,
} from './types/wedding';
import { weddingAudio } from './utils/audioPlayer';

const USER_STORAGE_KEY = 'kalanikah_user_v1';
const PROJECTS_STORAGE_KEY = 'kalanikah_projects_v1';

type StudioSection = 'editor' | 'guests' | 'rsvp' | 'themes';

function loadUserSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserSession) : null;
  } catch {
    return null;
  }
}

function loadProjects(): WeddingProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WeddingProject[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((p) => ({
          ...p,
          config: {
            ...DEFAULT_WEDDING_CONFIG,
            ...p.config,
            groom: { ...DEFAULT_WEDDING_CONFIG.groom, ...p.config?.groom },
            bride: { ...DEFAULT_WEDDING_CONFIG.bride, ...p.config?.bride },
            events: {
              akad: { ...DEFAULT_WEDDING_CONFIG.events.akad, ...p.config?.events?.akad },
              resepsi: {
                ...DEFAULT_WEDDING_CONFIG.events.resepsi,
                ...p.config?.events?.resepsi,
              },
            },
            giftTransfers:
              p.config?.giftTransfers ?? DEFAULT_WEDDING_CONFIG.giftTransfers,
          },
        }));
      }
    }
  } catch {
    // Ignore storage read errors
  }

  return [
    {
      id: 'undangan-bagas-nadia',
      ownerEmail: 'bagas.nadia@kalanikah.demo',
      updatedAt: new Date().toISOString(),
      config: DEFAULT_WEDDING_CONFIG,
    },
  ];
}

export function App() {
  const [user, setUser] = useState<UserSession | null>(() => loadUserSession());
  const [projects, setProjects] = useState<WeddingProject[]>(() => loadProjects());

  const initialParams = useMemo(() => new URLSearchParams(window.location.search), []);

  const [activeProjectId, setActiveProjectId] = useState<string>(() => {
    const paramId = initialParams.get('id');
    return paramId || projects[0]?.id || 'undangan-bagas-nadia';
  });

  const [guestMode, setGuestMode] = useState<boolean>(() => {
    return initialParams.get('view') === 'invitation' || initialParams.has('to');
  });

  const [previewGuestName, setPreviewGuestName] = useState<string>(() => {
    return initialParams.get('to') || 'Bapak H. Hendrawan & Ibu';
  });

  const [activeSection, setActiveSection] = useState<StudioSection>('editor');
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'desktop'>('mobile');
  const [studioPreviewOpened, setStudioPreviewOpened] = useState<boolean>(true);
  const [guestPreviewOpened, setGuestPreviewOpened] = useState<boolean>(false);
  const [shareModalOpen, setShareModalOpen] = useState<boolean>(false);

  // Sync projects to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Ignore storage quota errors
    }
  }, [projects]);

  // Sync user session to localStorage
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  // Ensure user has at least one project when logging in
  const userProjects = useMemo(() => {
    if (!user) return projects;
    const owned = projects.filter((p) => p.ownerEmail === user.email);
    return owned.length > 0 ? owned : projects;
  }, [projects, user]);

  const activeProject = useMemo(() => {
    return (
      projects.find((p) => p.id === activeProjectId) ||
      userProjects[0] ||
      projects[0]
    );
  }, [projects, activeProjectId, userProjects]);

  const config = activeProject.config;

  const updateActiveConfig = (updater: (prev: WeddingConfig) => WeddingConfig) => {
    setProjects((prevProjects) =>
      prevProjects.map((proj) =>
        proj.id === activeProject.id
          ? {
              ...proj,
              updatedAt: new Date().toISOString(),
              config: updater(proj.config),
            }
          : proj
      )
    );
  };

  const handleLogin = (loggedUser: UserSession) => {
    setUser(loggedUser);
    const existing = projects.find((p) => p.ownerEmail === loggedUser.email);
    if (existing) {
      setActiveProjectId(existing.id);
    } else {
      const newProject: WeddingProject = {
        id: `undangan-${Date.now()}`,
        ownerEmail: loggedUser.email,
        updatedAt: new Date().toISOString(),
        config: {
          ...DEFAULT_WEDDING_CONFIG,
          rsvps: [...DEFAULT_WEDDING_CONFIG.rsvps],
          giftTransfers: [...DEFAULT_WEDDING_CONFIG.giftTransfers],
        },
      };
      setProjects((prev) => [newProject, ...prev]);
      setActiveProjectId(newProject.id);
    }
  };

  const handleLogout = () => {
    weddingAudio.stop();
    setUser(null);
    setActiveSection('editor');
  };

  const handleCreateNewProject = () => {
    if (!user) return;
    const newId = `undangan-${Date.now()}`;
    const newProject: WeddingProject = {
      id: newId,
      ownerEmail: user.email,
      updatedAt: new Date().toISOString(),
      config: {
        ...DEFAULT_WEDDING_CONFIG,
        groom: {
          ...DEFAULT_WEDDING_CONFIG.groom,
          nickname: 'Mempelai Pria',
          fullName: 'Nama Lengkap Mempelai Pria',
        },
        bride: {
          ...DEFAULT_WEDDING_CONFIG.bride,
          nickname: 'Mempelai Wanita',
          fullName: 'Nama Lengkap Mempelai Wanita',
        },
        rsvps: [],
        giftTransfers: [],
      },
    };
    setProjects((prev) => [newProject, ...prev]);
    setActiveProjectId(newId);
    setActiveSection('editor');
    setStudioPreviewOpened(true);
  };

  const handleResetDemo = () => {
    weddingAudio.stop();
    updateActiveConfig(() => DEFAULT_WEDDING_CONFIG);
  };

  const handleAddRsvp = (entry: Omit<RsvpEntry, 'id' | 'createdAt'>) => {
    const newEntry: RsvpEntry = {
      ...entry,
      id: `rsvp-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    updateActiveConfig((prev) => ({
      ...prev,
      rsvps: [newEntry, ...prev.rsvps],
    }));
  };

  const handleReplyRsvp = (id: string, reply: string) => {
    updateActiveConfig((prev) => ({
      ...prev,
      rsvps: prev.rsvps.map((r) => (r.id === id ? { ...r, reply } : r)),
    }));
  };

  const handleDeleteRsvp = (id: string) => {
    updateActiveConfig((prev) => ({
      ...prev,
      rsvps: prev.rsvps.filter((r) => r.id !== id),
    }));
  };

  const handleAddGiftTransfer = (entry: Omit<GiftTransferEntry, 'id' | 'createdAt'>) => {
    const newTransfer: GiftTransferEntry = {
      ...entry,
      id: `tf-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    updateActiveConfig((prev) => ({
      ...prev,
      giftTransfers: [newTransfer, ...(prev.giftTransfers || [])],
    }));
  };

  const handleDeleteGiftTransfer = (id: string) => {
    updateActiveConfig((prev) => ({
      ...prev,
      giftTransfers: (prev.giftTransfers || []).filter((t) => t.id !== id),
    }));
  };

  const openGuestView = (guestName?: string) => {
    if (guestName) {
      setPreviewGuestName(guestName);
    }
    setGuestPreviewOpened(false);
    setGuestMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitGuestView = () => {
    weddingAudio.stop();
    setGuestMode(false);
    const url = new URL(window.location.href);
    url.searchParams.delete('view');
    url.searchParams.delete('to');
    url.searchParams.delete('id');
    window.history.replaceState({}, '', url.toString());
  };

  // 1. FULLSCREEN GUEST INVITATION MODE (Works even without login)
  if (guestMode) {
    return (
      <div className="min-h-screen w-full relative">
        <button
          type="button"
          onClick={exitGuestView}
          className="fixed top-4 left-4 z-40 inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium bg-white/90 backdrop-blur-md text-stone-900 border border-stone-200 shadow-sm hover:bg-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{user ? 'Kembali ke Studio' : 'Buat Undangan Anda'}</span>
        </button>

        <InvitationPreview
          config={config}
          guestName={previewGuestName}
          isCompact={false}
          isOpened={guestPreviewOpened}
          onOpenInvitation={() => setGuestPreviewOpened(true)}
          onAddRsvp={handleAddRsvp}
          onAddGiftTransfer={handleAddGiftTransfer}
        />
      </div>
    );
  }

  // 2. TEMPORARY LOGIN / REGISTER GATE
  if (!user) {
    return (
      <AuthGate
        onLogin={handleLogin}
        onPreviewSampleInvitation={() => openGuestView('Bapak H. Hendrawan & Ibu')}
      />
    );
  }

  const navItems: { id: StudioSection; label: string }[] = [
    { id: 'editor', label: 'Editor Undangan' },
    { id: 'guests', label: 'Tamu & Link' },
    { id: 'rsvp', label: 'RSVP & Hadiah' },
    { id: 'themes', label: 'Galeri Tema' },
  ];

  // 3. STUDIO BUILDER MODE
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF9] text-stone-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-stone-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection('editor')}
            className="font-editorial text-2xl font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            KalaNikah
          </button>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav
            aria-label="Navigasi Studio"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-stone-900 text-stone-900'
                      : 'border-transparent text-stone-500 hover:text-stone-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => openGuestView()}
              className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-xs font-semibold bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Buka Mode Tamu
            </button>
          </div>
        </div>

        {/* Mobile Sub-nav */}
        <div className="md:hidden border-t border-stone-100 px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Studio Workspace Bar (Project Switcher + User Session) */}
      <div className="border-b border-stone-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="project-select" className="text-xs text-stone-500">
              Undangan Aktif:
            </label>
            <select
              id="project-select"
              value={activeProject.id}
              onChange={(e) => setActiveProjectId(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-medium border border-stone-200 rounded-lg bg-stone-50 text-stone-900 max-w-[240px] truncate"
            >
              {userProjects.map((proj) => (
                <option key={proj.id} value={proj.id}>
                  {proj.config.groom.nickname} &amp; {proj.config.bride.nickname}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleCreateNewProject}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 text-stone-800 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Buat Undangan Baru</span>
            </button>
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Bagikan WhatsApp</span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-stone-600">
            <span className="truncate max-w-[200px]">
              Masuk sebagai <strong className="font-medium text-stone-900">{user.name}</strong>
            </span>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-stone-600 hover:text-stone-900 font-medium cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        {activeSection === 'editor' && (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
            <div className="grid grid-cols-1 lg:grid-cols-[460px_1fr] gap-6 items-start">
              {/* Left Column: Studio Editor */}
              <StudioEditor
                config={config}
                onChange={updateActiveConfig}
                onReset={handleResetDemo}
              />

              {/* Right Column: Live Invitation Preview Stage */}
              <div className="bg-stone-100 border border-stone-200 rounded-xl flex flex-col overflow-hidden">
                {/* Preview Workspace Toolbar */}
                <div className="px-4 py-3 bg-white border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setDeviceMode('mobile')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        deviceMode === 'mobile'
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Ponsel</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeviceMode('desktop')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        deviceMode === 'desktop'
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      <span>Layar Lebar</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="text-xs text-stone-500 hidden sm:inline">
                      Tamu:
                    </label>
                    <select
                      value={previewGuestName}
                      onChange={(e) => setPreviewGuestName(e.target.value)}
                      aria-label="Pilih nama tamu untuk pratinjau"
                      className="px-2.5 py-1.5 text-xs border border-stone-200 rounded-lg bg-white text-stone-800 max-w-[190px] truncate"
                    >
                      <option value="Tamu Undangan">Tamu Umum</option>
                      {config.guests.map((g) => (
                        <option key={g.id} value={g.name}>
                          {g.name}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => setStudioPreviewOpened((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-200 bg-white rounded-lg hover:bg-stone-50 whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{studioPreviewOpened ? 'Tutup Sampul' : 'Buka Isi'}</span>
                    </button>
                  </div>
                </div>

                {/* Live Preview Frame */}
                <div className="p-4 sm:p-6 flex justify-center overflow-y-auto max-h-[calc(100vh-235px)]">
                  {deviceMode === 'mobile' ? (
                    <div className="w-full max-w-[390px] h-[720px] rounded-[32px] border-[8px] border-stone-900 bg-white shadow-xl overflow-y-auto overflow-x-hidden shrink-0">
                      <InvitationPreview
                        config={config}
                        guestName={previewGuestName}
                        isCompact={true}
                        isOpened={studioPreviewOpened}
                        onOpenInvitation={() => setStudioPreviewOpened(true)}
                        onAddRsvp={handleAddRsvp}
                        onAddGiftTransfer={handleAddGiftTransfer}
                      />
                    </div>
                  ) : (
                    <div className="w-full rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
                      <InvitationPreview
                        config={config}
                        guestName={previewGuestName}
                        isCompact={false}
                        isOpened={studioPreviewOpened}
                        onOpenInvitation={() => setStudioPreviewOpened(true)}
                        onAddRsvp={handleAddRsvp}
                        onAddGiftTransfer={handleAddGiftTransfer}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'guests' && (
          <GuestManager
            projectId={activeProject.id}
            config={config}
            onChange={updateActiveConfig}
            onPreviewAsGuest={(guestName) => openGuestView(guestName)}
          />
        )}

        {activeSection === 'rsvp' && (
          <RsvpDashboard
            config={config}
            onDeleteRsvp={handleDeleteRsvp}
            onReplyRsvp={handleReplyRsvp}
            onDeleteGiftTransfer={handleDeleteGiftTransfer}
          />
        )}

        {activeSection === 'themes' && (
          <ThemeShowcase
            config={config}
            onSelectTheme={(themeId: ThemeId) =>
              updateActiveConfig((prev) => ({ ...prev, theme: themeId }))
            }
            onOpenGuestPreview={() => openGuestView()}
          />
        )}
      </main>

      <ShareWhatsappModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        projectId={activeProject.id}
        config={config}
      />
    </div>
  );
}

export default App;
