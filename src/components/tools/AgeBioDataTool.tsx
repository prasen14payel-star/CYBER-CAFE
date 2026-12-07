import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Plus,
  Trash2,
  Upload,
  Check,
  Eye,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Calendar,
  FileText,
  X,
  ZoomIn,
  Palette,
} from 'lucide-react';
import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import {
  ADDITIONAL_SAMPLE_TEXTS,
  CV_ACCENT_THEMES,
  CV_TEMPLATES,
  EDUCATION_LEVEL_PRESETS,
  OBJECTIVE_PRESETS,
  QUICK_SKILLS,
  calculateExactAge,
  createInitialCvData,
  createSampleCvData,
  CvAccentThemeId,
  CvData,
  CvSectionToggles,
  CvTemplateId,
} from './cv/cvTypes';
import { CvA4Preview } from './cv/CvA4Preview';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

interface ScaledA4FrameProps {
  data: CvData;
  cutoffDate: string;
  aspectClass?: string;
  initialScale?: number;
}

const ScaledA4Frame: React.FC<ScaledA4FrameProps> = ({
  data,
  cutoffDate,
  aspectClass = 'aspect-[794/1123]',
  initialScale = 0.35,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(initialScale);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / 794);
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${aspectClass} overflow-hidden bg-white select-none`}
    >
      <div
        style={{
          width: '794px',
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          pointerEvents: 'none',
        }}
      >
        <CvA4Preview data={data} cutoffDate={cutoffDate} />
      </div>
    </div>
  );
};

interface AccentSwatchPickerProps {
  value: CvAccentThemeId;
  onChange: (themeId: CvAccentThemeId) => void;
  compact?: boolean;
}

const AccentSwatchPicker: React.FC<AccentSwatchPickerProps> = ({
  value,
  onChange,
  compact = false,
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 shrink-0">
      <Palette className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
      {compact ? 'Accent:' : 'Template Accent Color:'}
    </span>
    <div className="flex flex-wrap items-center gap-1.5">
      {CV_ACCENT_THEMES.map((theme) => {
        const active = value === theme.id;
        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => onChange(theme.id)}
            title={theme.label}
            aria-label={`Accent color: ${theme.label}`}
            aria-pressed={active}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer ${
              active
                ? 'border-cyan-400 bg-slate-800 text-white ring-1 ring-cyan-400/50'
                : 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-slate-500 hover:text-white'
            }`}
          >
            <span
              className="h-3 w-3 rounded-full border border-white/40 shrink-0"
              style={{ backgroundColor: theme.swatchHex }}
            />
            <span>{theme.label}</span>
          </button>
        );
      })}
    </div>
  </div>
);

