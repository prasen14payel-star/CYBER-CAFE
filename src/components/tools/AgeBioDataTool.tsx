import React, { useMemo, useState } from 'react';
import { Download, Plus, Trash2, Upload } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { loadImageFromFile } from '../../utils/canvasAndPdfHelpers';

interface EduRow {
  exam: string;
  board: string;
  year: string;
  percentage: string;
}

function calculateExactAge(dobStr: string, cutoffStr: string) {
  if (!dobStr || !cutoffStr) return null;
  const dob = new Date(`${dobStr}T00:00:00`);
  const cutoff = new Date(`${cutoffStr}T00:00:00`);
  if (Number.isNaN(dob.getTime()) || Number.isNaN(cutoff.getTime()) || cutoff < dob) {
    return null;
  }

  let years = cutoff.getFullYear() - dob.getFullYear();
  let months = cutoff.getMonth() - dob.getMonth();
  let days = cutoff.getDate() - dob.getDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(cutoff.getFullYear(), cutoff.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const totalDays = Math.floor((cutoff.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24));
  return { years, months, days, totalDays };
}

export const AgeBioDataTool: React.FC = () => {
  const todayIso = new Date().toISOString().slice(0, 10);

  // Age Calculator State
  const [dob, setDob] = useState('2001-05-14');
  const [cutoffDate, setCutoffDate] = useState(todayIso);

  // Bio-Data / CV State
  const [fullName, setFullName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [gender, setGender] = useState('Male');
  const [category, setCategory] = useState('General');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [languages, setLanguages] = useState('Bengali, English, Hindi');
  const [skills, setSkills] = useState('MS Word, Excel, PowerPoint, Tally & Online Operations');
  const [experience, setExperience] = useState('Fresher');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [eduRows, setEduRows] = useState<EduRow[]>([
    { exam: 'Madhyamik (10th)', board: 'WBBSE', year: '2017', percentage: '78%' },
    { exam: 'Higher Secondary (12th)', board: 'WBCHSE', year: '2019', percentage: '75%' },
  ]);

  const age = useMemo(() => calculateExactAge(dob, cutoffDate), [dob, cutoffDate]);

  const handleAddEdu = () => {
    setEduRows((prev) => [...prev, { exam: '', board: '', year: '', percentage: '' }]);
  };

  const handleUpdateEdu = (idx: number, field: keyof EduRow, val: string) => {
    setEduRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row))
    );
  };

  const handleDownloadBioDataPdf = async () => {
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    let y = 18;

    // Header
    pdf.setFillColor(15, 23, 42);
    pdf.rect(0, 0, pageW, 28, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(18);
    pdf.text('CURRICULUM VITAE / BIO-DATA', 14, 14);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.5);
    pdf.setTextColor(186, 230, 253);
    pdf.text(`${fullName || 'Applicant Bio-Data'}  |  Mobile: ${mobile || '-'}`, 14, 21.5);

    y = 38;

    // Optional Photo on top-right
    if (photoFile) {
      try {
        const img = await loadImageFromFile(photoFile);
        const canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = 380;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, 300, 380);
          ctx.drawImage(img, 0, 0, 300, 380);
          const photoData = canvas.toDataURL('image/jpeg', 0.9);
          pdf.addImage(photoData, 'JPEG', pageW - 44, 34, 30, 38);
          pdf.setDrawColor(148, 163, 184);
          pdf.rect(pageW - 44, 34, 30, 38);
        }
      } catch {
        // Ignore broken photo cleanly
      }
    }

    const drawSectionTitle = (title: string) => {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11.5);
      pdf.setTextColor(15, 23, 42);
      pdf.text(title, 14, y);
      pdf.setDrawColor(6, 182, 212);
      pdf.setLineWidth(0.5);
      pdf.line(14, y + 1.8, pageW - 14, y + 1.8);
      y += 8;
    };

    const drawField = (label: string, value: string, maxW = 135) => {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(51, 65, 85);
      pdf.text(`${label}:`, 14, y);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(15, 23, 42);
      const wrapped = pdf.splitTextToSize(value || '-', maxW - 42);
      pdf.text(wrapped, 58, y);
      y += Math.max(6.2, wrapped.length * 5);
    };

    drawSectionTitle('PERSONAL DETAILS');
    drawField('Full Name', fullName || '-');
    drawField("Father's Name", fatherName || '-');
    drawField(
      'Date of Birth',
      dob + (age ? ` (Age: ${age.years} Yrs, ${age.months} Mos, ${age.days} Days)` : '')
    );
    drawField('Gender / Category', `${gender} / ${category}`);
    drawField('Mobile Number', mobile || '-');
    drawField('Email Address', email || '-');
    drawField('Residential Address', address || '-', 175);
    drawField('Languages Known', languages || '-', 175);

    y += 4;
    drawSectionTitle('EDUCATIONAL QUALIFICATIONS');

    // Table header
    pdf.setFillColor(241, 245, 249);
    pdf.rect(14, y - 4, pageW - 28, 7, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.setTextColor(15, 23, 42);
    pdf.text('Examination', 16, y);
    pdf.text('Board / University', 68, y);
    pdf.text('Year', 138, y);
    pdf.text('Marks / %', 166, y);
    y += 7;

    pdf.setFont('helvetica', 'normal');
    for (const row of eduRows) {
      if (!row.exam && !row.board) continue;
      pdf.text(row.exam.slice(0, 26), 16, y);
      pdf.text(row.board.slice(0, 32), 68, y);
      pdf.text(row.year.slice(0, 8), 138, y);
      pdf.text(row.percentage.slice(0, 10), 166, y);
      pdf.setDrawColor(226, 232, 240);
      pdf.line(14, y + 2, pageW - 14, y + 2);
      y += 7;
    }

    y += 5;
    drawSectionTitle('COMPUTER SKILLS & EXPERIENCE');
    drawField('Computer & Skills', skills || '-', 175);
    drawField('Work Experience', experience || 'Fresher', 175);

    y += 10;
    pdf.setFont('helvetica', 'italic');
    pdf.setFontSize(9.5);
    pdf.setTextColor(71, 85, 105);
    pdf.text(
      'Declaration: I hereby declare that all the information furnished above is true to the best of my knowledge.',
      14,
      y
    );

    y += 14;
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Date: ${todayIso}`, 14, y);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`Signature: ${fullName || '________________'}`, pageW - 65, y);

    const safeName = (fullName || 'biodata').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    pdf.save(`jit-biodata-${safeName}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Part A: Exact Age Calculator */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-base font-semibold text-white">
            1. Exact Age Calculator (Exam Cutoff Date)
          </h4>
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
                className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-cyan-400 hover:text-white cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Date of Birth</label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Age as on (Cutoff Date)</label>
            <input
              type="date"
              value={cutoffDate}
              onChange={(e) => setCutoffDate(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
            />
          </div>
        </div>

        {age ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-950/90 border border-emerald-500/30 px-4 py-3">
            <p className="font-mono text-base sm:text-lg font-bold text-emerald-400 tabular-nums">
              {age.years} Years · {age.months} Months · {age.days} Days
            </p>
            <p className="font-mono text-xs text-slate-400 tabular-nums">
              Total: {age.totalDays.toLocaleString('en-IN')} Days
            </p>
          </div>
        ) : (
          <p className="text-xs text-amber-400">Select a cutoff date after Date of Birth.</p>
        )}
      </div>

      {/* Part B: Instant Bio-Data / CV PDF Maker */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-base font-semibold text-white">
            2. Instant Bio-Data / CV PDF Maker
          </h4>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-cyan-300 hover:border-cyan-400 cursor-pointer">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{photoFile ? photoFile.name : 'Optional Photo'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            placeholder="Father's / Guardian's Name"
            value={fatherName}
            onChange={(e) => setFatherName(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            aria-label="Gender"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Category"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            <option>General</option>
            <option>OBC-A</option>
            <option>OBC-B</option>
            <option>SC</option>
            <option>ST</option>
            <option>EWS</option>
          </select>
          <input
            type="tel"
            placeholder="Mobile Number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <input
          type="text"
          placeholder="Full Address (Village/Town, PO, PS, District, PIN)"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">Educational Qualifications</span>
            <button
              type="button"
              onClick={handleAddEdu}
              className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Row
            </button>
          </div>
          {eduRows.map((row, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <input
                type="text"
                placeholder="Exam"
                value={row.exam}
                onChange={(e) => handleUpdateEdu(idx, 'exam', e.target.value)}
                className="col-span-4 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Board / Univ"
                value={row.board}
                onChange={(e) => handleUpdateEdu(idx, 'board', e.target.value)}
                className="col-span-3 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Year"
                value={row.year}
                onChange={(e) => handleUpdateEdu(idx, 'year', e.target.value)}
                className="col-span-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                placeholder="%"
                value={row.percentage}
                onChange={(e) => handleUpdateEdu(idx, 'percentage', e.target.value)}
                className="col-span-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => setEduRows((prev) => prev.filter((_, i) => i !== idx))}
                aria-label="Remove education row"
                className="col-span-1 text-rose-400 hover:text-rose-300 flex justify-center cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Computer & Technical Skills"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            placeholder="Languages Known"
            value={languages}
            onChange={(e) => setLanguages(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <input
          type="text"
          placeholder="Experience (e.g., Fresher or 2 Years Office Assistant)"
          value={experience}
          onChange={(e) => setExperience(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={handleDownloadBioDataPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Generate &amp; Download Bio-Data PDF
          </button>
        </div>
      </div>
    </div>
  );
};
