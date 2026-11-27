import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  TabType,
  Mission,
  Project,
  ImpactStory,
  OrgStats,
  FieldDispatch,
  UserProfile,
  DonationRecord
} from '../types';
import { authoritativeOrgService } from '../services/authoritativeOrgService';
import heroCommunityImg from '../assets/images/helps_hero_community_1795801409496.jpg';
import aabhaEducationImg from '../assets/images/helps_aabha_education_1795801409219.jpg';
import mobileClinicImg from '../assets/images/helps_mobile_clinic_1795801410644.jpg';
import annapoornaMealsImg from '../assets/images/helps_annapoorna_meals_1795801411915.jpg';
import cleanWaterImg from '../assets/images/helps_clean_water_1795801412428.jpg';
import {
  Heart,
  HeartHandshake,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Users,
  GraduationCap,
  HeartPulse,
  Utensils,
  Droplets,
  Building2,
  Bot,
  ChevronRight,
  ChevronLeft,
  MapPin,
  X,
  Expand,
  Briefcase
} from 'lucide-react';

interface HomeScreenProps {
  onNavigate: (tab: TabType) => void;
  onSelectProject: (project: Project) => void;
  onDonateToProject?: (project: Project) => void;
  projects: Project[];
  missions: Mission[];
  stories?: ImpactStory[];
  stats?: OrgStats;
  dispatches?: FieldDispatch[];
  user?: UserProfile;
  donations?: DonationRecord[];
  onOpenAdminStudio?: () => void;
  onEditProject?: (project: Project) => void;
  onEditStats?: () => void;
  onEditStory?: (story: ImpactStory) => void;
  onAddNewStory?: () => void;
  onOpenCorporateCSR?: () => void;
  onOpenTaxCert?: () => void;
  onOpenWebhooks?: () => void;
  onOpenAboutOrg?: () => void;
  onOpenLegalPolicies?: (policyId?: string) => void;
  onOpenRightsCenter?: () => void;
  onOpenAuthoritativeConsole?: (tab?: 'profile' | 'impact' | 'transparency' | 'team') => void;
  onOpenWorkAssignments?: () => void;
  onOpenApprovalPipeline?: () => void;
  pendingTasksCount?: number;
}

interface GalleryItem {
  id: string;
  figureNo: string;
  title: string;
  caption: string;
  location: string;
  date: string;
  tag: string;
  url: string;
  relatedTab: TabType;
}

// Smooth scroll-triggered count-up for verified numbers (always renders exact verified value immediately for reduced-motion or non-intersecting states)
const AnimatedMetricNumber: React.FC<{
  value: number | null | undefined;
  suffix?: string;
}> = ({ value, suffix = '' }) => {
  const [displayValue, setDisplayValue] = useState<number | null>(value ?? null);
  const elRef = useRef<HTMLDivElement | null>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    setDisplayValue(value ?? null);
  }, [value]);

  useEffect(() => {
    if (value == null || hasAnimatedRef.current) return;
    if (typeof window === 'undefined') return;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const node = elRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasAnimatedRef.current) return;
        hasAnimatedRef.current = true;
        observer.disconnect();

        const duration = 950;
        const startTime = performance.now();
        const startVal = Math.max(0, Math.floor(value * 0.25));

        const step = (now: number) => {
          const progress = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          const next = Math.round(startVal + (value - startVal) * eased);
          setDisplayValue(next);
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            setDisplayValue(value);
          }
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [value]);

  if (value == null || displayValue == null) {
    return (
      <div
        ref={elRef}
        className="font-mono text-lg sm:text-xl font-semibold text-stone-500 dark:text-zinc-400 tracking-tight"
      >
        Pending Audit
      </div>
    );
  }

  return (
    <div
      ref={elRef}
      className="font-mono text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white tracking-tight tabular-nums"
    >
      {displayValue.toLocaleString('en-IN')}
      {suffix}
    </div>
  );
};

const getProgrammeImage = (project: Project): string => {
  const cat = (project.category || '').toLowerCase();
  const title = (project.title || '').toLowerCase();
  if (cat.includes('education') || title.includes('aabha') || title.includes('school')) {
    return aabhaEducationImg;
  }
  if (cat.includes('health') || title.includes('clinic') || title.includes('medical')) {
    return mobileClinicImg;
  }
  if (cat.includes('hunger') || title.includes('annapoorna') || title.includes('meal') || title.includes('food')) {
    return annapoornaMealsImg;
  }
  if (cat.includes('water') || title.includes('water') || title.includes('jal')) {
    return cleanWaterImg;
  }
  return heroCommunityImg;
};