export const AgeBioDataTool: React.FC = () => {
  const todayIso = new Date().toISOString().slice(0, 10);

  // Top mode: Age Calculator OR 3-Step CV & Bio-Data Studio
  const [studioTab, setStudioTab] = useState<'cv-studio' | 'age-calc'>('cv-studio');

  // Age Calculator State (intact + synced with CV DOB)
  const [calcDob, setCalcDob] = useState('2001-05-14');
  const [cutoffDate, setCutoffDate] = useState(todayIso);

  // 3-Step CV Studio State
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [splitPreview, setSplitPreview] = useState(false);
  const [cv, setCv] = useState<CvData>(() => createInitialCvData(todayIso));
  const [zoomTemplateId, setZoomTemplateId] = useState<CvTemplateId | null>(null);
  const [customSkill, setCustomSkill] = useState('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfMessage, setPdfMessage] = useState<string | null>(null);

  const captureContainerRef = useRef<HTMLDivElement | null>(null);

  const samplePreviews = useMemo(
    () =>
      CV_TEMPLATES.map((tpl) => ({
        meta: tpl,
        sampleData: createSampleCvData(tpl.id, cv.accentTheme),
      })),
    [cv.accentTheme]
  );

  const zoomedTemplate = useMemo(
    () =>
      zoomTemplateId
        ? samplePreviews.find((item) => item.meta.id === zoomTemplateId) ?? null
        : null,
    [zoomTemplateId, samplePreviews]
  );

  const calcAge = useMemo(
    () => calculateExactAge(calcDob, cutoffDate),
    [calcDob, cutoffDate]
  );

  const cvAge = useMemo(
    () => (cv.dob ? calculateExactAge(cv.dob, cutoffDate) : null),
    [cv.dob, cutoffDate]
  );

  const toggleSection = (key: keyof CvSectionToggles) => {
    setCv((prev) => ({
      ...prev,
      sections: { ...prev.sections, [key]: !prev.sections[key] },
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const dataUrl = await readFileAsDataUrl(f);
    setCv((prev) => ({ ...prev, photoDataUrl: dataUrl }));
  };

  const handleSignatureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const dataUrl = await readFileAsDataUrl(f);
    setCv((prev) => ({ ...prev, signatureDataUrl: dataUrl }));
  };

  const addEducationRow = (presetExam = '') => {
    setCv((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          exam: presetExam,
          board: '',
          year: '',
          percentage: '',
        },
      ],
    }));
  };

  const updateEducationRow = (
    id: string,
    field: 'exam' | 'board' | 'year' | 'percentage',
    value: string
  ) => {
    setCv((prev) => ({
      ...prev,
      education: prev.education.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    }));
  };

  const removeEducationRow = (id: string) => {
    setCv((prev) => ({
      ...prev,
      education: prev.education.filter((r) => r.id !== id),
    }));
  };

  const addExperienceRow = () => {
    setCv((prev) => ({
      ...prev,
      isFresher: false,
      sections: { ...prev.sections, experience: true },
      experience: [
        ...prev.experience,
        {
          id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          company: '',
          position: '',
          period: '',
          responsibilities: '',
        },
      ],
    }));
  };

  const updateExperienceRow = (
    id: string,
    field: 'company' | 'position' | 'period' | 'responsibilities',
    value: string
  ) => {
    setCv((prev) => ({
      ...prev,
      experience: prev.experience.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    }));
  };

  const toggleSkill = (skill: string) => {
    setCv((prev) => {
      const exists = prev.skills.includes(skill);
      return {
        ...prev,
        skills: exists ? prev.skills.filter((s) => s !== skill) : [...prev.skills, skill],
      };
    });
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!cv.skills.includes(trimmed)) {
      setCv((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    }
    setCustomSkill('');
  };

  const toggleLanguage = (
    langName: string,
    field: 'selected' | 'read' | 'write' | 'speak'
  ) => {
    setCv((prev) => ({
      ...prev,
      languages: prev.languages.map((l) =>
        l.name === langName ? { ...l, [field]: !l[field] } : l
      ),
    }));
  };

  const handleDownloadHighQualityPdf = async () => {
    const target = captureContainerRef.current?.querySelector('#cv-a4-sheet') as HTMLElement | null;
    if (!target) return;

    setDownloadingPdf(true);
    setPdfMessage(null);
    try {
      const canvas = await html2canvas(target, {
        scale: 3, // Crisp ~300 DPI equivalent
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.96);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageW = pdf.internal.pageSize.getWidth(); // 210mm
      const pageH = pdf.internal.pageSize.getHeight(); // 297mm
      const imgH = (canvas.height * pageW) / canvas.width;

      if (imgH <= pageH + 1.5) {
        pdf.addImage(imgData, 'JPEG', 0, 0, pageW, Math.min(imgH, pageH));
      } else {
        // Multi-page pagination cleanly if user added lots of experience/education rows
        let remainingHeight = imgH;
        let positionY = 0;
        while (remainingHeight > 0) {
          pdf.addImage(imgData, 'JPEG', 0, positionY, pageW, imgH);
          remainingHeight -= pageH;
          if (remainingHeight > 2) {
            pdf.addPage();
            positionY -= pageH;
          }
        }
      }

      const safeName =
        (cv.fullName || 'biodata').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'cv';
      pdf.save(`jit-${safeName}-${cv.templateId}.pdf`);
      setPdfMessage('High-Quality A4 PDF downloaded successfully.');
    } catch {
      setPdfMessage('PDF export could not complete. Try removing unsupported image formats.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Studio Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStudioTab('cv-studio')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              studioTab === 'cv-studio'
                ? 'bg-cyan-500 text-slate-950'
                : 'border border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
            }`}
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            CV &amp; Bio-Data Builder Studio
          </button>

          <button
            type="button"
            onClick={() => setStudioTab('age-calc')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              studioTab === 'age-calc'
                ? 'bg-emerald-500 text-slate-950'
                : 'border border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
            }`}
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            Exam Cutoff Age Calculator
          </button>
        </div>

        {studioTab === 'cv-studio' && (
          <div className="flex items-center gap-1.5 text-xs">
            {[
              { num: 1 as const, label: '1. Template' },
              { num: 2 as const, label: '2. Details' },
              { num: 3 as const, label: '3. Preview & PDF' },
            ].map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`rounded-lg px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                  step === s.num
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* AGE CALCULATOR MODE */}
      {studioTab === 'age-calc' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-lg font-bold text-white">
                Exact Age Calculator (Exam &amp; Form Cutoff Date)
              </h4>
              <p className="text-xs text-slate-400">
                Calculate exact Years, Months &amp; Days for SSC, WBPSC, Police, Railway &amp; College forms.
              </p>
            </div>
            <div className="flex gap-1.5 text-xs">
              {[
                { label: 'Today', date: todayIso },
                { label: '01-01-2026', date: '2026-01-01' },
                { label: '01-07-2026', date: '2026-07-01' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setCutoffDate(preset.date)}
                  className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-300 hover:border-cyan-400 hover:text-white cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Date of Birth</label>
              <input
                type="date"
                value={calcDob}
                onChange={(e) => setCalcDob(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">
                Age as on (Cutoff Date)
              </label>
              <input
                type="date"
                value={cutoffDate}
                onChange={(e) => setCutoffDate(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white"
              />
            </div>
          </div>

          {calcAge ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-950 border border-emerald-500/30 px-5 py-4">
              <div>
                <p className="font-mono text-xl sm:text-2xl font-bold text-emerald-400 tabular-nums">
                  {calcAge.years} Years · {calcAge.months} Months · {calcAge.days} Days
                </p>
                <p className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
                  Total Days: {calcAge.totalDays.toLocaleString('en-IN')} days
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCv((prev) => ({ ...prev, dob: calcDob, autoIncludeAge: true }));
                  setStudioTab('cv-studio');
                  setStep(2);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Use DOB in CV Studio
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <p className="text-xs text-amber-400">Select a cutoff date after Date of Birth.</p>
          )}
        </div>
      )}

      {/* CV & BIO-DATA BUILDER STUDIO (3-STEP WORKFLOW) */}
      {studioTab === 'cv-studio' && (
        <>
          {/* STEP 1: CHOOSE TEMPLATE */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-display text-lg font-bold text-white">
                    Step 1: Choose a Print-Ready A4 CV / Bio-Data Template
                  </h4>
                  <p className="text-xs text-slate-400">
                    Inspect live A4 samples below, zoom any design, or customize the accent theme anytime.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Next: Fill Optional Sections
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Accent Color Swatch Bar */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3">
                <AccentSwatchPicker
                  value={cv.accentTheme}
                  onChange={(themeId) => setCv((p) => ({ ...p, accentTheme: themeId }))}
                />
              </div>

              {/* 6 Large Realistic Mini-A4 Template Cards */}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {samplePreviews.map(({ meta, sampleData }) => {
                  const selected = cv.templateId === meta.id;
                  return (
                    <div
                      key={meta.id}
                      onClick={() => setCv((prev) => ({ ...prev, templateId: meta.id }))}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setCv((prev) => ({ ...prev, templateId: meta.id }));
                        }
                      }}
                      className={`group flex flex-col rounded-2xl border p-3.5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                        selected
                          ? 'border-cyan-400 bg-slate-900 ring-1 ring-cyan-400/50 shadow-lg shadow-cyan-950/30'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                      }`}
                    >
                      {/* Tall Scaled Mini-A4 Document Preview (~1:1.35) */}
                      <div className="relative overflow-hidden rounded-xl border border-slate-700/90 bg-white shadow-md">
                        <ScaledA4Frame
                          data={sampleData}
                          cutoffDate={cutoffDate}
                          aspectClass="aspect-[1/1.35]"
                          initialScale={0.36}
                        />

                        {/* Hover / Top-right Zoom Sample Action */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setZoomTemplateId(meta.id);
                          }}
                          className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-lg bg-slate-950/90 border border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-lg backdrop-blur-sm hover:border-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                          Zoom Sample
                        </button>

                        {selected && (
                          <div className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 shadow">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Selected
                          </div>
                        )}
                      </div>

                      {/* Card Footer Metadata & Actions */}
                      <div className="mt-3.5 flex flex-1 flex-col justify-between gap-2.5 px-0.5">
                        <div className="space-y-1">
                          <h5 className="font-display text-sm font-bold text-white leading-snug">
                            {meta.name}
                          </h5>
                          <p className="text-xs text-slate-300 leading-relaxed">{meta.tagline}</p>
                          <p className="text-[11px] text-emerald-400 pt-0.5">
                            Best for: {meta.bestFor}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCv((prev) => ({ ...prev, templateId: meta.id }));
                            }}
                            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              selected
                                ? 'bg-cyan-500 text-slate-950'
                                : 'border border-slate-700 bg-slate-950 text-slate-200 hover:border-cyan-400 hover:text-white'
                            }`}
                          >
                            {selected ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Selected Template
                              </>
                            ) : (
                              'Select Template'
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setZoomTemplateId(meta.id);
                            }}
                            aria-label={`Zoom ${meta.name} sample`}
                            className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300 hover:border-cyan-400 hover:text-cyan-300 cursor-pointer"
                          >
                            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: FILL ALL 7 OPTIONAL SECTIONS (WITH OPTIONAL SPLIT-SCREEN LIVE PREVIEW) */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-display text-lg font-bold text-white">
                    Step 2: Fill Optional Sections
                  </h4>
                  <p className="text-xs text-slate-400">
                    Every field &amp; section is 100% optional. Blank fields and OFF sections hide automatically.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSplitPreview((p) => !p)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      splitPreview
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300'
                        : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {splitPreview ? 'Hide Split Preview' : 'Live Preview & Edit Split'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
                  >
                    Step 3: Live A4 Preview &amp; PDF
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className={`grid gap-5 ${splitPreview ? 'lg:grid-cols-12 items-start' : ''}`}>
                {/* Left Editor Form */}
                <div className={`${splitPreview ? 'lg:col-span-7' : ''} space-y-4`}>
                  {/* SECTION 1: PERSONAL DETAILS */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3.5">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                      <h5 className="font-display text-sm font-bold text-cyan-300">
                        Section 1: Personal Details
                      </h5>
                      <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cv.sections.personal}
                          onChange={() => toggleSection('personal')}
                          className="h-4 w-4 accent-cyan-500"
                        />
                        Show Section
                      </label>
                    </div>

                    {cv.sections.personal && (
                      <div className="space-y-3">
                        {/* Photo Upload & Crop Shape */}
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                          <div className="flex items-center gap-3">
                            {cv.photoDataUrl ? (
                              <img
                                src={cv.photoDataUrl}
                                alt="Uploaded Passport"
                                className={`h-14 w-14 object-cover border border-slate-600 bg-white ${
                                  cv.photoShape === 'circle' ? 'rounded-full' : 'rounded'
                                }`}
                              />
                            ) : (
                              <div className="h-14 w-14 rounded border border-dashed border-slate-700 flex items-center justify-center text-[10px] text-slate-500">
                                No Photo
                              </div>
                            )}
                            <div className="space-y-1">
                              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:border-cyan-400 cursor-pointer">
                                <Upload className="h-3.5 w-3.5" />
                                Upload Passport Photo
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handlePhotoUpload}
                                  className="hidden"
                                />
                              </label>
                              {cv.photoDataUrl && (
                                <button
                                  type="button"
                                  onClick={() => setCv((prev) => ({ ...prev, photoDataUrl: null }))}
                                  className="ml-2 inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                                >
                                  <X className="h-3 w-3" /> Remove
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-slate-400">Frame:</span>
                            <button
                              type="button"
                              onClick={() => setCv((p) => ({ ...p, photoShape: 'square' }))}
                              className={`px-2.5 py-1 rounded cursor-pointer ${
                                cv.photoShape === 'square'
                                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                                  : 'bg-slate-900 text-slate-300 border border-slate-700'
                              }`}
                            >
                              Square
                            </button>
                            <button
                              type="button"
                              onClick={() => setCv((p) => ({ ...p, photoShape: 'circle' }))}
                              className={`px-2.5 py-1 rounded cursor-pointer ${
                                cv.photoShape === 'circle'
                                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                                  : 'bg-slate-900 text-slate-300 border border-slate-700'
                              }`}
                            >
                              Circle
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={cv.fullName}
                            onChange={(e) => setCv((p) => ({ ...p, fullName: e.target.value }))}
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                          />
                          <input
                            type="text"
                            placeholder="Father's Name"
                            value={cv.fatherName}
                            onChange={(e) => setCv((p) => ({ ...p, fatherName: e.target.value }))}
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                          />
                          <input
                            type="text"
                            placeholder="Mother's Name"
                            value={cv.motherName}
                            onChange={(e) => setCv((p) => ({ ...p, motherName: e.target.value }))}
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                          />
                          <div className="space-y-1">
                            <input
                              type="date"
                              aria-label="Date of Birth"
                              value={cv.dob}
                              onChange={(e) => setCv((p) => ({ ...p, dob: e.target.value }))}
                              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                            />
                            <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={cv.autoIncludeAge}
                                onChange={(e) =>
                                  setCv((p) => ({ ...p, autoIncludeAge: e.target.checked }))
                                }
                                className="h-3.5 w-3.5 accent-emerald-500"
                              />
                              Auto-show calculated age
                              {cvAge ? ` (${cvAge.years}y ${cvAge.months}m)` : ''}
                            </label>
                          </div>
                          <select
                            value={cv.gender}
                            onChange={(e) => setCv((p) => ({ ...p, gender: e.target.value }))}
                            aria-label="Gender"
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                          >
                            <option value="">Gender (Optional - Hide)</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                          <select
                            value={cv.maritalStatus}
                            onChange={(e) =>
                              setCv((p) => ({ ...p, maritalStatus: e.target.value }))
                            }
                            aria-label="Marital Status"
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                          >
                            <option value="">Marital Status (Optional - Hide)</option>
                            <option value="Unmarried">Unmarried</option>
                            <option value="Married">Married</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Nationality (e.g. Indian)"
                            value={cv.nationality}
                            onChange={(e) => setCv((p) => ({ ...p, nationality: e.target.value }))}
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                          />
                          <input
                            type="text"
                            list="religion-options"
                            placeholder="Religion (Optional)"
                            value={cv.religion}
                            onChange={(e) => setCv((p) => ({ ...p, religion: e.target.value }))}
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                          />
                          <datalist id="religion-options">
                            <option value="Hinduism" />
                            <option value="Islam" />
                            <option value="Christianity" />
                            <option value="Sikhism" />
                            <option value="Buddhism" />
                            <option value="Jainism" />
                          </datalist>
                          <input
                            type="tel"
                            placeholder="Mobile Number"
                            value={cv.mobile}
                            onChange={(e) => setCv((p) => ({ ...p, mobile: e.target.value }))}
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                          />
                          <input
                            type="email"
                            placeholder="Email ID"
                            value={cv.email}
                            onChange={(e) => setCv((p) => ({ ...p, email: e.target.value }))}
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                          />
                        </div>

                        <textarea
                          rows={2}
                          placeholder="Full Address (Village/Town, PO, PS, District, State, PIN)"
                          value={cv.address}
                          onChange={(e) => setCv((p) => ({ ...p, address: e.target.value }))}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                        />
                      </div>
                    )}
                  </div>

                  {/* SECTION 2: EDUCATIONAL QUALIFICATION */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                      <h5 className="font-display text-sm font-bold text-cyan-300">
                        Section 2: Educational Qualification
                      </h5>
                      <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cv.sections.education}
                          onChange={() => toggleSection('education')}
                          className="h-4 w-4 accent-cyan-500"
                        />
                        Show Section
                      </label>
                    </div>

                    {cv.sections.education && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-slate-400">Quick Add:</span>
                          {EDUCATION_LEVEL_PRESETS.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => addEducationRow(preset)}
                              className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-200 hover:border-cyan-400 cursor-pointer"
                            >
                              + {preset}
                            </button>
                          ))}
                        </div>

                        {cv.education.map((row) => (
                          <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                            <input
                              type="text"
                              placeholder="Exam / Degree"
                              value={row.exam}
                              onChange={(e) => updateEducationRow(row.id, 'exam', e.target.value)}
                              className="col-span-4 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                            />
                            <input
                              type="text"
                              placeholder="Board / University"
                              value={row.board}
                              onChange={(e) => updateEducationRow(row.id, 'board', e.target.value)}
                              className="col-span-3 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                            />
                            <input
                              type="text"
                              placeholder="Year"
                              value={row.year}
                              onChange={(e) => updateEducationRow(row.id, 'year', e.target.value)}
                              className="col-span-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                            />
                            <input
                              type="text"
                              placeholder="% / CGPA"
                              value={row.percentage}
                              onChange={(e) =>
                                updateEducationRow(row.id, 'percentage', e.target.value)
                              }
                              className="col-span-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                            />
                            <button
                              type="button"
                              onClick={() => removeEducationRow(row.id)}
                              aria-label="Delete education row"
                              className="col-span-1 text-rose-400 hover:text-rose-300 flex justify-center cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() => addEducationRow('')}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add More Row
                        </button>
                      </div>
                    )}
                  </div>

                  {/* SECTION 3: WORK EXPERIENCE */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                      <h5 className="font-display text-sm font-bold text-cyan-300">
                        Section 3: Work Experience
                      </h5>
                      <div className="flex items-center gap-4">
                        <label className="inline-flex items-center gap-1.5 text-xs text-emerald-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={cv.isFresher}
                            onChange={(e) =>
                              setCv((p) => ({ ...p, isFresher: e.target.checked }))
                            }
                            className="h-3.5 w-3.5 accent-emerald-500"
                          />
                          Fresher (No Experience)
                        </label>
                        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={cv.sections.experience}
                            onChange={() => toggleSection('experience')}
                            className="h-4 w-4 accent-cyan-500"
                          />
                          Show Section
                        </label>
                      </div>
                    </div>

                    {cv.sections.experience && !cv.isFresher && (
                      <div className="space-y-3">
                        {cv.experience.map((exp) => (
                          <div
                            key={exp.id}
                            className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-2"
                          >
                            <div className="grid gap-2 sm:grid-cols-3">
                              <input
                                type="text"
                                placeholder="Company Name"
                                value={exp.company}
                                onChange={(e) =>
                                  updateExperienceRow(exp.id, 'company', e.target.value)
                                }
                                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                              />
                              <input
                                type="text"
                                placeholder="Job Position"
                                value={exp.position}
                                onChange={(e) =>
                                  updateExperienceRow(exp.id, 'position', e.target.value)
                                }
                                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                              />
                              <input
                                type="text"
                                placeholder="Working Period (e.g. 2022–2025)"
                                value={exp.period}
                                onChange={(e) =>
                                  updateExperienceRow(exp.id, 'period', e.target.value)
                                }
                                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                              />
                            </div>
                            <div className="flex gap-2 items-start">
                              <input
                                type="text"
                                placeholder="Job Responsibilities"
                                value={exp.responsibilities}
                                onChange={(e) =>
                                  updateExperienceRow(exp.id, 'responsibilities', e.target.value)
                                }
                                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setCv((p) => ({
                                    ...p,
                                    experience: p.experience.filter((x) => x.id !== exp.id),
                                  }))
                                }
                                aria-label="Remove experience"
                                className="p-1.5 text-rose-400 hover:text-rose-300 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={addExperienceRow}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Experience
                        </button>
                      </div>
                    )}
                  </div>

                  {/* SECTION 4: SKILLS */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                      <h5 className="font-display text-sm font-bold text-cyan-300">
                        Section 4: Skills
                      </h5>
                      <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cv.sections.skills}
                          onChange={() => toggleSection('skills')}
                          className="h-4 w-4 accent-cyan-500"
                        />
                        Show Section
                      </label>
                    </div>

                    {cv.sections.skills && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-1.5">
                          {QUICK_SKILLS.map((sk) => {
                            const active = cv.skills.includes(sk);
                            return (
                              <button
                                key={sk}
                                type="button"
                                onClick={() => toggleSkill(sk)}
                                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-emerald-500 text-slate-950'
                                    : 'border border-slate-700 bg-slate-950 text-slate-300 hover:border-cyan-400'
                                }`}
                              >
                                {active ? '✓ ' : '+ '}
                                {sk}
                              </button>
                            );
                          })}
                        </div>

                        {cv.skills.filter((s) => !QUICK_SKILLS.includes(s)).length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {cv.skills
                              .filter((s) => !QUICK_SKILLS.includes(s))
                              .map((sk) => (
                                <button
                                  key={sk}
                                  type="button"
                                  onClick={() => toggleSkill(sk)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/20 border border-cyan-500/40 px-2.5 py-1 text-xs text-cyan-200 cursor-pointer"
                                >
                                  {sk} <X className="h-3 w-3" />
                                </button>
                              ))}
                          </div>
                        )}

                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Other Technical Skills (e.g., Photoshop, HTML, Data Entry)"
                            value={customSkill}
                            onChange={(e) => setCustomSkill(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addCustomSkill();
                              }
                            }}
                            className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                          />
                          <button
                            type="button"
                            onClick={addCustomSkill}
                            className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-slate-700 cursor-pointer"
                          >
                            + Add Skill
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SECTION 5: LANGUAGES KNOWN */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                      <h5 className="font-display text-sm font-bold text-cyan-300">
                        Section 5: Languages Known
                      </h5>
                      <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cv.sections.languages}
                          onChange={() => toggleSection('languages')}
                          className="h-4 w-4 accent-cyan-500"
                        />
                        Show Section
                      </label>
                    </div>

                    {cv.sections.languages && (
                      <div className="space-y-2.5">
                        {cv.languages.map((lang) => (
                          <div
                            key={lang.name}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs"
                          >
                            <label className="inline-flex items-center gap-2 font-semibold text-white cursor-pointer">
                              <input
                                type="checkbox"
                                checked={lang.selected}
                                onChange={() => toggleLanguage(lang.name, 'selected')}
                                className="h-4 w-4 accent-cyan-500"
                              />
                              {lang.name}
                            </label>

                            {lang.selected && (
                              <div className="flex items-center gap-3 text-slate-300">
                                {(['read', 'write', 'speak'] as const).map((cap) => (
                                  <label
                                    key={cap}
                                    className="inline-flex items-center gap-1 capitalize cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={lang[cap]}
                                      onChange={() => toggleLanguage(lang.name, cap)}
                                      className="h-3.5 w-3.5 accent-emerald-500"
                                    />
                                    {cap}
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}

                        <input
                          type="text"
                          placeholder="Other Languages (e.g., Sanskrit, Nepali)"
                          value={cv.otherLanguages}
                          onChange={(e) => setCv((p) => ({ ...p, otherLanguages: e.target.value }))}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                        />
                      </div>
                    )}
                  </div>

                  {/* SECTION 6: ADDITIONAL DETAILS */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                      <h5 className="font-display text-sm font-bold text-cyan-300">
                        Section 6: Additional Details
                      </h5>
                      <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cv.sections.additional}
                          onChange={() => toggleSection('additional')}
                          className="h-4 w-4 accent-cyan-500"
                        />
                        Show Section
                      </label>
                    </div>

                    {cv.sections.additional && (
                      <div className="space-y-3">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span className="text-xs font-medium text-slate-300">
                              Career Objective
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {OBJECTIVE_PRESETS.map((p) => (
                                <button
                                  key={p.label}
                                  type="button"
                                  onClick={() =>
                                    setCv((prev) => ({ ...prev, careerObjective: p.text }))
                                  }
                                  className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] text-cyan-300 hover:border-cyan-400 cursor-pointer"
                                >
                                  <Sparkles className="h-2.5 w-2.5" />
                                  {p.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          <textarea
                            rows={2}
                            placeholder="Write or pick a Career Objective preset above..."
                            value={cv.careerObjective}
                            onChange={(e) =>
                              setCv((p) => ({ ...p, careerObjective: e.target.value }))
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                          />
                        </div>

                        {(
                          [
                            {
                              key: 'trainingCertificates',
                              label: 'Training / Certificates',
                              placeholder: 'e.g., Diploma in Computer Application (DCA)',
                              sample: ADDITIONAL_SAMPLE_TEXTS.trainingCertificates,
                            },
                            {
                              key: 'achievements',
                              label: 'Achievements',
                              placeholder: 'Awards, sports, academic or office achievements...',
                              sample: ADDITIONAL_SAMPLE_TEXTS.achievements,
                            },
                            {
                              key: 'strengths',
                              label: 'Strengths',
                              placeholder: 'e.g., Punctual, Quick Learner, Team Player',
                              sample: ADDITIONAL_SAMPLE_TEXTS.strengths,
                            },
                            {
                              key: 'hobbies',
                              label: 'Hobbies',
                              placeholder: 'e.g., Reading, Computing, Music',
                              sample: ADDITIONAL_SAMPLE_TEXTS.hobbies,
                            },
                          ] as const
                        ).map((field) => (
                          <div key={field.key}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-slate-300">
                                {field.label}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setCv((p) => ({ ...p, [field.key]: field.sample }))
                                }
                                className="text-[11px] text-emerald-400 hover:text-emerald-300 cursor-pointer"
                              >
                                + Autofill Sample
                              </button>
                            </div>
                            <input
                              type="text"
                              placeholder={field.placeholder}
                              value={cv[field.key]}
                              onChange={(e) =>
                                setCv((p) => ({ ...p, [field.key]: e.target.value }))
                              }
                              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* SECTION 7: DECLARATION */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                      <h5 className="font-display text-sm font-bold text-cyan-300">
                        Section 7: Declaration
                      </h5>
                      <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cv.sections.declaration}
                          onChange={() => toggleSection('declaration')}
                          className="h-4 w-4 accent-cyan-500"
                        />
                        Show Section
                      </label>
                    </div>

                    {cv.sections.declaration && (
                      <div className="space-y-3">
                        <textarea
                          rows={2}
                          value={cv.declarationText}
                          onChange={(e) =>
                            setCv((p) => ({ ...p, declarationText: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                        />

                        <div className="grid gap-2.5 sm:grid-cols-3">
                          <input
                            type="date"
                            aria-label="Declaration Date"
                            value={cv.declarationDate}
                            onChange={(e) =>
                              setCv((p) => ({ ...p, declarationDate: e.target.value }))
                            }
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-xs text-white"
                          />
                          <input
                            type="text"
                            placeholder="Place (e.g., Barasat)"
                            value={cv.declarationPlace}
                            onChange={(e) =>
                              setCv((p) => ({ ...p, declarationPlace: e.target.value }))
                            }
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                          />
                          <input
                            type="text"
                            placeholder="Typed Signature (Optional)"
                            value={cv.typedSignature}
                            onChange={(e) =>
                              setCv((p) => ({ ...p, typedSignature: e.target.value }))
                            }
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-emerald-300 hover:border-emerald-400 cursor-pointer">
                            <Upload className="h-3.5 w-3.5" />
                            {cv.signatureDataUrl ? 'Change Signature Image' : 'Upload Signature Image (Optional)'}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleSignatureUpload}
                              className="hidden"
                            />
                          </label>
                          {cv.signatureDataUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setCv((p) => ({ ...p, signatureDataUrl: null }))
                              }
                              className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                            >
                              Remove Signature
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:text-white cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Back to Templates
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                    >
                      Preview A4 &amp; Download PDF
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Right Live Split Preview Column */}
                {splitPreview && (
                  <div className="lg:col-span-5 sticky top-2 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span>Live A4 Preview</span>
                      <select
                        value={cv.templateId}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            templateId: e.target.value as CvData['templateId'],
                          }))
                        }
                        aria-label="Switch template"
                        className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white"
                      >
                        {CV_TEMPLATES.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="overflow-auto rounded-xl border border-slate-700 bg-slate-950 p-2.5 max-h-[72vh]">
                      <div className="rounded-lg overflow-hidden shadow-lg">
                        <ScaledA4Frame data={cv} cutoffDate={cutoffDate} initialScale={0.48} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: LIVE A4 PREVIEW, ON-THE-FLY TEMPLATE SWITCHER & 300 DPI PDF DOWNLOAD */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-display text-lg font-bold text-white">
                    Step 3: Live A4 Preview &amp; High-Quality PDF Download
                  </h4>
                  <p className="text-xs text-slate-400">
                    Switch templates or accent colors anytime below before downloading your 300 DPI A4 PDF.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-400 hover:text-white whitespace-nowrap cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Edit Details
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadHighQualityPdf}
                    disabled={downloadingPdf}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    {downloadingPdf ? 'Rendering 300 DPI PDF...' : 'Download High-Quality A4 PDF'}
                  </button>
                </div>
              </div>

              {/* On-the-fly Template Switcher Bar + Accent Swatches */}
              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {CV_TEMPLATES.map((tpl) => {
                    const active = cv.templateId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setCv((p) => ({ ...p, templateId: tpl.id }))}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'bg-cyan-500 text-slate-950'
                            : 'border border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                        }`}
                      >
                        {tpl.name}
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-slate-800 pt-2.5">
                  <AccentSwatchPicker
                    value={cv.accentTheme}
                    onChange={(themeId) => setCv((p) => ({ ...p, accentTheme: themeId }))}
                  />
                </div>
              </div>

              {pdfMessage && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-300">
                  {pdfMessage}
                </div>
              )}

              {/* Crisp Scaled A4 Viewport */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3 sm:p-6 flex justify-center">
                <div className="w-full max-w-[700px] rounded-xl overflow-hidden shadow-2xl border border-slate-700">
                  <ScaledA4Frame data={cv} cutoffDate={cutoffDate} initialScale={0.82} />
                </div>
              </div>
            </div>
          )}

          {/* FULL-SIZE SAMPLE ZOOM MODAL */}
          {zoomedTemplate && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-6"
              role="dialog"
              aria-modal="true"
              aria-label={`Full-size sample preview for ${zoomedTemplate.meta.name}`}
              onClick={() => setZoomTemplateId(null)}
            >
              <div
                className="relative flex w-full max-w-4xl max-h-[92vh] flex-col rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3.5 sm:px-6">
                  <div className="min-w-0">
                    <h4 className="font-display text-base sm:text-lg font-bold text-white">
                      {zoomedTemplate.meta.name}
                    </h4>
                    <p className="text-xs text-slate-400">
                      {zoomedTemplate.meta.tagline} · Best for: {zoomedTemplate.meta.bestFor}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setCv((p) => ({ ...p, templateId: zoomedTemplate.meta.id }));
                        setZoomTemplateId(null);
                        setStep(2);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-cyan-400 whitespace-nowrap cursor-pointer"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Use This Template
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomTemplateId(null)}
                      aria-label="Close sample preview"
                      className="rounded-lg border border-slate-700 bg-slate-950 p-2 text-slate-300 hover:border-slate-500 hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Live Theme Swatches inside Zoom Modal */}
                <div className="border-b border-slate-800 bg-slate-950/60 px-4 py-2.5 sm:px-6">
                  <AccentSwatchPicker
                    compact
                    value={cv.accentTheme}
                    onChange={(themeId) => setCv((p) => ({ ...p, accentTheme: themeId }))}
                  />
                </div>

                {/* Full A4 Sample Scroll Area */}
                <div className="flex-1 overflow-y-auto bg-slate-950 p-4 sm:p-6 flex justify-center">
                  <div className="w-full max-w-[720px] rounded-lg overflow-hidden shadow-2xl border border-slate-700 h-fit">
                    <ScaledA4Frame
                      data={zoomedTemplate.sampleData}
                      cutoffDate={cutoffDate}
                      initialScale={0.85}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Unscaled Off-Screen 794px A4 Node for Exact 300 DPI html2canvas-pro Capture */}
          <div
            ref={captureContainerRef}
            aria-hidden="true"
            style={{
              position: 'fixed',
              left: '-10000px',
              top: 0,
              width: '794px',
              pointerEvents: 'none',
              zIndex: -1,
            }}
          >
            <CvA4Preview data={cv} cutoffDate={cutoffDate} />
          </div>
        </>
      )}
    </div>
  );
};
