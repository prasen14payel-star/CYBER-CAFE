import React from 'react';
import { CvData, calculateExactAge, getAccentTheme } from './cvTypes';

interface CvA4PreviewProps {
  data: CvData;
  cutoffDate: string;
}

export const CvA4Preview: React.FC<CvA4PreviewProps> = ({ data, cutoffDate }) => {
  const theme = getAccentTheme(data.accentTheme);
  const ageObj =
    data.autoIncludeAge && data.dob ? calculateExactAge(data.dob, cutoffDate) : null;

  const dobDisplay = data.dob
    ? ageObj
      ? `${data.dob} (Age: ${ageObj.years} Yrs, ${ageObj.months} Mos, ${ageObj.days} Days)`
      : data.dob
    : '';

  const personalRows = data.sections.personal
    ? [
        { label: 'Full Name', value: data.fullName.trim() },
        { label: "Father's Name", value: data.fatherName.trim() },
        { label: "Mother's Name", value: data.motherName.trim() },
        { label: 'Date of Birth', value: dobDisplay },
        { label: 'Gender', value: data.gender.trim() },
        { label: 'Marital Status', value: data.maritalStatus.trim() },
        { label: 'Nationality', value: data.nationality.trim() },
        { label: 'Religion', value: data.religion.trim() },
        { label: 'Mobile No.', value: data.mobile.trim() },
        { label: 'Email ID', value: data.email.trim() },
        { label: 'Address', value: data.address.trim() },
      ].filter((r) => Boolean(r.value))
    : [];

  const validEdu = data.sections.education
    ? data.education.filter(
        (row) =>
          row.exam.trim() || row.board.trim() || row.year.trim() || row.percentage.trim()
      )
    : [];

  const validExp =
    data.sections.experience && !data.isFresher
      ? data.experience.filter(
          (row) =>
            row.company.trim() ||
            row.position.trim() ||
            row.period.trim() ||
            row.responsibilities.trim()
        )
      : [];

  const showFresherLine = data.sections.experience && data.isFresher;

  const validSkills = data.sections.skills
    ? data.skills.map((s) => s.trim()).filter(Boolean)
    : [];

  const selectedLanguages = data.sections.languages
    ? data.languages
        .filter((l) => l.selected)
        .map((l) => {
          const capabilities = [
            l.read ? 'Read' : '',
            l.write ? 'Write' : '',
            l.speak ? 'Speak' : '',
          ].filter(Boolean);
          return capabilities.length > 0
            ? `${l.name} (${capabilities.join(', ')})`
            : l.name;
        })
    : [];

  if (data.sections.languages && data.otherLanguages.trim()) {
    selectedLanguages.push(data.otherLanguages.trim());
  }

  const additionalFields = data.sections.additional
    ? [
        { label: 'Career Objective', value: data.careerObjective.trim() },
        { label: 'Training / Certificates', value: data.trainingCertificates.trim() },
        { label: 'Achievements', value: data.achievements.trim() },
        { label: 'Strengths', value: data.strengths.trim() },
        { label: 'Hobbies', value: data.hobbies.trim() },
      ].filter((item) => Boolean(item.value))
    : [];

  const objectiveEntry = additionalFields.find((f) => f.label === 'Career Objective');
  const trainingEntry = additionalFields.find((f) => f.label === 'Training / Certificates');
  const otherAdditional = additionalFields.filter(
    (f) => f.label !== 'Career Objective' && f.label !== 'Training / Certificates'
  );

  const showDeclaration =
    data.sections.declaration &&
    Boolean(
      data.declarationText.trim() ||
        data.declarationDate.trim() ||
        data.declarationPlace.trim() ||
        data.signatureDataUrl ||
        data.typedSignature.trim() ||
        data.fullName.trim()
    );

  const contactLine = [data.mobile.trim(), data.email.trim(), data.address.trim()]
    .filter(Boolean)
    .join('  |  ');

  const photoNode =
    data.sections.personal && data.photoDataUrl ? (
      <img
        src={data.photoDataUrl}
        alt="Candidate Passport"
        style={{
          width: '96px',
          height: data.photoShape === 'circle' ? '96px' : '116px',
          objectFit: 'cover',
          borderRadius: data.photoShape === 'circle' ? '9999px' : '4px',
          border: `2px solid ${theme.softBorder}`,
          backgroundColor: '#ffffff',
          flexShrink: 0,
        }}
      />
    ) : null;

  const renderEducationTable = (headerBg: string, headerColor: string, borderColor: string) => {
    if (validEdu.length === 0) return null;
    return (
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '11.5px',
          marginTop: '6px',
        }}
      >
        <thead>
          <tr style={{ backgroundColor: headerBg, color: headerColor }}>
            <th style={{ border: `1px solid ${borderColor}`, padding: '6px 8px', textAlign: 'left' }}>
              Exam / Qualification
            </th>
            <th style={{ border: `1px solid ${borderColor}`, padding: '6px 8px', textAlign: 'left' }}>
              Board / University
            </th>
            <th style={{ border: `1px solid ${borderColor}`, padding: '6px 8px', textAlign: 'center', width: '68px' }}>
              Year
            </th>
            <th style={{ border: `1px solid ${borderColor}`, padding: '6px 8px', textAlign: 'center', width: '82px' }}>
              % / CGPA
            </th>
          </tr>
        </thead>
        <tbody>
          {validEdu.map((row) => (
            <tr key={row.id}>
              <td style={{ border: `1px solid ${borderColor}`, padding: '6px 8px', fontWeight: 600 }}>
                {row.exam || '-'}
              </td>
              <td style={{ border: `1px solid ${borderColor}`, padding: '6px 8px' }}>
                {row.board || '-'}
              </td>
              <td style={{ border: `1px solid ${borderColor}`, padding: '6px 8px', textAlign: 'center' }}>
                {row.year || '-'}
              </td>
              <td style={{ border: `1px solid ${borderColor}`, padding: '6px 8px', textAlign: 'center', fontWeight: 600 }}>
                {row.percentage || '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  const renderExperienceList = (accentColor: string) => {
    if (showFresherLine) {
      return (
        <p style={{ fontSize: '12px', color: '#334155', margin: '4px 0 0' }}>
          Fresher — Eager to learn and contribute effectively in a professional environment.
        </p>
      );
    }
    if (validExp.length === 0) return null;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
        {validExp.map((exp) => (
          <div key={exp.id} style={{ fontSize: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontWeight: 700, color: '#0f172a' }}>
                {[exp.position, exp.company].filter(Boolean).join(' — ')}
              </span>
              {exp.period && (
                <span style={{ fontSize: '11px', color: accentColor, fontWeight: 600 }}>
                  {exp.period}
                </span>
              )}
            </div>
            {exp.responsibilities && (
              <p style={{ margin: '3px 0 0', color: '#334155', lineHeight: 1.45 }}>
                {exp.responsibilities}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderDeclarationBlock = (borderColor = '#cbd5e1', boxed = false) => {
    if (!showDeclaration) return null;
    const sigText = data.typedSignature.trim() || data.fullName.trim();
    return (
      <div
        style={{
          marginTop: '16px',
          padding: boxed ? '12px 14px' : '12px 0 0',
          borderTop: boxed ? `1px solid ${borderColor}` : `1px solid ${borderColor}`,
          border: boxed ? `1px solid ${borderColor}` : undefined,
          backgroundColor: boxed ? '#faf8f5' : undefined,
          fontSize: '11.5px',
          color: '#334155',
        }}
      >
        <div
          style={{
            fontWeight: 700,
            color: '#0f172a',
            marginBottom: '4px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          Declaration
        </div>
        {data.declarationText.trim() && (
          <p style={{ margin: 0, lineHeight: 1.5 }}>{data.declarationText.trim()}</p>
        )}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginTop: '20px',
            gap: '16px',
          }}
        >
          <div style={{ fontSize: '11px', lineHeight: 1.6 }}>
            {data.declarationDate.trim() && (
              <div>
                <strong>Date:</strong> {data.declarationDate.trim()}
              </div>
            )}
            {data.declarationPlace.trim() && (
              <div>
                <strong>Place:</strong> {data.declarationPlace.trim()}
              </div>
            )}
          </div>
          <div style={{ textAlign: 'right' }}>
            {data.signatureDataUrl && (
              <img
                src={data.signatureDataUrl}
                alt="Signature"
                style={{
                  height: '38px',
                  width: 'auto',
                  objectFit: 'contain',
                  marginLeft: 'auto',
                  marginBottom: '4px',
                }}
              />
            )}
            <div
              style={{
                borderTop: '1px solid #64748b',
                paddingTop: '3px',
                minWidth: '140px',
                fontWeight: 600,
                color: '#0f172a',
              }}
            >
              {sigText ? `(${sigText})` : 'Signature'}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 1) CLASSIC INDIAN JOB BIO-DATA (Double-bordered frame, bold BIO-DATA banner, top-right photo table)
  if (data.templateId === 'classic-indian') {
    return (
      <div
        id="cv-a4-sheet"
        style={{
          width: '794px',
          minHeight: '1123px',
          backgroundColor: '#ffffff',
          color: '#0f172a',
          padding: '22px',
          fontFamily: '"DM Sans", Arial, sans-serif',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            minHeight: '1079px',
            border: `4px double ${theme.primaryHex}`,
            padding: '22px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Bold BIO-DATA Header Banner */}
            <div
              style={{
                backgroundColor: theme.primaryHex,
                color: '#ffffff',
                textAlign: 'center',
                padding: '9px 14px',
                fontFamily: '"Plus Jakarta Sans", Arial, sans-serif',
                fontSize: '19px',
                fontWeight: 800,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
              }}
            >
              BIO-DATA
            </div>

            {/* Personal Details Key-Value Table + Top-Right Passport Photo Box */}
            {data.sections.personal && (personalRows.length > 0 || photoNode) && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '18px' }}>
                <div style={{ flex: 1 }}>
                  {data.fullName.trim() && (
                    <h1 style={{ margin: '0 0 8px', fontSize: '21px', fontWeight: 800, color: theme.primaryHex }}>
                      {data.fullName.trim()}
                    </h1>
                  )}
                  <div
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: theme.accentHex,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      borderBottom: `1.5px solid ${theme.accentHex}`,
                      paddingBottom: '3px',
                      marginBottom: '6px',
                    }}
                  >
                    Personal Details
                  </div>
                  {personalRows.length > 0 && (
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
                      <tbody>
                        {personalRows
                          .filter((r) => r.label !== 'Full Name')
                          .map((row) => (
                            <tr key={row.label}>
                              <td style={{ padding: '3px 8px 3px 0', fontWeight: 700, color: '#1e293b', width: '132px', verticalAlign: 'top' }}>
                                {row.label}
                              </td>
                              <td style={{ padding: '3px 6px', width: '10px', verticalAlign: 'top' }}>:</td>
                              <td style={{ padding: '3px 0', color: '#334155', lineHeight: 1.4 }}>{row.value}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {data.photoDataUrl && (
                  <div style={{ border: `1.5px solid ${theme.primaryHex}`, padding: '3px', backgroundColor: '#ffffff', flexShrink: 0 }}>
                    <img
                      src={data.photoDataUrl}
                      alt="Passport"
                      style={{
                        width: '102px',
                        height: '124px',
                        objectFit: 'cover',
                        borderRadius: data.photoShape === 'circle' ? '9999px' : '2px',
                        display: 'block',
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            {objectiveEntry && (
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: 700, color: theme.accentHex, textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: `1.5px solid ${theme.softBorder}`, paddingBottom: '3px' }}>
                  Career Objective
                </h2>
                <p style={{ margin: 0, fontSize: '11.5px', color: '#334155', lineHeight: 1.5 }}>{objectiveEntry.value}</p>
              </div>
            )}

            {validEdu.length > 0 && (
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: 700, color: theme.accentHex, textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: `1.5px solid ${theme.softBorder}`, paddingBottom: '3px' }}>
                  Education Qualification
                </h2>
                {renderEducationTable(theme.softBg, theme.primaryHex, '#94a3b8')}
              </div>
            )}

            {(validExp.length > 0 || showFresherLine) && (
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: 700, color: theme.accentHex, textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: `1.5px solid ${theme.softBorder}`, paddingBottom: '3px' }}>
                  Work Experience
                </h2>
                {renderExperienceList(theme.accentHex)}
              </div>
            )}

            {validSkills.length > 0 && (
              <div>
                <h2 style={{ margin: '0 0 5px', fontSize: '12px', fontWeight: 700, color: theme.accentHex, textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: `1.5px solid ${theme.softBorder}`, paddingBottom: '3px' }}>
                  Skills &amp; Computer Knowledge
                </h2>
                <p style={{ margin: 0, fontSize: '11.5px', color: '#1e293b', lineHeight: 1.5 }}>{validSkills.join('  ·  ')}</p>
              </div>
            )}

            {selectedLanguages.length > 0 && (
              <div style={{ fontSize: '11.5px' }}>
                <strong style={{ color: theme.primaryHex }}>Languages Known: </strong>
                <span style={{ color: '#334155' }}>{selectedLanguages.join('  ·  ')}</span>
              </div>
            )}

            {[trainingEntry, ...otherAdditional]
              .filter((x): x is NonNullable<typeof x> => Boolean(x))
              .map((item) => (
                <div key={item.label} style={{ fontSize: '11.5px', color: '#334155', lineHeight: 1.45 }}>
                  <strong style={{ color: theme.primaryHex }}>{item.label}: </strong>
                  {item.value}
                </div>
              ))}
          </div>

          {renderDeclarationBlock(theme.primaryHex)}
        </div>
      </div>
    );
  }

  // 2) MODERN CORPORATE EXECUTIVE (35% Left Sidebar, Contact Icons, Skill Progress Bars)
  if (data.templateId === 'modern-executive') {
    const sidebarPersonal = personalRows.filter(
      (r) => !['Full Name', 'Mobile No.', 'Email ID', 'Address'].includes(r.label)
    );
    const barWidths = ['95%', '90%', '88%', '85%', '82%', '80%'];

    return (
      <div
        id="cv-a4-sheet"
        style={{
          width: '794px',
          minHeight: '1123px',
          backgroundColor: '#ffffff',
          color: '#0f172a',
          display: 'flex',
          fontFamily: '"DM Sans", Arial, sans-serif',
          boxSizing: 'border-box',
        }}
      >
        {/* Left Sidebar (35% width = 278px) */}
        <div
          style={{
            width: '278px',
            backgroundColor: theme.primaryHex,
            color: '#f1f5f9',
            padding: '28px 22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            flexShrink: 0,
            boxSizing: 'border-box',
          }}
        >
          {data.sections.personal && data.photoDataUrl && (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <img
                src={data.photoDataUrl}
                alt="Profile"
                style={{
                  width: '108px',
                  height: '108px',
                  borderRadius: '9999px',
                  objectFit: 'cover',
                  border: '3px solid rgba(255,255,255,0.85)',
                  backgroundColor: '#ffffff',
                }}
              />
            </div>
          )}

          {data.sections.personal && (data.mobile || data.email || data.address) && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.09em', color: '#93c5fd', textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '4px', marginBottom: '8px' }}>
                Contact
              </div>
              <div style={{ fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '7px', color: '#e2e8f0', wordBreak: 'break-word' }}>
                {data.mobile.trim() && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <span style={{ color: '#93c5fd', fontWeight: 700 }}>Tel:</span>
                    <span>{data.mobile.trim()}</span>
                  </div>
                )}
                {data.email.trim() && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <span style={{ color: '#93c5fd', fontWeight: 700 }}>Mail:</span>
                    <span>{data.email.trim()}</span>
                  </div>
                )}
                {data.address.trim() && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '7px', lineHeight: 1.4 }}>
                    <span style={{ color: '#93c5fd', fontWeight: 700 }}>Loc:</span>
                    <span>{data.address.trim()}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {sidebarPersonal.length > 0 && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.09em', color: '#93c5fd', textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '4px', marginBottom: '8px' }}>
                Personal Details
              </div>
              <div style={{ fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '5px', color: '#cbd5e1' }}>
                {sidebarPersonal.map((r) => (
                  <div key={r.label}>
                    <span style={{ color: '#94a3b8' }}>{r.label}: </span>
                    <span style={{ color: '#ffffff' }}>{r.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {validSkills.length > 0 && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.09em', color: '#93c5fd', textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '4px', marginBottom: '8px' }}>
                Skills
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                {validSkills.map((sk, idx) => (
                  <div key={idx}>
                    <div style={{ fontSize: '11px', color: '#f8fafc', marginBottom: '3px', fontWeight: 500 }}>
                      {sk}
                    </div>
                    <div style={{ width: '100%', height: '5px', backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: barWidths[idx % barWidths.length],
                          height: '100%',
                          backgroundColor: '#38bdf8',
                          borderRadius: '9999px',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedLanguages.length > 0 && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.09em', color: '#93c5fd', textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '4px', marginBottom: '8px' }}>
                Languages
              </div>
              <ul style={{ margin: 0, paddingLeft: '14px', fontSize: '11px', color: '#e2e8f0', lineHeight: 1.65 }}>
                {selectedLanguages.map((lang, i) => (
                  <li key={i}>{lang}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Main Column */}
        <div style={{ flex: 1, padding: '32px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {data.sections.personal && data.fullName.trim() && (
              <div style={{ borderBottom: `2.5px solid ${theme.accentHex}`, paddingBottom: '10px' }}>
                <h1 style={{ margin: 0, fontFamily: '"Plus Jakarta Sans", Arial, sans-serif', fontSize: '26px', fontWeight: 800, color: theme.primaryHex, letterSpacing: '-0.02em' }}>
                  {data.fullName.trim()}
                </h1>
              </div>
            )}

            {objectiveEntry && (
              <div>
                <h2 style={{ margin: '0 0 5px', fontSize: '12px', fontWeight: 800, color: theme.accentHex, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  Career Objective
                </h2>
                <p style={{ margin: 0, fontSize: '12px', color: '#334155', lineHeight: 1.55 }}>{objectiveEntry.value}</p>
              </div>
            )}

            {(validExp.length > 0 || showFresherLine) && (
              <div>
                <h2 style={{ margin: '0 0 5px', fontSize: '12px', fontWeight: 800, color: theme.accentHex, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  Experience
                </h2>
                {renderExperienceList(theme.accentHex)}
              </div>
            )}

            {validEdu.length > 0 && (
              <div>
                <h2 style={{ margin: '0 0 5px', fontSize: '12px', fontWeight: 800, color: theme.accentHex, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  Education
                </h2>
                {renderEducationTable(theme.primaryHex, '#ffffff', '#cbd5e1')}
              </div>
            )}

            {[trainingEntry, ...otherAdditional].filter((x): x is NonNullable<typeof x> => Boolean(x)).length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <h2 style={{ margin: 0, fontSize: '12px', fontWeight: 800, color: theme.accentHex, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  Certificates &amp; Highlights
                </h2>
                {[trainingEntry, ...otherAdditional]
                  .filter((x): x is NonNullable<typeof x> => Boolean(x))
                  .map((item) => (
                    <div key={item.label} style={{ fontSize: '11.5px', color: '#334155', lineHeight: 1.45 }}>
                      <strong style={{ color: '#0f172a' }}>{item.label}: </strong>
                      {item.value}
                    </div>
                  ))}
              </div>
            )}
          </div>

          {renderDeclarationBlock('#cbd5e1')}
        </div>
      </div>
    );
  }

  // 4) CREATIVE ACCENT PRO (Gradient Header Banner, Overlapping Circular Photo, Pill Skill Badges)
  if (data.templateId === 'creative-accent') {
    return (
      <div
        id="cv-a4-sheet"
        style={{
          width: '794px',
          minHeight: '1123px',
          backgroundColor: '#ffffff',
          color: '#0f172a',
          fontFamily: '"DM Sans", Arial, sans-serif',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          {/* Gradient Header Banner */}
          <div
            style={{
              background: theme.gradientCss,
              color: '#ffffff',
              padding: '28px 34px 36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '20px',
            }}
          >
            <div style={{ flex: 1 }}>
              {data.sections.personal && data.fullName.trim() && (
                <h1 style={{ margin: 0, fontFamily: '"Plus Jakarta Sans", Arial, sans-serif', fontSize: '27px', fontWeight: 800, letterSpacing: '-0.01em' }}>
                  {data.fullName.trim()}
                </h1>
              )}
              {contactLine && (
                <p style={{ margin: '7px 0 0', fontSize: '11.5px', color: 'rgba(255,255,255,0.88)', lineHeight: 1.5 }}>
                  {contactLine}
                </p>
              )}
            </div>
          </div>

          {/* Overlapping Circular Photo + Quick Top Grid */}
          <div style={{ padding: '0 34px' }}>
            {data.sections.personal && data.photoDataUrl && (
              <div style={{ marginTop: '-46px', marginBottom: '12px', display: 'flex', alignItems: 'flex-end', gap: '16px' }}>
                <img
                  src={data.photoDataUrl}
                  alt="Candidate"
                  style={{
                    width: '96px',
                    height: '96px',
                    borderRadius: '9999px',
                    objectFit: 'cover',
                    border: '4px solid #ffffff',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                    backgroundColor: '#ffffff',
                    flexShrink: 0,
                  }}
                />
              </div>
            )}

            <div style={{ paddingTop: data.photoDataUrl ? '4px' : '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {objectiveEntry && (
                <div style={{ backgroundColor: theme.softBg, border: `1px solid ${theme.softBorder}`, borderRadius: '8px', padding: '10px 14px' }}>
                  <h2 style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: 800, color: theme.pillText, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Career Objective
                  </h2>
                  <p style={{ margin: 0, fontSize: '11.5px', color: '#334155', lineHeight: 1.5 }}>
                    {objectiveEntry.value}
                  </p>
                </div>
              )}

              {validSkills.length > 0 && (
                <div>
                  <h2 style={{ margin: '0 0 6px', fontSize: '12px', fontWeight: 800, color: theme.accentHex, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Skills
                  </h2>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {validSkills.map((s, i) => (
                      <span
                        key={i}
                        style={{
                          backgroundColor: theme.softBg,
                          border: `1px solid ${theme.softBorder}`,
                          color: theme.pillText,
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '3px 10px',
                          borderRadius: '9999px',
                        }}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(validExp.length > 0 || showFresherLine) && (
                <div>
                  <h2 style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: 800, color: theme.accentHex, textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: `1px solid ${theme.softBorder}`, paddingBottom: '3px' }}>
                    Experience
                  </h2>
                  {renderExperienceList(theme.accentHex)}
                </div>
              )}

              {validEdu.length > 0 && (
                <div>
                  <h2 style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: 800, color: theme.accentHex, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Education
                  </h2>
                  {renderEducationTable(theme.accentHex, '#ffffff', '#cbd5e1')}
                </div>
              )}

              {personalRows.filter((r) => !['Full Name', 'Mobile No.', 'Email ID', 'Address'].includes(r.label)).length > 0 && (
                <div>
                  <h2 style={{ margin: '0 0 6px', fontSize: '12px', fontWeight: 800, color: theme.accentHex, textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: `1px solid ${theme.softBorder}`, paddingBottom: '3px' }}>
                    Personal Details
                  </h2>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px 16px', fontSize: '11.5px' }}>
                    {personalRows
                      .filter((r) => !['Full Name', 'Mobile No.', 'Email ID', 'Address'].includes(r.label))
                      .map((r) => (
                        <div key={r.label}>
                          <strong style={{ color: '#0f172a' }}>{r.label}: </strong>
                          <span style={{ color: '#334155' }}>{r.value}</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {selectedLanguages.length > 0 && (
                <div style={{ fontSize: '11.5px' }}>
                  <strong style={{ color: theme.accentHex }}>Languages Known: </strong>
                  <span style={{ color: '#334155' }}>{selectedLanguages.join('  ·  ')}</span>
                </div>
              )}

              {[trainingEntry, ...otherAdditional]
                .filter((x): x is NonNullable<typeof x> => Boolean(x))
                .map((item) => (
                  <div key={item.label} style={{ fontSize: '11.5px' }}>
                    <strong style={{ color: theme.accentHex }}>{item.label}: </strong>
                    <span style={{ color: '#334155' }}>{item.value}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        <div style={{ padding: '0 34px 26px' }}>{renderDeclarationBlock(theme.softBorder)}</div>
      </div>
    );
  }

  // 3) MINIMALIST ATS-FRIENDLY, 5) FRESHER SMART CV, 6) ELEGANT MONOCHROME FORMAL
  const isAts = data.templateId === 'minimalist-ats';
  const isFresher = data.templateId === 'fresher-smart';
  const isMonochrome = data.templateId === 'elegant-monochrome';

  const headingFont = isMonochrome
    ? 'Georgia, "Times New Roman", serif'
    : '"Plus Jakarta Sans", Arial, sans-serif';

  return (
    <div
      id="cv-a4-sheet"
      style={{
        width: '794px',
        minHeight: '1123px',
        backgroundColor: '#ffffff',
        color: '#0f172a',
        padding: isFresher ? '0' : '32px 38px',
        fontFamily: isMonochrome ? 'Georgia, serif' : '"DM Sans", Arial, sans-serif',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        {/* Template 5: Royal Accent Header Strip */}
        {isFresher && (
          <div
            style={{
              backgroundColor: theme.accentHex,
              color: '#ffffff',
              padding: '22px 34px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '18px',
            }}
          >
            <div style={{ flex: 1 }}>
              {data.sections.personal && data.fullName.trim() && (
                <h1 style={{ margin: 0, fontFamily: headingFont, fontSize: '26px', fontWeight: 800 }}>
                  {data.fullName.trim()}
                </h1>
              )}
              {contactLine && (
                <p style={{ margin: '6px 0 0', fontSize: '11.5px', color: 'rgba(255,255,255,0.9)', lineHeight: 1.45 }}>
                  {contactLine}
                </p>
              )}
            </div>
            {photoNode}
          </div>
        )}

        <div
          style={{
            padding: isFresher ? '22px 34px 0' : '0',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* Header for Template 3 (ATS) & Template 6 (Monochrome) */}
          {!isFresher && (
            <div
              style={{
                display: 'flex',
                justifyContent: isMonochrome ? 'center' : 'space-between',
                alignItems: 'center',
                gap: '20px',
                backgroundColor: isMonochrome ? '#faf8f5' : undefined,
                padding: isMonochrome ? '16px 20px' : '0 0 12px',
                borderBottom: isMonochrome
                  ? `3px double ${theme.primaryHex}`
                  : `2.5px solid ${theme.accentHex}`,
                textAlign: isMonochrome ? 'center' : 'left',
              }}
            >
              <div style={{ flex: 1 }}>
                {data.sections.personal && data.fullName.trim() && (
                  <h1
                    style={{
                      margin: 0,
                      fontFamily: headingFont,
                      fontSize: '26px',
                      fontWeight: 800,
                      color: isMonochrome ? theme.primaryHex : '#0f172a',
                      letterSpacing: isMonochrome ? '0.03em' : '-0.01em',
                    }}
                  >
                    {data.fullName.trim()}
                  </h1>
                )}
                {contactLine && (
                  <p style={{ margin: '6px 0 0', fontSize: '11.5px', color: '#475569', lineHeight: 1.45 }}>
                    {contactLine}
                  </p>
                )}
              </div>
              {!isAts && photoNode}
            </div>
          )}

          {/* Career Objective */}
          {objectiveEntry && (
            <div
              style={
                isFresher
                  ? {
                      backgroundColor: theme.softBg,
                      border: `1px solid ${theme.softBorder}`,
                      padding: '10px 14px',
                      borderRadius: '6px',
                    }
                  : undefined
              }
            >
              <h2
                style={{
                  margin: '0 0 5px',
                  fontFamily: headingFont,
                  fontSize: '12px',
                  fontWeight: 800,
                  color: theme.accentHex,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  borderBottom: isFresher
                    ? 'none'
                    : isMonochrome
                    ? `2px double ${theme.softBorder}`
                    : `2px solid ${theme.accentHex}`,
                  paddingBottom: isFresher ? 0 : '3px',
                }}
              >
                Career Objective
              </h2>
              <p style={{ margin: 0, fontSize: '11.5px', color: '#334155', lineHeight: 1.55 }}>
                {objectiveEntry.value}
              </p>
            </div>
          )}

          {/* Education */}
          {validEdu.length > 0 && (
            <div>
              <h2
                style={{
                  margin: '0 0 4px',
                  fontFamily: headingFont,
                  fontSize: '12px',
                  fontWeight: 800,
                  color: theme.accentHex,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  borderBottom: isMonochrome
                    ? `2px double ${theme.softBorder}`
                    : `2px solid ${theme.accentHex}`,
                  paddingBottom: '3px',
                }}
              >
                Education
              </h2>
              {renderEducationTable(
                isFresher ? theme.accentHex : isMonochrome ? '#f5f5f4' : theme.softBg,
                isFresher ? '#ffffff' : theme.primaryHex,
                '#cbd5e1'
              )}
            </div>
          )}

          {/* Experience */}
          {(validExp.length > 0 || showFresherLine) && (
            <div>
              <h2
                style={{
                  margin: '0 0 4px',
                  fontFamily: headingFont,
                  fontSize: '12px',
                  fontWeight: 800,
                  color: theme.accentHex,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  borderBottom: isMonochrome
                    ? `2px double ${theme.softBorder}`
                    : `2px solid ${theme.accentHex}`,
                  paddingBottom: '3px',
                }}
              >
                Experience
              </h2>
              {renderExperienceList(theme.accentHex)}
            </div>
          )}

          {/* Skills & Certificates Grid (Fresher highlights 2-col grid) */}
          {(validSkills.length > 0 || (isFresher && trainingEntry)) && (
            <div
              style={
                isFresher && trainingEntry
                  ? { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }
                  : undefined
              }
            >
              {validSkills.length > 0 && (
                <div>
                  <h2
                    style={{
                      margin: '0 0 6px',
                      fontFamily: headingFont,
                      fontSize: '12px',
                      fontWeight: 800,
                      color: theme.accentHex,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      borderBottom: isMonochrome
                        ? `2px double ${theme.softBorder}`
                        : `2px solid ${theme.accentHex}`,
                      paddingBottom: '3px',
                    }}
                  >
                    Skills
                  </h2>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {validSkills.map((sk, idx) => (
                      <span
                        key={idx}
                        style={{
                          backgroundColor: isAts ? '#f8fafc' : theme.softBg,
                          border: `1px solid ${isAts ? '#cbd5e1' : theme.softBorder}`,
                          color: theme.pillText,
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: '4px',
                        }}
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {isFresher && trainingEntry && (
                <div>
                  <h2
                    style={{
                      margin: '0 0 6px',
                      fontFamily: headingFont,
                      fontSize: '12px',
                      fontWeight: 800,
                      color: theme.accentHex,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      borderBottom: `2px solid ${theme.accentHex}`,
                      paddingBottom: '3px',
                    }}
                  >
                    Training &amp; Certificates
                  </h2>
                  <p style={{ margin: 0, fontSize: '11.5px', color: '#334155', lineHeight: 1.5 }}>
                    {trainingEntry.value}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Personal Details */}
          {personalRows.filter((r) => !['Full Name', 'Mobile No.', 'Email ID', 'Address'].includes(r.label)).length > 0 && (
            <div>
              <h2
                style={{
                  margin: '0 0 6px',
                  fontFamily: headingFont,
                  fontSize: '12px',
                  fontWeight: 800,
                  color: theme.accentHex,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  borderBottom: isMonochrome
                    ? `2px double ${theme.softBorder}`
                    : `2px solid ${theme.accentHex}`,
                  paddingBottom: '3px',
                }}
              >
                Personal Details
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 16px', fontSize: '11.5px' }}>
                {personalRows
                  .filter((r) => !['Full Name', 'Mobile No.', 'Email ID', 'Address'].includes(r.label))
                  .map((r) => (
                    <div key={r.label}>
                      <strong style={{ color: '#0f172a' }}>{r.label}: </strong>
                      <span style={{ color: '#334155' }}>{r.value}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Languages Known */}
          {selectedLanguages.length > 0 && (
            <div>
              <h2
                style={{
                  margin: '0 0 4px',
                  fontFamily: headingFont,
                  fontSize: '12px',
                  fontWeight: 800,
                  color: theme.accentHex,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  borderBottom: isMonochrome
                    ? `2px double ${theme.softBorder}`
                    : `2px solid ${theme.accentHex}`,
                  paddingBottom: '3px',
                }}
              >
                Languages Known
              </h2>
              <p style={{ margin: 0, fontSize: '11.5px', color: '#334155' }}>
                {selectedLanguages.join('  ·  ')}
              </p>
            </div>
          )}

          {/* Remaining Additional Info */}
          {(isFresher ? otherAdditional : [trainingEntry, ...otherAdditional].filter((x): x is NonNullable<typeof x> => Boolean(x))).length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11.5px', color: '#334155' }}>
              {(isFresher
                ? otherAdditional
                : [trainingEntry, ...otherAdditional].filter((x): x is NonNullable<typeof x> => Boolean(x))
              ).map((item) => (
                <div key={item.label} style={{ lineHeight: 1.45 }}>
                  <strong style={{ color: '#0f172a' }}>{item.label}: </strong>
                  {item.value}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ padding: isFresher ? '0 34px 28px' : '0' }}>
        {renderDeclarationBlock(theme.primaryHex, isMonochrome)}
      </div>
    </div>
  );
};
