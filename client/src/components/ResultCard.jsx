import React from 'react';
import { Building2, Stethoscope, ArrowRight, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';

const ResultCard = ({ data, onNavigate }) => {
  // Extract unique departments/specialties from doctor list or department property
  const departments = data.departments || (data.doctors ? Array.from(new Set(data.doctors.map(d => d.specialty || d.department || 'General Medicine'))) : ['General Medicine']);

  return (
    <div className="result-card glass-card">
      <div className="card-header">
        <div className="icon-wrapper">
          <Stethoscope size={22} color="#06b6d4" />
        </div>
        <div>
          <h3>AI Clinical Evaluation</h3>
          <span className="confidence">Confidence Score: {data.confidence}%</span>
        </div>
      </div>

      <div className="card-body">
        <div className="condition">
          <label>Evaluated Condition</label>
          <h4>{data.condition}</h4>
        </div>

        <div className="risk-badge" data-level={data.risk}>
          Risk Assessment: {data.risk}
        </div>

        {data.medicine && (
          <div className="prescription">
            <div className="rx-header">
              <Sparkles size={14} color="#06b6d4" />
              <span>Suggested Clinical Guidance / Remedy</span>
            </div>
            <div className="rx-details">
              <p className="med-name"><strong>{data.medicine}</strong></p>
              <p className="med-dosage">{data.dosage} • {data.duration}</p>
            </div>
          </div>
        )}

        {/* Recommended Department to Visit (NO DOCTOR NAMES) */}
        <div className="department-section">
          <div className="section-title">
            <Building2 size={16} color="#06b6d4" />
            <span>Recommended Department to Visit</span>
          </div>

          <div className="department-list">
            {departments.map((dept, idx) => {
              const deptName = dept.toLowerCase().includes('department') ? dept : `${dept} Department`;
              return (
                <div 
                  key={idx} 
                  className="dept-card"
                  onClick={() => onNavigate && onNavigate('/appointments', { specialty: dept, condition: data.condition })}
                >
                  <div className="dept-icon-box">
                    <Building2 size={20} color="#38bdf8" />
                  </div>
                  <div className="dept-info">
                    <strong>{deptName}</strong>
                    <span>Consult a specialist in this hospital department</span>
                  </div>
                  <button className="visit-dept-btn">
                    <span>Visit</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <p className="disclaimer">
          ⚠️ AI-generated preliminary evaluation. Please consult a licensed medical professional for formal clinical diagnosis.
        </p>
      </div>

      <style>{`
        .result-card {
            background: rgba(13, 20, 36, 0.9);
            backdrop-filter: blur(24px);
            border: 1px solid rgba(255, 255, 255, 0.12);
            border-radius: 20px;
            overflow: hidden;
            width: 100%;
            max-width: 380px;
            margin-top: 8px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            color: #f8fafc;
        }

        .card-header {
            background: rgba(6, 182, 212, 0.12);
            padding: 16px 20px;
            display: flex;
            align-items: center;
            gap: 14px;
            border-bottom: 1px solid rgba(6, 182, 212, 0.25);
        }

        .icon-wrapper {
            width: 42px;
            height: 42px;
            border-radius: 12px;
            background: rgba(6, 182, 212, 0.15);
            border: 1px solid rgba(6, 182, 212, 0.4);
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .card-header h3 {
            font-size: 1.05rem;
            color: #f8fafc;
            font-weight: 800;
            margin-bottom: 2px;
        }

        .confidence {
            font-size: 0.75rem;
            color: #38bdf8;
            font-weight: 700;
        }

        .card-body {
            padding: 20px;
        }

        .condition label {
            font-size: 0.725rem;
            text-transform: uppercase;
            color: #94a3b8;
            font-weight: 700;
            letter-spacing: 0.5px;
            display: block;
        }

        .condition h4 {
            font-size: 1.2rem;
            color: #f8fafc;
            font-weight: 800;
            margin-top: 4px;
            margin-bottom: 12px;
        }

        .risk-badge {
            display: inline-block;
            font-size: 0.775rem;
            padding: 4px 14px;
            border-radius: 20px;
            font-weight: 700;
            margin-bottom: 18px;
        }

        .risk-badge[data-level="Low"] { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.35); }
        .risk-badge[data-level="Moderate"] { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.35); }
        .risk-badge[data-level="High"] { background: rgba(244, 63, 94, 0.15); color: #fca5a5; border: 1px solid rgba(244, 63, 94, 0.35); }

        .prescription {
            background: rgba(7, 12, 23, 0.65);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-left: 3px solid #06b6d4;
            border-radius: 12px;
            padding: 14px;
            margin-bottom: 18px;
        }

        .rx-header {
            font-size: 0.75rem;
            color: #06b6d4;
            font-weight: 800;
            margin-bottom: 6px;
            display: flex;
            align-items: center;
            gap: 6px;
            text-transform: uppercase;
        }

        .med-name { font-size: 0.95rem; color: #f8fafc; margin-bottom: 2px; }
        .med-dosage { font-size: 0.825rem; color: #94a3b8; margin: 0; }

        .department-section {
            margin-top: 18px;
            border-top: 1px dashed rgba(255, 255, 255, 0.1);
            padding-top: 16px;
        }

        .section-title {
            font-size: 0.8rem;
            font-weight: 800;
            color: #cbd5e1;
            text-transform: uppercase;
            margin-bottom: 12px;
            display: flex;
            align-items: center;
            gap: 8px;
            letter-spacing: 0.5px;
        }

        .department-list {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .dept-card {
            display: flex;
            align-items: center;
            gap: 12px;
            background: rgba(7, 12, 23, 0.7);
            border: 1px solid rgba(6, 182, 212, 0.3);
            padding: 12px 14px;
            border-radius: 14px;
            cursor: pointer;
            transition: all 0.25s ease;
        }

        .dept-card:hover {
            background: rgba(6, 182, 212, 0.15);
            border-color: #06b6d4;
            box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
        }

        .dept-icon-box {
            width: 38px;
            height: 38px;
            border-radius: 10px;
            background: rgba(6, 182, 212, 0.15);
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
        }

        .dept-info { flex: 1; display: flex; flex-direction: column; }
        .dept-info strong { font-size: 0.925rem; color: #f8fafc; font-weight: 700; margin-bottom: 2px; }
        .dept-info span { font-size: 0.75rem; color: #94a3b8; }

        .visit-dept-btn {
            background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%);
            color: white;
            border: none;
            padding: 8px 14px;
            border-radius: 10px;
            font-size: 0.8rem;
            font-weight: 700;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 4px;
            box-shadow: 0 4px 12px rgba(6, 182, 212, 0.35);
        }

        .disclaimer {
            font-size: 0.7rem;
            color: #64748b;
            font-style: italic;
            text-align: center;
            margin-top: 14px;
            line-height: 1.4;
        }
      `}</style>
    </div>
  );
};

export default ResultCard;