const HELPS_PILLARS = [
  {
    letter: 'H',
    word: 'Health',
    summary:
      'Free diagnostic mobile clinics, preventive screenings, and essential medicine distribution reaching underserved urban settlements and rural villages around Ludhiana.'
  },
  {
    letter: 'E',
    word: 'Education',
    summary:
      'AABHA open-air and evening remedial learning centers near GNDEC Ludhiana equipping first-generation slum learners with literacy, numeracy, and school readiness.'
  },
  {
    letter: 'L',
    word: 'Liberty',
    summary:
      'Breaking intergenerational cycles of poverty through women’s vocational skill training, legal awareness, and dignified pathways to self-reliance.'
  },
  {
    letter: 'P',
    word: 'Peace',
    summary:
      'Inclusive, non-sectarian neighborhood cohesion built through shared community langar kitchens, civic dialogue, and mutual care.'
  },
  {
    letter: 'S',
    word: 'Service',
    summary:
      'Zero-cost grassroots seva mobilizing college students, doctors, and citizens for daily hunger relief, clean water access, and emergency aid.'
  }
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onSelectProject,
  onDonateToProject,
  projects,
  stories = [],
  dispatches = [],
  user,
  onOpenAdminStudio,
  onOpenCorporateCSR,
  onOpenTaxCert,
  onOpenAuthoritativeConsole,
  onOpenWorkAssignments,
  onOpenApprovalPipeline,
  pendingTasksCount = 0
}) => {
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  const isManagement =
    user?.role === 'management' ||
    user?.role === 'program_manager' ||
    user?.role === 'content_manager';
  const isApplicant =
    user?.role === 'volunteer_applicant' ||
    user?.volunteerApplicationStatus === 'pending_review';
  const isVolunteer = user?.role === 'volunteer' && !isApplicant;

  const orgProfile = authoritativeOrgService.getProfile();
  const [impactData, setImpactData] = useState(() => authoritativeOrgService.getImpactData());
  const transparency = authoritativeOrgService.getFinancialTransparency();

  useEffect(() => {
    const unsub = authoritativeOrgService.subscribe(() => {
      setImpactData(authoritativeOrgService.getImpactData());
    });
    return unsub;
  }, []);

  // Interactive engagement states
  const [activePathway, setActivePathway] = useState<'donate' | 'volunteer' | 'assistance' | 'csr'>('donate');
  const [activePillarIdx, setActivePillarIdx] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [simAmount, setSimAmount] = useState<number>(1500);

  const visibleStories = stories.slice(0, 4);
  const activeStory = visibleStories[activeStoryIdx] || visibleStories[0];

  const programCategories = useMemo(() => {
    const cats = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ['All', ...cats];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const galleryPhotos: GalleryItem[] = [
    {
      id: 'g1',
      figureNo: 'Fig. 01',
      title: 'AABHA Evening Learning Courtyard',
      caption:
        'Volunteer educators mentoring first-generation learners in foundational literacy, arithmetic, and school readiness.',
      location: 'Gill Road Cluster, Ludhiana',
      date: 'March 2026',
      tag: 'Education',
      url: aabhaEducationImg,
      relatedTab: 'projects'
    },
    {
      id: 'g2',
      figureNo: 'Fig. 02',
      title: 'Mobile Doctor Diagnostic Outreach',
      caption:
        'Preventive checkups, vitals screening, and no-cost medicines brought directly to elderly residents in rural courtyards.',
      location: 'Dhandari Kalan Rural Belt',
      date: 'February 2026',
      tag: 'Healthcare',
      url: mobileClinicImg,
      relatedTab: 'projects'
    },
    {
      id: 'g3',
      figureNo: 'Fig. 03',
      title: 'Annapoorna Community Langar Kitchen',
      caption:
        'Freshly prepared, nutritious hot vegetarian meals served with warmth and dignity to daily-wage earners and families.',
      location: 'Railway Colony, Ludhiana',
      date: 'March 2026',
      tag: 'Nutrition',
      url: annapoornaMealsImg,
      relatedTab: 'projects'
    },
    {
      id: 'g4',
      figureNo: 'Fig. 04',
      title: 'Village Clean Drinking Water Station',
      caption:
        'Community-maintained filtration tap delivering safe, potable drinking water to households in rural Malwa.',
      location: 'Malwa Rural Belt, Punjab',
      date: 'January 2026',
      tag: 'Water Security',
      url: cleanWaterImg,
      relatedTab: 'projects'
    },
    {
      id: 'g5',
      figureNo: 'Fig. 05',
      title: 'GNDEC Youth Volunteer Mentorship',
      caption:
        'University student volunteers conducting sunlit weekend classes and distributing school notebooks across neighborhood clusters.',
      location: 'Near GNDEC Campus, Ludhiana',
      date: 'February 2026',
      tag: 'Community',
      url: heroCommunityImg,
      relatedTab: 'volunteer'
    }
  ];

  // Keyboard controls for editorial lightbox
  useEffect(() => {
    if (lightboxIdx === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % galleryPhotos.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIdx, galleryPhotos.length]);

  // Audited allocation ratios from authoritativeOrgService
  const progPct = transparency.expenditureRatios.programmePercentage;
  const adminPct = transparency.expenditureRatios.administrativePercentage;
  const fundPct = transparency.expenditureRatios.fundraisingPercentage;

  const progAmount = Math.round((simAmount * progPct) / 100);
  const adminAmount = Math.round((simAmount * adminPct) / 100);
  const fundAmount = Math.max(0, simAmount - progAmount - adminAmount);

  const estMeals = Math.max(1, Math.floor(progAmount / 45));
  const estSchoolDays = Math.max(1, Math.floor(progAmount / 120));
  const estCheckups = Math.max(1, Math.floor(progAmount / 250));

  const pathwayConfigs = {
    donate: {
      eyebrow: '88.4% Direct Field Allocation',
      title: 'Fund verified education, medical camps, and daily nutrition.',
      description:
        'Every qualifying contribution receives a statutory Section 80G(5)(vi) receipt with automated Form 10BE reconciliation.',
      cta: 'Proceed to Secure Giving',
      action: () => onNavigate('donate')
    },
    volunteer: {
      eyebrow: 'GNDEC & Regional Youth Network',
      title: 'Spend two hours a week teaching or serving on the ground.',
      description:
        'Join active field squads across Ludhiana for AABHA remedial classes, weekend medical camps, and winter ration drives with verified service certificates.',
      cta: 'Explore Volunteer Roles',
      action: () => onNavigate('volunteer')
    },
    assistance: {
      eyebrow: 'Zero-Cost Public Welfare Desk',
      title: 'Request emergency medical, food, or education support.',
      description:
        'Our Ludhiana field desk reviews community assistance requests within 7 business days with complete dignity and confidentiality.',
      cta: 'Submit Aid Request',
      action: () => onNavigate('assistance')
    },
    csr: {
      eyebrow: 'MCA Form CSR-1 Certified · CSR00018492',
      title: 'Partner with HELPS for audited Schedule VII CSR programmes.',
      description:
        'Receive quarterly utilization statements, independent CA audits, and geo-tagged field documentation for institutional grants.',
      cta: 'Open Corporate CSR Dossier',
      action: () => (onOpenCorporateCSR ? onOpenCorporateCSR() : onNavigate('transparency'))
    }
  };

  const currentPathway = pathwayConfigs[activePathway];
  const activePillar = HELPS_PILLARS[activePillarIdx];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-20 space-y-16 sm:space-y-24 animate-fadeIn text-stone-900 dark:text-zinc-100">
      {/* SECTION 1: Administrator Studio Strip (Only for Admin) */}
      {isAdmin && onOpenAdminStudio && (
        <section className="bg-stone-950 text-white rounded-2xl p-4 sm:px-6 border border-stone-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-600 flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-orange-400">
                Authoritative Administration Console
              </div>
              <p className="text-xs text-stone-300">
                All metrics, financial statements, and programme registries sync directly to statutory records.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onOpenAuthoritativeConsole && (
              <button
                type="button"
                onClick={() => onOpenAuthoritativeConsole('profile')}
                className="px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-stone-100 text-xs font-semibold rounded-xl border border-stone-700 transition-colors cursor-pointer"
              >
                Authoritative Dossier
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAdminStudio}
              className="px-3.5 py-2 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Content Studio
            </button>
          </div>
        </section>
      )}

      {/* SECTION 1B: Management Operations Strip */}
      {isManagement && (
        <section className="bg-slate-950 text-white rounded-2xl p-4 sm:px-6 border border-blue-900/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-blue-300">
                Management Operations Desk
              </div>
              <p className="text-xs text-slate-300">
                Delegate field tasks, review volunteer submissions, and endorse verified reports for Admin approval.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onOpenWorkAssignments && (
              <button
                type="button"
                onClick={onOpenWorkAssignments}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Field Tasks {pendingTasksCount > 0 ? `(${pendingTasksCount})` : ''}
              </button>
            )}
            {onOpenApprovalPipeline && (
              <button
                type="button"
                onClick={onOpenApprovalPipeline}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold rounded-xl border border-slate-700 transition-colors cursor-pointer"
              >
                Review Pipeline
              </button>
            )}
          </div>
        </section>
      )}

      {/* SECTION 1C: Volunteer Field Strip */}
      {isVolunteer && (
        <section className="bg-emerald-950 text-white rounded-2xl p-4 sm:px-6 border border-emerald-800/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                Volunteer Field Workspace
              </div>
              <p className="text-xs text-emerald-100/80">
                View your assigned ground tasks, log field hours, and submit verification reports to Management.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onOpenWorkAssignments && (
              <button
                type="button"
                onClick={onOpenWorkAssignments}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                My Assigned Tasks {pendingTasksCount > 0 ? `(${pendingTasksCount})` : ''}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('volunteer')}
              className="px-3.5 py-2 bg-emerald-900 hover:bg-emerald-800 text-emerald-100 text-xs font-semibold rounded-xl border border-emerald-700 transition-colors cursor-pointer"
            >
              Volunteer Portal
            </button>
          </div>
        </section>
      )}

      {/* SECTION 2 & 3: Warm Documentary Editorial Hero */}
      <section className="space-y-6 animate-editorial-up">
        <div className="relative overflow-hidden rounded-3xl bg-stone-950 text-white border border-stone-800/80 shadow-xl">
          {/* Rich Full-Color Documentary Photography */}
          <div className="absolute inset-0 z-0">
            <img
              src={heroCommunityImg}
              alt="Children learning with a volunteer mentor under neem trees in Punjab"
              className="w-full h-full object-cover object-center sm:object-[68%_center] scale-[1.01]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-stone-950/95 via-stone-950/75 to-stone-950/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-transparent to-stone-950/30" />
          </div>

          <div className="relative z-10 px-6 sm:px-12 lg:px-16 pt-14 sm:pt-20 pb-10 sm:pb-12">
            <div className="max-w-2xl">
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-orange-300/95 mb-5">
                Est. 2016 <span className="mx-1.5 text-stone-500" aria-hidden="true">·</span> Ludhiana, Punjab{' '}
                <span className="mx-1.5 text-stone-500" aria-hidden="true">·</span> Societies Act XXI of 1860
              </p>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-tight text-white leading-[1.08] text-balance mb-6">
                Dignity, education, and health for every human being.
              </h1>

              <p className="text-base sm:text-lg text-stone-200/95 max-w-xl leading-relaxed mb-9">
                HELPS Welfare Society delivers verifiable grassroots care across Punjab—from AABHA slum classrooms and mobile rural doctors to daily Annapoorna meals and clean drinking water.
              </p>

              {/* Prominent Donate & Secondary Pathways */}
              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('donate')}
                  className="px-7 py-3.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-orange-950/40 transition-all duration-200 flex items-center gap-2.5 cursor-pointer active:scale-[0.98]"
                >
                  <Heart className="w-4 h-4 fill-white" />
                  <span>Donate Now · 50% 80G Tax Relief</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="px-6 py-3.5 bg-white/12 hover:bg-white/20 backdrop-blur-md text-white font-semibold text-sm rounded-xl border border-white/20 transition-all duration-200 flex items-center gap-2 cursor-pointer"
                >
                  <span>Explore Programmes</span>
                  <ArrowRight className="w-4 h-4 text-orange-300" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('volunteer')}
                  className="px-5 py-3.5 text-stone-200 hover:text-white font-semibold text-sm transition-colors flex items-center gap-1.5 cursor-pointer underline-offset-4 hover:underline"
                >
                  <span>Volunteer With Us</span>
                  <ArrowUpRight className="w-4 h-4 text-orange-300" />
                </button>
              </div>
            </div>

            {/* Architectural Verified Trust Ledger anchored inside Hero Base */}
            <div className="mt-12 sm:mt-16 pt-6 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-y-4 gap-x-6 text-xs">
              <div>
                <div className="font-mono text-base sm:text-lg font-bold text-white tabular-nums">
                  {progPct}%
                </div>
                <div className="text-stone-300/90 mt-0.5">Direct Programme Expenditure</div>
              </div>
              <div>
                <div className="font-mono text-base sm:text-lg font-bold text-white">
                  Section 80G
                </div>
                <div className="text-stone-300/90 mt-0.5">50% Tax Deduction & Form 10BE</div>
              </div>
              <div>
                <div className="font-mono text-base sm:text-lg font-bold text-white tabular-nums">
                  HR/2021/0285458
                </div>
                <div className="text-stone-300/90 mt-0.5">NITI Aayog NGO-DARPAN ID</div>
              </div>
              <div>
                <div className="font-mono text-base sm:text-lg font-bold text-emerald-300 tabular-nums">
                  CSR00018492
                </div>
                <div className="text-stone-300/90 mt-0.5">MCA Form CSR-1 Approved</div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Citizen Engagement Pathway Bar */}
        <div className="bg-white dark:bg-zinc-900/90 border border-stone-200/90 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-2xs">
          <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-stone-200/80 dark:border-zinc-800 divide-y lg:divide-y-0 divide-x divide-stone-200/80 dark:divide-zinc-800">
            {[
              { id: 'donate' as const, label: 'Give & Fund Impact', icon: Heart },
              { id: 'volunteer' as const, label: 'Volunteer On-Ground', icon: Users },
              { id: 'assistance' as const, label: 'Request Aid', icon: HeartHandshake },
              { id: 'csr' as const, label: 'Corporate CSR', icon: Briefcase }
            ].map((item) => {
              const Icon = item.icon;
              const active = activePathway === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePathway(item.id)}
                  className={`flex items-center justify-center sm:justify-start gap-2.5 px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold transition-all cursor-pointer relative ${
                    active
                      ? 'bg-orange-50/70 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300'
                      : 'text-stone-600 dark:text-zinc-400 hover:bg-stone-50 dark:hover:bg-zinc-800/50 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-orange-600 dark:text-orange-400' : 'text-stone-400'}`} />
                  <span>{item.label}</span>
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-600 dark:bg-orange-400" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="px-6 sm:px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-stone-50/40 dark:bg-zinc-900/40">
            <div className="space-y-1 max-w-2xl">
              <div className="text-[11px] font-mono uppercase tracking-wider text-orange-700 dark:text-orange-400 font-semibold">
                {currentPathway.eyebrow}
              </div>
              <div className="font-serif text-lg sm:text-xl font-bold text-stone-900 dark:text-white">
                {currentPathway.title}
              </div>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                {currentPathway.description}
              </p>
            </div>
            <button
              type="button"
              onClick={currentPathway.action}
              className="shrink-0 px-5 py-3 bg-stone-900 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-950 font-bold text-xs sm:text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{currentPathway.cta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4: Audited Field Achievements (Museum Hairline Ledger) */}
      <section aria-label="Verified Impact Statistics">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-700 dark:text-orange-400 mb-1.5">
              Grassroots Reach · {impactData.reportingYear} · Independently Audited
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-white text-balance">
              Verified Field Achievements
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('impact')}
            className="text-xs sm:text-sm font-semibold text-orange-700 dark:text-orange-400 hover:text-orange-800 dark:hover:text-orange-300 inline-flex items-center gap-1.5 cursor-pointer group"
          >
            <span>Inspect Full Impact Ledger</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 border-y border-stone-300/80 dark:border-zinc-800 divide-y md:divide-y-0 divide-x divide-stone-200/80 dark:divide-zinc-800 bg-white/70 dark:bg-zinc-900/40">
          {[
            {
              metric: impactData.metrics.totalBeneficiaries,
              icon: Users,
              accent: 'text-orange-600 dark:text-orange-400',
              label: 'Lives Empowered'
            },
            {
              metric: impactData.metrics.childrenSupported,
              icon: GraduationCap,
              accent: 'text-sky-600 dark:text-sky-400',
              label: 'Children Educated'
            },
            {
              metric: impactData.metrics.mealsServed,
              icon: Utensils,
              accent: 'text-emerald-600 dark:text-emerald-400',
              label: 'Nutritious Meals'
            },
            {
              metric: impactData.metrics.healthCamps,
              icon: HeartPulse,
              accent: 'text-rose-600 dark:text-rose-400',
              label: 'Medical Camps'
            },
            {
              metric: impactData.metrics.cleanWaterWells,
              icon: Droplets,
              accent: 'text-cyan-600 dark:text-cyan-400',
              label: 'Clean Water Units'
            },
            {
              metric: impactData.metrics.volunteers,
              icon: HeartHandshake,
              accent: 'text-amber-600 dark:text-amber-400',
              label: 'Active Volunteers'
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onNavigate('impact')}
                className="text-left p-5 sm:p-6 hover:bg-stone-50 dark:hover:bg-zinc-900 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
              >
                <Icon className={`w-5 h-5 ${item.accent} transition-transform duration-300 group-hover:scale-110`} />
                <div>
                  <AnimatedMetricNumber
                    value={item.metric?.value}
                    suffix={item.metric?.displaySuffix || ''}
                  />
                  <div className="text-xs font-medium text-stone-600 dark:text-zinc-400 mt-1">
                    {item.label}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: Organisation Introduction + Interactive H·E·L·P·S Acronym Explorer */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-700 dark:text-orange-400 mb-2">
              Who We Are · Society Mandate
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-white leading-[1.15] text-balance">
              A decade of compassionate grassroots action in Punjab.
            </h2>
          </div>

          <p className="text-base text-stone-600 dark:text-zinc-300 leading-relaxed">
            Founded in 2016 near Guru Nanak Dev Engineering College (GNDEC) in Ludhiana, HELPS Welfare Society was created on one uncompromising conviction: lasting social transformation happens shoulder-to-shoulder with marginalized communities.
          </p>

          {/* Interactive H-E-L-P-S Pillars */}
          <div className="pt-2 space-y-4">
            <div className="text-xs font-mono uppercase tracking-wider text-stone-500 dark:text-zinc-400">
              Explore what HELPS stands for
            </div>
            <div className="flex flex-wrap gap-2">
              {HELPS_PILLARS.map((pillar, idx) => {
                const isActive = idx === activePillarIdx;
                return (
                  <button
                    key={pillar.letter}
                    type="button"
                    onClick={() => setActivePillarIdx(idx)}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 border ${
                      isActive
                        ? 'bg-stone-900 dark:bg-white text-white dark:text-stone-950 border-stone-900 dark:border-white shadow-xs'
                        : 'bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-orange-400'
                    }`}
                  >
                    <span
                      className={`font-serif font-bold text-base ${
                        isActive ? 'text-orange-400 dark:text-orange-600' : 'text-orange-600 dark:text-orange-400'
                      }`}
                    >
                      {pillar.letter}
                    </span>
                    <span>{pillar.word}</span>
                  </button>
                );
              })}
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200/90 dark:border-zinc-800">
              <div className="font-serif text-lg font-bold text-stone-900 dark:text-white mb-1">
                {activePillar.letter} — {activePillar.word}
              </div>
              <p className="text-sm text-stone-600 dark:text-zinc-300 leading-relaxed">
                {activePillar.summary}
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="px-5 py-3 bg-stone-900 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-950 font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
            >
              Read Founding Story
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mission')}
              className="px-5 py-3 bg-white dark:bg-zinc-900 text-stone-800 dark:text-zinc-200 font-semibold text-xs sm:text-sm rounded-xl border border-stone-200 dark:border-zinc-700 hover:border-stone-400 transition-colors cursor-pointer"
            >
              Mission & Theory of Change
            </button>
            <button
              type="button"
              onClick={() => onNavigate('team')}
              className="px-4 py-3 text-stone-600 dark:text-zinc-400 hover:text-orange-600 dark:hover:text-orange-400 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              Meet Our Leadership →
            </button>
          </div>
        </div>

        {/* Official Society Dossier */}
        <aside className="lg:col-span-5 bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-3xl border border-stone-200/90 dark:border-zinc-800 shadow-xs space-y-5">
          <div className="flex items-start justify-between gap-3 border-b border-stone-200/80 dark:border-zinc-800 pb-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-orange-700 dark:text-orange-400 font-semibold">
                Public Statutory Record
              </div>
              <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-white mt-0.5">
                Official Society Dossier
              </h3>
            </div>
            <Building2 className="w-5 h-5 text-stone-400 shrink-0 mt-1" />
          </div>

          <dl className="divide-y divide-stone-100 dark:divide-zinc-800/80 text-xs sm:text-sm">
            {[
              { label: 'Legal Name', value: orgProfile.legalName, mono: false },
              { label: 'Established', value: `${orgProfile.establishedYear} · Ludhiana, Punjab`, mono: true },
              { label: 'Societies Act Reg.', value: 'HR/2021/0285458', mono: true },
              { label: 'NITI Aayog DARPAN', value: 'HR/2021/0285458', mono: true },
              { label: 'MCA Form CSR-1', value: 'CSR00018492', mono: true, highlight: true },
              { label: 'Section 80G Order', value: 'CIT(E) CHD/80G/2016-17/4726', mono: true }
            ].map((row) => (
              <div key={row.label} className="py-3 flex items-center justify-between gap-4">
                <dt className="text-stone-500 dark:text-zinc-400 shrink-0">{row.label}</dt>
                <dd
                  className={`text-right ${row.mono ? 'font-mono tabular-nums text-xs' : 'font-medium'} ${
                    row.highlight
                      ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                      : 'text-stone-900 dark:text-white'
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <button
            type="button"
            onClick={() => onNavigate('transparency')}
            className="w-full py-3 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-stone-900 dark:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Verify Registration Certificates & Audits</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </aside>
      </section>

      {/* SECTION 6: Interactive Signature Programmes Showcase */}
      <section aria-label="Key Humanitarian Programmes">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-700 dark:text-orange-400 mb-1.5">
              Core Interventions
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-white text-balance">
              Signature Grassroots Programmes
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {programCategories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                    active
                      ? 'bg-stone-900 dark:bg-white text-white dark:text-stone-950 border-stone-900 dark:border-white'
                      : 'bg-white dark:bg-zinc-900 text-stone-600 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-orange-400'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured Lead Programme when viewing All */}
        {selectedCategory === 'All' && filteredProjects.length > 0 && (
          <div className="mb-8 bg-white dark:bg-zinc-900 border border-stone-200/90 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 group">
            <div className="lg:col-span-6 relative aspect-16/10 lg:aspect-auto min-h-[260px] overflow-hidden bg-stone-900">
              <img
                src={getProgrammeImage(filteredProjects[0])}
                alt={filteredProjects[0].title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>

            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400 mb-3">
                  <span className="font-mono uppercase tracking-wider text-orange-700 dark:text-orange-400 font-bold">
                    Featured · {filteredProjects[0].category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-stone-400" />
                    {filteredProjects[0].location}
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white leading-tight mb-3">
                  {filteredProjects[0].title}
                </h3>

                <p className="text-sm sm:text-base text-stone-600 dark:text-zinc-300 leading-relaxed mb-6">
                  {filteredProjects[0].description}
                </p>

                {/* Programme Funding & Reach */}
                <div className="space-y-2.5 pt-4 border-t border-stone-100 dark:border-zinc-800">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-stone-500 dark:text-zinc-400">
                      Verified Reach:{' '}
                      <strong className="text-stone-900 dark:text-white">
                        {filteredProjects[0].beneficiariesCount}
                      </strong>
                    </span>
                    <span className="font-mono font-bold text-orange-700 dark:text-orange-400 tabular-nums">
                      {filteredProjects[0].percentage}% funded
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-stone-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-orange-600 transition-all duration-700"
                      style={{ width: `${Math.min(100, Math.max(4, filteredProjects[0].percentage))}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-mono text-stone-500 dark:text-zinc-400 tabular-nums">
                    <span>Raised: ₹{filteredProjects[0].raisedAmount.toLocaleString('en-IN')}</span>
                    <span>Goal: ₹{filteredProjects[0].targetAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onDonateToProject) {
                      onDonateToProject(filteredProjects[0]);
                    } else {
                      onNavigate('donate');
                    }
                  }}
                  className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
                >
                  Support This Programme
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProject(filteredProjects[0])}
                  className="px-5 py-3 bg-stone-100 hover:bg-stone-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-stone-900 dark:text-white font-semibold text-xs sm:text-sm rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Full Field Dossier</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Supporting Programmes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(selectedCategory === 'All' ? filteredProjects.slice(1, 4) : filteredProjects.slice(0, 6)).map(
            (project) => (
              <article
                key={project.id}
                className="bg-white dark:bg-zinc-900 border border-stone-200/90 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="relative aspect-16/10 overflow-hidden bg-stone-900">
                    <img
                      src={getProgrammeImage(project)}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-zinc-400">
                      <span className="font-mono uppercase tracking-wider text-orange-700 dark:text-orange-400 font-bold">
                        {project.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{project.location}</span>
                    </div>

                    <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-white leading-snug">
                      {project.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                      {project.description}
                    </p>

                    <div className="pt-2 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-stone-500 dark:text-zinc-400">
                          Reach: <strong className="text-stone-900 dark:text-white">{project.beneficiariesCount}</strong>
                        </span>
                        <span className="font-mono font-semibold text-stone-700 dark:text-zinc-300 tabular-nums">
                          {project.percentage}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-stone-100 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-orange-600"
                          style={{ width: `${Math.min(100, Math.max(4, project.percentage))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-stone-100 dark:border-zinc-800 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="text-xs font-semibold text-stone-700 dark:text-zinc-300 hover:text-orange-600 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Programme Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (onDonateToProject) {
                        onDonateToProject(project);
                      } else {
                        onNavigate('donate');
                      }
                    }}
                    className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Donate
                  </button>
                </div>
              </article>
            )
          )}
        </div>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-800 dark:text-zinc-200 hover:border-orange-500 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            <span>View All {projects.length} Active Programmes</span>
            <ArrowRight className="w-4 h-4 text-orange-600" />
          </button>
        </div>
      </section>

      {/* SECTION 7: Editorial Stories of Restored Hope */}
      {activeStory && (
        <section className="bg-stone-950 text-white rounded-3xl p-6 sm:p-12 border border-stone-800 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-stone-800">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-400 mb-1.5">
                Ground Reality · Beneficiary Voice
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
                Stories of Restored Hope
              </h2>
            </div>

            <div className="flex items-center gap-4">
              {visibleStories.length > 1 && (
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-stone-400 tabular-nums mr-1">
                    {String(activeStoryIdx + 1).padStart(2, '0')} / {String(visibleStories.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveStoryIdx(
                        (prev) => (prev - 1 + visibleStories.length) % visibleStories.length
                      )
                    }
                    className="w-9 h-9 rounded-full border border-stone-700 hover:border-orange-400 hover:text-orange-400 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Previous story"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveStoryIdx((prev) => (prev + 1) % visibleStories.length)}
                    className="w-9 h-9 rounded-full border border-stone-700 hover:border-orange-400 hover:text-orange-400 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Next story"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => onNavigate('stories')}
                className="text-xs font-semibold text-orange-400 hover:text-orange-300 hidden sm:inline-flex items-center gap-1 cursor-pointer"
              >
                <span>All Stories</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div key={activeStory.id} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center animate-fadeIn">
            <div className="lg:col-span-5 aspect-4/3 rounded-2xl overflow-hidden border border-stone-800 bg-stone-900">
              <img
                src={activeStory.image}
                alt={activeStory.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = aabhaEducationImg;
                }}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="text-xs font-mono uppercase tracking-wider text-stone-400">
                {activeStory.category} <span className="mx-1.5" aria-hidden="true">·</span> {activeStory.location}
              </div>

              <blockquote className="font-serif text-2xl sm:text-3xl text-stone-100 italic leading-snug text-balance">
                “{activeStory.quote}”
              </blockquote>

              <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
                {activeStory.story}
              </p>

              <div className="pt-5 border-t border-stone-800 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-white text-sm">{activeStory.name}</div>
                  <div className="text-xs text-stone-400 mt-0.5">
                    {activeStory.role} · {activeStory.impactMetric}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('stories')}
                  className="text-xs font-semibold text-orange-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Read Full Field Dispatch</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 8: Authentic Photographic Archive with Editorial Lightbox */}
      <section aria-label="Verified Field Photo Gallery">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-700 dark:text-orange-400 mb-1.5">
              Field Documentation · Click Any Plate to Inspect
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-white">
              Authentic Photographic Archive
            </h2>
          </div>
          <span className="text-xs font-mono text-stone-500 dark:text-zinc-400">
            Ludhiana & Rural Punjab Operations
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {galleryPhotos.map((photo, index) => {
            const spanClass =
              index === 0
                ? 'md:col-span-7 aspect-16/10'
                : index === 1
                ? 'md:col-span-5 aspect-16/10 md:aspect-auto'
                : 'md:col-span-4 aspect-4/3';

            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIdx(index)}
                className={`${spanClass} group relative rounded-2xl overflow-hidden bg-stone-900 border border-stone-200/80 dark:border-zinc-800 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600`}
              >
                <img
                  src={photo.url}
                  alt={photo.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-transparent" />

                <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-stone-950/60 backdrop-blur-sm text-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <Expand className="w-4 h-4" />
                </div>

                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-orange-300/95 mb-1">
                    {photo.figureNo} <span className="mx-1 text-white/40">·</span> {photo.tag}
                  </div>
                  <div className="font-serif text-base sm:text-lg font-bold leading-snug">
                    {photo.title}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-stone-300/90 mt-1 font-mono">
                    <span>{photo.location}</span>
                    <span>{photo.date}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 11 (Elevated Earlier for Engagement): Interactive Rupee-to-Impact Allocation Calculator */}
      <section className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-12 border border-stone-200/90 dark:border-zinc-800 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Audited Fiscal Discipline & Allocation Bar */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-700 dark:text-orange-400 mb-2">
                Statutory Fiscal Governance · {transparency.expenditureRatios.reportingYear}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-white leading-tight text-balance">
                {progPct}% of every rupee reaches the field. Audited annually.
              </h2>
            </div>

            <p className="text-sm sm:text-base text-stone-600 dark:text-zinc-300 leading-relaxed">
              Independent Chartered Accountants ({transparency.expenditureRatios.auditedBy}) audit our books every financial year under the Income Tax Act, 1961. Qualifying donations receive 50% statutory deduction under Section 80G with automated Form 10BE reconciliation.
            </p>

            {/* Visual Proportional Allocation Bar */}
            <div className="space-y-3 pt-2">
              <div className="h-3 w-full rounded-full overflow-hidden flex bg-stone-100 dark:bg-zinc-800">
                <div
                  className="bg-emerald-600 h-full transition-all duration-500"
                  style={{ width: `${progPct}%` }}
                  title={`Programmes: ${progPct}%`}
                />
                <div
                  className="bg-amber-500 h-full transition-all duration-500"
                  style={{ width: `${adminPct}%` }}
                  title={`Administration: ${adminPct}%`}
                />
                <div
                  className="bg-stone-400 dark:bg-zinc-500 h-full transition-all duration-500"
                  style={{ width: `${fundPct}%` }}
                  title={`Fundraising: ${fundPct}%`}
                />
              </div>

              <div className="grid grid-cols-3 gap-4 pt-2 border-t border-stone-100 dark:border-zinc-800">
                <div>
                  <div className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {progPct}%
                  </div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 mt-0.5">
                    Programmes
                  </div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold text-stone-800 dark:text-zinc-200 tabular-nums">
                    {adminPct}%
                  </div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 mt-0.5">
                    Administration
                  </div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold text-stone-800 dark:text-zinc-200 tabular-nums">
                    {fundPct}%
                  </div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 mt-0.5">
                    Fundraising
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('transparency')}
                className="px-5 py-3 bg-stone-900 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-950 font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
              >
                Inspect Annual CA Statements
              </button>
              {onOpenTaxCert && (
                <button
                  type="button"
                  onClick={onOpenTaxCert}
                  className="px-5 py-3 bg-stone-100 hover:bg-stone-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-stone-800 dark:text-zinc-200 font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
                >
                  80G Form 10BE Info
                </button>
              )}
            </div>
          </div>

          {/* Right: Interactive Contribution Allocation Explorer */}
          <div className="lg:col-span-6 bg-[#FAF8F4] dark:bg-zinc-950/80 rounded-3xl p-6 sm:p-8 border border-stone-200/90 dark:border-zinc-800 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
                  See Where Every Rupee Goes
                </h3>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
                  Adjust an amount to preview its audited programme allocation before proceeding to give.
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-2xl sm:text-3xl font-bold text-orange-600 dark:text-orange-400 tabular-nums">
                  ₹{simAmount.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] font-mono text-stone-500 dark:text-zinc-400">
                  Selected Amount
                </div>
              </div>
            </div>

            {/* Quick Tier Selector */}
            <div className="grid grid-cols-4 gap-2">
              {[500, 1500, 3000, 5000].map((tier) => {
                const selected = simAmount === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSimAmount(tier)}
                    className={`py-2.5 rounded-xl font-mono text-xs sm:text-sm font-bold transition-all cursor-pointer tabular-nums border ${
                      selected
                        ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                        : 'bg-white dark:bg-zinc-900 text-stone-800 dark:text-zinc-200 border-stone-200 dark:border-zinc-700 hover:border-orange-400'
                    }`}
                  >
                    ₹{tier.toLocaleString('en-IN')}
                  </button>
                );
              })}
            </div>

            {/* Interactive Range Slider */}
            <div className="space-y-2">
              <input
                type="range"
                min={250}
                max={25000}
                step={250}
                value={simAmount}
                onChange={(e) => setSimAmount(Number(e.target.value))}
                aria-label="Contribution amount in Indian Rupees"
                className="helps-range w-full h-1.5 rounded-full bg-stone-200 dark:bg-zinc-800"
              />
              <div className="flex justify-between font-mono text-[11px] text-stone-400 tabular-nums">
                <span>₹250</span>
                <span>₹10,000</span>
                <span>₹25,000</span>
              </div>
            </div>

            {/* Audited Rupee Split Readout */}
            <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 text-center">
              <div>
                <div className="font-mono text-sm sm:text-base font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  ₹{progAmount.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-stone-500 dark:text-zinc-400 mt-0.5">
                  Direct Field
                </div>
              </div>
              <div className="border-x border-stone-100 dark:border-zinc-800">
                <div className="font-mono text-sm sm:text-base font-bold text-stone-800 dark:text-zinc-200 tabular-nums">
                  ₹{adminAmount.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-stone-500 dark:text-zinc-400 mt-0.5">
                  Admin & Audit
                </div>
              </div>
              <div>
                <div className="font-mono text-sm sm:text-base font-bold text-stone-800 dark:text-zinc-200 tabular-nums">
                  ₹{fundAmount.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-stone-500 dark:text-zinc-400 mt-0.5">
                  Outreach
                </div>
              </div>
            </div>

            {/* Illustrative Programme Cost Equivalents */}
            <div className="space-y-2 text-xs text-stone-600 dark:text-zinc-300">
              <div className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                Illustrative Field Programme Equivalents*
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800">
                  <div className="font-mono font-bold text-base text-stone-900 dark:text-white tabular-nums">
                    ~{estMeals}
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-zinc-400">Hot Meals</div>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800">
                  <div className="font-mono font-bold text-base text-stone-900 dark:text-white tabular-nums">
                    ~{estSchoolDays}
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-zinc-400">Learning Kits/Days</div>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800">
                  <div className="font-mono font-bold text-base text-stone-900 dark:text-white tabular-nums">
                    ~{estCheckups}
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-zinc-400">Clinic Visits</div>
                </div>
              </div>
              <p className="text-[11px] text-stone-400 dark:text-zinc-500">
                *Unit equivalents are illustrative programme cost estimates based on Punjab field operations. Final allocation is governed by the Donate checkout form.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('donate')}
              className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>Proceed to Donate ₹{simAmount.toLocaleString('en-IN')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 9 & 10: Dual Community Action Spread (Request Aid & Volunteer) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Beneficiary Support */}
        <div className="lg:col-span-5 bg-orange-50/80 dark:bg-orange-950/20 rounded-3xl p-7 sm:p-9 border border-orange-200/90 dark:border-orange-900/40 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-orange-800 dark:text-orange-400">
              <HeartHandshake className="w-4 h-4" />
              <span>Zero-Cost Public Welfare</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white leading-tight text-balance">
              Need medical, food, or education aid?
            </h2>
            <p className="text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
              HELPS Welfare Society provides free diagnostic healthcare, dry ration kits, school supplies, and emergency family assistance across Ludhiana and surrounding districts.
            </p>
            <div className="text-xs font-mono text-stone-600 dark:text-zinc-400 pt-1">
              Turnaround: 7 Business Days · Helpline: +91 94729 29856
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('assistance')}
              className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Request Humanitarian Aid</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="w-full py-3 bg-white dark:bg-zinc-900 text-stone-800 dark:text-zinc-200 font-semibold text-xs rounded-xl border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Contact Nodal Grievance Desk
            </button>
          </div>
        </div>

        {/* Volunteer & Youth Mobilization */}
        <div className="lg:col-span-7 bg-stone-950 text-white rounded-3xl p-7 sm:p-9 border border-stone-800 flex flex-col justify-between gap-7">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-400">
              Youth & University Mobilization · GNDEC Partnership
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white leading-tight text-balance">
              Stand shoulder-to-shoulder with communities on the ground.
            </h2>
            <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
              Together with Guru Nanak Dev Engineering College (GNDEC) and regional universities across Punjab, our volunteers teach at evening AABHA centers, coordinate weekend health camps, and lead seasonal relief drives.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-stone-300">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Verified hours & Director-signed certificates</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Hands-on AABHA mentorship near GNDEC</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Field logistics & disaster-relief leadership</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('volunteer')}
              className="px-6 py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
            >
              Sign Up as Field Volunteer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('internship')}
              className="px-5 py-3 bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-xs sm:text-sm rounded-xl border border-stone-700 transition-colors cursor-pointer"
            >
              University Internships
            </button>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="px-5 py-3 bg-transparent hover:bg-white/10 text-stone-300 hover:text-white font-semibold text-xs sm:text-sm rounded-xl border border-stone-700 transition-colors cursor-pointer"
            >
              Upcoming Field Events
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 12: AJ Verified Knowledge Guide */}
      <section className="bg-gradient-to-br from-stone-900 via-stone-900 to-zinc-950 text-white rounded-3xl p-7 sm:p-11 border border-stone-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-orange-400">
              <Bot className="w-4 h-4" />
              <span>Source-Backed Institutional Guide</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white text-balance">
              Have questions about 80G tax receipts, programmes, or volunteering? Ask AJ.
            </h2>
            <p className="text-sm text-stone-300 leading-relaxed max-w-2xl">
              AJ answers strictly from verified HELPS Welfare Society governance filings, financial statements, and field schedules—giving donors, students, and families instant, source-cited clarity.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {[
                'How do I claim 50% 80G tax exemption?',
                'What is the audited expenditure ratio?',
                'Where are AABHA centers located?',
                'How do college students volunteer?'
              ].map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onNavigate('aj-assistant')}
                  className="px-3.5 py-2 rounded-xl bg-stone-800/90 hover:bg-stone-700 border border-stone-700 text-stone-200 text-xs transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <button
              type="button"
              onClick={() => onNavigate('aj-assistant')}
              className="w-full sm:w-auto px-7 py-4 bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-orange-950/40 transition-all active:scale-[0.98] flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Bot className="w-5 h-5" />
              <span>Open AJ Verified Guide</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 13: Latest Field Dispatches */}
      <section aria-label="Latest News & Field Dispatches">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-700 dark:text-orange-400 mb-1.5">
              Field Dispatch
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-white">
              Recent Ground Updates
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('stories')}
            className="text-xs sm:text-sm font-semibold text-orange-700 dark:text-orange-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>All Field Dispatches</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border-y border-stone-300/80 dark:border-zinc-800 divide-y md:divide-y-0 md:divide-x divide-stone-200/80 dark:divide-zinc-800 bg-white/70 dark:bg-zinc-900/40">
          {dispatches.slice(0, 3).map((item) => (
            <article
              key={item.id}
              className="p-6 sm:p-7 flex flex-col justify-between gap-5 hover:bg-white dark:hover:bg-zinc-900 transition-colors"
            >
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-zinc-400 mb-3">
                  <span className="text-orange-700 dark:text-orange-400 font-semibold">{item.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{item.date}</span>
                </div>
                <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-white mb-2.5 leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                  {item.meta}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('stories')}
                className="text-xs font-semibold text-stone-900 dark:text-white hover:text-orange-600 dark:hover:text-orange-400 inline-flex items-center gap-1.5 cursor-pointer w-fit"
              >
                <span>Read Dispatch</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 14: Verified Statutory Registrations & Partners */}
      <section className="space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-700 dark:text-orange-400 mb-1.5">
              Authoritative Institutional Alignments
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white">
              Verified Statutory Registrations & Partners
            </h2>
          </div>
          <p className="text-xs text-stone-500 dark:text-zinc-400 max-w-sm">
            HELPS Welfare Society publishes only verified statutory registries and active academic collaborators.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-stone-200/90 dark:border-zinc-800 rounded-2xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-stone-200/90 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
          {[
            {
              org: 'NITI Aayog',
              sub: 'NGO-DARPAN Portal',
              code: 'HR/2021/0285458'
            },
            {
              org: 'Ministry of Corporate Affairs',
              sub: 'Form CSR-1 Registration',
              code: 'CSR00018492'
            },
            {
              org: 'GNDEC Ludhiana',
              sub: 'Student Volunteer Chapter',
              code: 'AABHA Education Hub'
            },
            {
              org: 'Income Tax Department',
              sub: '12A & 80G Statutory Order',
              code: 'CIT(E) CHD/80G/16-17'
            }
          ].map((partner) => (
            <div key={partner.org} className="p-6 space-y-1.5">
              <div className="font-serif text-base font-bold text-stone-900 dark:text-white">
                {partner.org}
              </div>
              <div className="text-xs text-stone-500 dark:text-zinc-400">{partner.sub}</div>
              <div className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold pt-1 tabular-nums">
                {partner.code}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial Photo Lightbox Modal */}
      {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={galleryPhotos[lightboxIdx].title}
          className="fixed inset-0 z-50 bg-stone-950/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-fadeIn"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative w-full max-w-4xl bg-stone-950 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-stone-900/90 hover:bg-stone-800 text-white border border-stone-700 flex items-center justify-center cursor-pointer"
              aria-label="Close photograph viewer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative aspect-16/10 bg-black">
              <img
                src={galleryPhotos[lightboxIdx].url}
                alt={galleryPhotos[lightboxIdx].title}
                className="w-full h-full object-cover"
              />

              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((prev) =>
                    prev === null ? 0 : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
                  )
                }
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-stone-950/75 hover:bg-stone-900 text-white border border-white/15 flex items-center justify-center cursor-pointer"
                aria-label="Previous photograph"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((prev) =>
                    prev === null ? 0 : (prev + 1) % galleryPhotos.length
                  )
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-stone-950/75 hover:bg-stone-900 text-white border border-white/15 flex items-center justify-center cursor-pointer"
                aria-label="Next photograph"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
              <div className="space-y-1.5 max-w-2xl">
                <div className="text-[11px] font-mono uppercase tracking-wider text-orange-400">
                  {galleryPhotos[lightboxIdx].figureNo} · {galleryPhotos[lightboxIdx].tag} ·{' '}
                  {galleryPhotos[lightboxIdx].location} · {galleryPhotos[lightboxIdx].date}
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold">
                  {galleryPhotos[lightboxIdx].title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                  {galleryPhotos[lightboxIdx].caption}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const target = galleryPhotos[lightboxIdx].relatedTab;
                    setLightboxIdx(null);
                    onNavigate(target);
                  }}
                  className="px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-white text-xs font-semibold rounded-xl border border-stone-700 cursor-pointer"
                >
                  Explore Programme
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxIdx(null);
                    onNavigate('donate');
                  }}
                  className="px-4 py-2.5 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Donate Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
