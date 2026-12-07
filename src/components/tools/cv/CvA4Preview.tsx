import React from 'react';
import { CvData, calculateExactAge } from './cvTypes';

interface CvA4PreviewProps {
  data: CvData;
  cutoffDate: string;
}

export const CvA4Preview: React.FC<CvA4PreviewProps> = ({ data, cutoffDate }) => {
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
  const otherAdditional = additionalFields.filter((f) => f.label !== 'Career Objective');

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
          border: '1.5px solid #cbd5e1',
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
            <th style={{ border: `1px solid ${borderColor}`, padding: '6px 8px', textAlign: 'center', width: '70px' }}>
              Year
            </th>
            <th style={{ border: `1px solid ${borderColor}`, padding: '6px 8px', textAlign: 'center', width: '85px' }}>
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
              <td style={{ border: `1px solid ${borderColor}`, padding: '6px 8px', textAlign: 'center' }}>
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

  const renderDeclarationBlock = (borderColor = '#cbd5e1') => {
    if (!showDeclaration) return null;
    const sigText = data.typedSignature.trim() || data.fullName.trim();
    return (
      <div
        style={{
          marginTop: '18px',
          paddingTop: '12px',
          borderTop: `1px solid ${borderColor}`,
          fontSize: '11.5px',
          color: '#334155',
        }}
      >
        <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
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
            <div style={{ borderTop: '1px solid #64748b', paddingTop: '3px', minWidth: '140px', fontWeight: 600, color: '#0f172a' }}>
              {sigText ? `(${sigText})` : 'Signature'}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // TEMPLATE 2: MODERN CORPORATE EXECUTIVE (2-Column Sidebar)
  if (data.templateId === 'modern-executive') {
    const sidebarPersonal = personalRows.filter(
      (r) => !['Full Name', 'Address'].includes(r.label)
    );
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
        {/* Left Navy Sidebar */}
        <div
          style={{
            width: '258px',
            backgroundColor: '#0f172a',
            color: '#f1f5f9',
            padding: '28px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            flexShrink: 0,
          }}
        >
          {photoNode && (
            <div style={{ display: 'flex', justifyContent: 'center' }}>{photoNode}</div>
          )}

          {data.sections.personal && (data.mobile || data.email || data.address) && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', color: '#38bdf8', textTransform: 'uppercase', borderBottom: '1px solid #334155', paddingBottom: '4px', marginBottom: '8px' }}>
                Contact
              </div>
              <div style={{ fontSize: '11.5px', display: 'flex', flexDirection: 'column', gap: '6px', color: '#e2e8f0', wordBreak: 'break-word' }}>
                {data.mobile.trim() && <div>{data.mobile.trim()}</div>}
                {data.email.trim() && <div>{data.email.trim()}</div>}
                {data.address.trim() && <div style={{ lineHeight: 1.45 }}>{data.address.trim()}</div>}
              </div>
            </div>
          )}

          {sidebarPersonal.length > 0 && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', color: '#38bdf8', textTransform: 'uppercase', borderBottom: '1px solid #334155', paddingBottom: '4px', marginBottom: '8px' }}>
                Personal Info
              </div>
              <div style={{ fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '5px', color: '#cbd5e1' }}>
                {sidebarPersonal
                  .filter((r) => r.label !== 'Mobile No.' && r.label !== 'Email ID')
                  .map((r) => (
                    <div key={r.label}>
                      <span style={{ color: '#94a3b8' }}>{r.label}: </span>
                      <span style={{ color: '#f8fafc' }}>{r.value}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {validSkills.length > 0 && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', color: '#38bdf8', textTransform: 'uppercase', borderBottom: '1px solid #334155', paddingBottom: '4px', marginBottom: '8px' }}>
                Skills
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                {validSkills.map((sk, idx) => (
                  <span
                    key={idx}
                    style={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      color: '#e2e8f0',
                      fontSize: '10.5px',
                      padding: '3px 7px',
                      borderRadius: '4px',
                    }}
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          )}

          {selectedLanguages.length > 0 && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', color: '#38bdf8', textTransform: 'uppercase', borderBottom: '1px solid #334155', paddingBottom: '4px', marginBottom: '8px' }}>
                Languages
              </div>
              <ul style={{ margin: 0, paddingLeft: '14px', fontSize: '11px', color: '#cbd5e1', lineHeight: 1.6 }}>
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
              <div style={{ borderBottom: '2px solid #0f172a', paddingBottom: '10px' }}>
                <h1 style={{ margin: 0, fontSize: '26px', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                  {data.fullName.trim()}
                </h1>
              </div>
            )}

            {objectiveEntry && (
              <div>
                <h2 style={{ margin: '0 0 5px', fontSize: '12.5px', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Career Objective
                </h2>
                <p style={{ margin: 0, fontSize: '12px', color: '#334155', lineHeight: 1.55 }}>
                  {objectiveEntry.value}
                </p>
              </div>
            )}

            {(validExp.length > 0 || showFresherLine) && (
              <div>
                <h2 style={{ margin: '0 0 5px', fontSize: '12.5px', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Work Experience
                </h2>
                {renderExperienceList('#0284c7')}
              </div>
            )}

            {validEdu.length > 0 && (
              <div>
                <h2 style={{ margin: '0 0 5px', fontSize: '12.5px', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Educational Qualification
                </h2>
                {renderEducationTable('#0f172a', '#ffffff', '#cbd5e1')}
              </div>
            )}

            {otherAdditional.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h2 style={{ margin: 0, fontSize: '12.5px', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Additional Highlights
                </h2>
                {otherAdditional.map((item) => (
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

  // TEMPLATE 4: CREATIVE ACCENT PRO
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
              background: 'linear-gradient(135deg, #065f46 0%, #0e7490 100%)',
              color: '#ffffff',
              padding: '26px 32px',
              display: 'flex',
              alignItems: 'center',
              gap: '22px',
            }}
          >
            {data.sections.personal && data.photoDataUrl && (
              <img
                src={data.photoDataUrl}
                alt="Candidate"
                style={{
                  width: '92px',
                  height: '92px',
                  borderRadius: '9999px',
                  objectFit: 'cover',
                  border: '3px solid #ffffff',
                  flexShrink: 0,
                }}
              />
            )}
            <div style={{ flex: 1 }}>
              {data.sections.personal && data.fullName.trim() && (
                <h1 style={{ margin: 0, fontSize: '26px', fontWeight: 800 }}>
                  {data.fullName.trim()}
                </h1>
              )}
              {contactLine && (
                <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#d1fae5', lineHeight: 1.5 }}>
                  {contactLine}
                </p>
              )}
            </div>
          </div>

          <div style={{ padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {objectiveEntry && (
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: '13px', fontWeight: 700, color: '#0e7490', textTransform: 'uppercase' }}>
                  Career Objective
                </h2>
                <p style={{ margin: 0, fontSize: '12px', color: '#334155', lineHeight: 1.55 }}>
                  {objectiveEntry.value}
                </p>
              </div>
            )}

            {validSkills.length > 0 && (
              <div>
                <h2 style={{ margin: '0 0 6px', fontSize: '13px', fontWeight: 700, color: '#0e7490', textTransform: 'uppercase' }}>
                  Key Skills
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {validSkills.map((s, i) => (
                    <span
                      key={i}
                      style={{
                        backgroundColor: '#ecfdf5',
                        border: '1px solid #6ee7b7',
                        color: '#065f46',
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

            {validEdu.length > 0 && (
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: '13px', fontWeight: 700, color: '#0e7490', textTransform: 'uppercase' }}>
                  Educational Qualification
                </h2>
                {renderEducationTable('#0e7490', '#ffffff', '#cbd5e1')}
              </div>
            )}

            {(validExp.length > 0 || showFresherLine) && (
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: '13px', fontWeight: 700, color: '#0e7490', textTransform: 'uppercase' }}>
                  Work Experience
                </h2>
                {renderExperienceList('#059669')}
              </div>
            )}

            {personalRows.filter((r) => !['Full Name', 'Mobile No.', 'Email ID', 'Address'].includes(r.label)).length > 0 && (
              <div>
                <h2 style={{ margin: '0 0 6px', fontSize: '13px', fontWeight: 700, color: '#0e7490', textTransform: 'uppercase' }}>
                  Personal Profile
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
              <div style={{ fontSize: '12px' }}>
                <strong style={{ color: '#0e7490' }}>Languages Known: </strong>
                <span style={{ color: '#334155' }}>{selectedLanguages.join(' · ')}</span>
              </div>
            )}

            {otherAdditional.map((item) => (
              <div key={item.label} style={{ fontSize: '12px' }}>
                <strong style={{ color: '#0e7490' }}>{item.label}: </strong>
                <span style={{ color: '#334155' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '0 32px 26px' }}>{renderDeclarationBlock('#a7f3d0')}</div>
      </div>
    );
  }

  // TEMPLATES 1, 3, 5, 6 (Single-column Structured Layouts with Distinct Visual Hierarchy)
  const isClassic = data.templateId === 'classic-indian';
  const isAts = data.templateId === 'minimalist-ats';
  const isFresher = data.templateId === 'fresher-smart';
  const isMonochrome = data.templateId === 'elegant-monochrome';

  const headingFont = isMonochrome
    ? 'Georgia, "Times New Roman", serif'
    : '"Plus Jakarta Sans", Arial, sans-serif';
  const accentHex = isFresher ? '#0284c7' : isClassic ? '#0f172a' : '#1e293b';

  return (
    <div
      id="cv-a4-sheet"
      style={{
        width: '794px',
        minHeight: '1123px',
        backgroundColor: '#ffffff',
        color: '#0f172a',
        padding: '32px 36px',
        fontFamily: isMonochrome ? 'Georgia, serif' : '"DM Sans", Arial, sans-serif',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        border: isClassic ? '1px solid #cbd5e1' : 'none',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {/* Header Area */}
        {isClassic ? (
          <div>
            <div
              style={{
                textAlign: 'center',
                fontFamily: headingFont,
                fontSize: '20px',
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                borderBottom: '2px solid #0f172a',
                paddingBottom: '6px',
                marginBottom: '14px',
              }}
            >
              BIO-DATA / CURRICULUM VITAE
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px' }}>
              <div style={{ flex: 1 }}>
                {data.sections.personal && data.fullName.trim() && (
                  <h1 style={{ margin: '0 0 8px', fontSize: '22px', fontWeight: 800, color: '#0f172a' }}>
                    {data.fullName.trim()}
                  </h1>
                )}
                {personalRows.length > 0 && (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
                    <tbody>
                      {personalRows
                        .filter((r) => r.label !== 'Full Name')
                        .map((row) => (
                          <tr key={row.label}>
                            <td style={{ padding: '3px 8px 3px 0', fontWeight: 700, color: '#1e293b', width: '135px', verticalAlign: 'top' }}>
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
              {photoNode}
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              justifyContent: isMonochrome ? 'center' : 'space-between',
              alignItems: 'center',
              gap: '20px',
              borderBottom: isMonochrome
                ? '3px double #0f172a'
                : isFresher
                ? '2.5px solid #0284c7'
                : '2px solid #0f172a',
              paddingBottom: '12px',
              textAlign: isMonochrome ? 'center' : 'left',
            }}
          >
            <div style={{ flex: 1 }}>
              {data.sections.personal && data.fullName.trim() && (
                <h1 style={{ margin: 0, fontFamily: headingFont, fontSize: '26px', fontWeight: 800, color: '#0f172a' }}>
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

        {/* Career Objective (Fresher/Smart highlights this first) */}
        {objectiveEntry && (
          <div
            style={
              isFresher
                ? {
                    backgroundColor: '#f0f9ff',
                    border: '1px solid #bae6fd',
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
                fontSize: '12.5px',
                fontWeight: 700,
                color: accentHex,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                borderBottom: isFresher ? 'none' : '1px solid #cbd5e1',
                paddingBottom: isFresher ? 0 : '3px',
              }}
            >
              Career Objective
            </h2>
            <p style={{ margin: 0, fontSize: '12px', color: '#334155', lineHeight: 1.55 }}>
              {objectiveEntry.value}
            </p>
          </div>
        )}

        {/* Education Section */}
        {validEdu.length > 0 && (
          <div>
            <h2
              style={{
                margin: '0 0 4px',
                fontFamily: headingFont,
                fontSize: '12.5px',
                fontWeight: 700,
                color: accentHex,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                borderBottom: '1px solid #cbd5e1',
                paddingBottom: '3px',
              }}
            >
              Educational Qualification
            </h2>
            {renderEducationTable(
              isFresher ? '#0284c7' : isMonochrome ? '#1e293b' : '#f1f5f9',
              isFresher || isMonochrome ? '#ffffff' : '#0f172a',
              '#cbd5e1'
            )}
          </div>
        )}

        {/* Experience Section */}
        {(validExp.length > 0 || showFresherLine) && (
          <div>
            <h2
              style={{
                margin: '0 0 4px',
                fontFamily: headingFont,
                fontSize: '12.5px',
                fontWeight: 700,
                color: accentHex,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                borderBottom: '1px solid #cbd5e1',
                paddingBottom: '3px',
              }}
            >
              Work Experience
            </h2>
            {renderExperienceList(accentHex)}
          </div>
        )}

        {/* Skills Section */}
        {validSkills.length > 0 && (
          <div>
            <h2
              style={{
                margin: '0 0 6px',
                fontFamily: headingFont,
                fontSize: '12.5px',
                fontWeight: 700,
                color: accentHex,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                borderBottom: '1px solid #cbd5e1',
                paddingBottom: '3px',
              }}
            >
              Computer &amp; Key Skills
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {validSkills.map((sk, idx) => (
                <span
                  key={idx}
                  style={{
                    backgroundColor: isFresher ? '#e0f2fe' : '#f1f5f9',
                    border: `1px solid ${isFresher ? '#7dd3fc' : '#cbd5e1'}`,
                    color: '#0f172a',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '3px 9px',
                    borderRadius: '4px',
                  }}
                >
                  {sk}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Non-Classic Personal Details */}
        {!isClassic &&
          personalRows.filter((r) => !['Full Name', 'Mobile No.', 'Email ID', 'Address'].includes(r.label)).length > 0 && (
            <div>
              <h2
                style={{
                  margin: '0 0 6px',
                  fontFamily: headingFont,
                  fontSize: '12.5px',
                  fontWeight: 700,
                  color: accentHex,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  borderBottom: '1px solid #cbd5e1',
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
                margin: '0 0 5px',
                fontFamily: headingFont,
                fontSize: '12.5px',
                fontWeight: 700,
                color: accentHex,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                borderBottom: '1px solid #cbd5e1',
                paddingBottom: '3px',
              }}
            >
              Languages Known
            </h2>
            <p style={{ margin: 0, fontSize: '12px', color: '#334155' }}>
              {selectedLanguages.join('  ·  ')}
            </p>
          </div>
        )}

        {/* Additional Details */}
        {otherAdditional.length > 0 && (
          <div>
            <h2
              style={{
                margin: '0 0 6px',
                fontFamily: headingFont,
                fontSize: '12.5px',
                fontWeight: 700,
                color: accentHex,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                borderBottom: '1px solid #cbd5e1',
                paddingBottom: '3px',
              }}
            >
              Additional Information
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '11.5px', color: '#334155' }}>
              {otherAdditional.map((item) => (
                <div key={item.label} style={{ lineHeight: 1.45 }}>
                  <strong style={{ color: '#0f172a' }}>{item.label}: </strong>
                  {item.value}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {renderDeclarationBlock(isMonochrome ? '#0f172a' : '#cbd5e1')}
    </div>
  );
};
