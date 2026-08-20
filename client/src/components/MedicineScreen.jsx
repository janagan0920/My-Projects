import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Pill, Search, ArrowRight, AlertCircle, ShieldCheck, Sparkles } from 'lucide-react';

const EXTENDED_MEDICINES = [
    { name: 'Paracetamol / Dolo 650', category: 'Analgesic & Antipyretic', use: 'Fever reduction, mild to moderate pain relief, headache', dosage: '650mg every 6 hours after meals (Max 4g/day)', sideEffects: 'Nausea, liver strain at high doses' },
    { name: 'Ibuprofen (Brufen)', category: 'NSAID Anti-Inflammatory', use: 'Joint pain, swelling, muscle strain, toothache', dosage: '400mg 2-3 times daily with food', sideEffects: 'Stomach irritation, heartburn' },
    { name: 'Cetirizine (Zyrtec)', category: 'Antihistamine / Anti-Allergy', use: 'Allergic rhinitis, sneezing, runny nose, hives', dosage: '10mg once daily at bedtime', sideEffects: 'Mild drowsiness, dry mouth' },
    { name: 'Amoxicillin (Novamox)', category: 'Broad-Spectrum Antibiotic', use: 'Bacterial throat infections, ear infections, bronchitis', dosage: '500mg every 8 hours for 5 days', sideEffects: 'Mild diarrhea, nausea, rash' },
    { name: 'Azithromycin (Azee 500)', category: 'Macrolide Antibiotic', use: 'Chest infection, sinus infection, typhoid, tonsillitis', dosage: '500mg once daily for 3-5 days', sideEffects: 'Stomach cramps, loose stool' },
    { name: 'Omeprazole / Pantoprazole', category: 'Proton Pump Inhibitor (PPI)', use: 'Acid reflux, GERD, stomach ulcer protection', dosage: '40mg once daily 30 mins before breakfast', sideEffects: 'Headache, abdominal gas' },
    { name: 'Metformin (Glycomet)', category: 'Antidiabetic Agent', use: 'Type 2 Diabetes blood sugar control', dosage: '500mg twice daily with meals', sideEffects: 'Initial mild stomach upset' },
    { name: 'Atorvastatin (Lipitor)', category: 'Statin / Cholesterol Reducer', use: 'High cholesterol reduction, cardiovascular protection', dosage: '10mg to 20mg once daily at night', sideEffects: 'Mild muscle ache, digestive issues' },
    { name: 'Amlodipine (Stamlo)', category: 'Calcium Channel Blocker', use: 'High blood pressure (Hypertension) management', dosage: '5mg once daily in the morning', sideEffects: 'Mild ankle swelling, flushing' },
    { name: 'Montelukast (Montair LC)', category: 'Leukotriene Receptor Antagonist', use: 'Asthma maintenance, allergic cough, seasonal rhinitis', dosage: '10mg once daily at night', sideEffects: 'Headache, upper abdominal pain' },
    { name: 'Losartan (Repace)', category: 'ARB Antihypertensive', use: 'Hypertension control, kidney protection in diabetes', dosage: '50mg once daily', sideEffects: 'Dizziness upon standing' },
    { name: 'Ciprofloxacin (Cifran)', category: 'Fluoroquinolone Antibiotic', use: 'Urinary tract infections (UTI), severe gut infection', dosage: '500mg twice daily for 5-7 days', sideEffects: 'Nausea, sun sensitivity' },
];

const MedicineScreen = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedMed, setSelectedMed] = useState(null);

    const filteredMeds = searchTerm
        ? EXTENDED_MEDICINES.filter(m => 
            m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.use.toLowerCase().includes(searchTerm.toLowerCase())
          )
        : EXTENDED_MEDICINES;

    return (
        <div className="pro-med-screen fade-in">
            {/* Header */}
            <header className="pro-header glass-card">
                <div className="header-left">
                    <button className="pro-back-btn" onClick={() => navigate('/')} title="Return Home">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="pro-title">Pharmaceutical Medicine Finder</h1>
                        <p className="pro-sub">Search prescription drugs, dosage indications, and clinical side effect profiles</p>
                    </div>
                </div>
            </header>

            {/* Search Input Box */}
            <div className="search-section glass-card">
                <div className="search-wrapper">
                    <Search className="search-icon" size={20} color="#06b6d4" />
                    <input
                        type="text"
                        placeholder="Search by tablet name, category, or symptom (e.g. Paracetamol, Fever, Antibiotic)..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setSelectedMed(null);
                        }}
                        className="search-input"
                    />
                    {searchTerm && (
                      <button className="clear-search" onClick={() => { setSearchTerm(''); setSelectedMed(null); }}>Clear</button>
                    )}
                </div>
            </div>

            {/* Results Grid / Detail View */}
            <div className="content-area">
                {!selectedMed ? (
                    <div className="meds-grid">
                        {filteredMeds.length > 0 ? (
                            filteredMeds.map((med, idx) => (
                                <div key={idx} className="med-card glass-card" onClick={() => setSelectedMed(med)}>
                                    <div className="med-top">
                                        <div className="med-pill-icon">
                                            <Pill size={22} color="#06b6d4" />
                                        </div>
                                        <div className="med-info-header">
                                            <h3>{med.name}</h3>
                                            <span className="med-category-chip">{med.category}</span>
                                        </div>
                                    </div>
                                    <p className="med-use-text"><strong>Primary Use:</strong> {med.use}</p>
                                    <span className="tap-hint">View Full Dosage & Side Effects <ArrowRight size={14} /></span>
                                </div>
                            ))
                        ) : (
                            <div className="no-results-box glass-card">
                                <Search size={40} color="#94a3b8" />
                                <p>No pharmaceutical medicines found matching "{searchTerm}".</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="med-details-card glass-card">
                        <div className="med-icon-badge">
                            <Pill size={48} color="#06b6d4" />
                        </div>
                        <h2>{selectedMed.name}</h2>
                        <span className="med-category-pill">{selectedMed.category}</span>

                        <div className="detail-row">
                            <label><ShieldCheck size={16} color="#10b981" /> Therapeutic Indication / Primary Use:</label>
                            <p>{selectedMed.use}</p>
                        </div>

                        <div className="detail-row">
                            <label><Sparkles size={16} color="#06b6d4" /> Recommended Standard Dosage:</label>
                            <p>{selectedMed.dosage}</p>
                        </div>

                        <div className="detail-row">
                            <label><AlertCircle size={16} color="#f43f5e" /> Known Side Effects & Warnings:</label>
                            <p>{selectedMed.sideEffects}</p>
                        </div>

                        <button className="close-details-btn" onClick={() => setSelectedMed(null)}>
                            ← Search Another Medicine
                        </button>
                    </div>
                )}
            </div>

            <style>{`
                .pro-med-screen {
                    min-height: 100vh;
                    width: 100%;
                    padding: 30px 40px 60px;
                    background: #070a13;
                    color: #f8fafc;
                }

                .pro-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 24px 32px;
                    background: rgba(13, 20, 36, 0.75);
                    backdrop-filter: blur(24px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 20px;
                    margin-bottom: 24px;
                }

                .header-left { display: flex; align-items: center; gap: 20px; }

                .pro-back-btn {
                    width: 44px;
                    height: 44px;
                    border-radius: 14px;
                    background: rgba(255, 255, 255, 0.06);
                    border: 1px solid rgba(255, 255, 255, 0.12);
                    color: #f8fafc;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.25s ease;
                }

                .pro-back-btn:hover {
                    background: rgba(6, 182, 212, 0.2);
                    border-color: #06b6d4;
                    color: #38bdf8;
                }

                .pro-title {
                    font-size: 1.6rem;
                    font-weight: 800;
                    margin-bottom: 4px;
                    background: linear-gradient(135deg, #ffffff 0%, #38bdf8 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .pro-sub { color: #94a3b8; font-size: 0.9rem; margin: 0; }

                .search-section {
                    padding: 16px 24px;
                    background: rgba(13, 20, 36, 0.65);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 20px;
                    margin-bottom: 32px;
                }

                .search-wrapper { position: relative; display: flex; align-items: center; }
                .search-icon { position: absolute; left: 18px; }

                .search-input {
                    width: 100%;
                    padding: 14px 100px 14px 52px;
                    background: rgba(7, 12, 23, 0.65);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 14px;
                    color: #f8fafc;
                    font-size: 0.95rem;
                    outline: none;
                    transition: all 0.25s ease;
                }

                .search-input:focus {
                    border-color: #06b6d4;
                    box-shadow: 0 0 20px rgba(6, 182, 212, 0.25);
                }

                .clear-search {
                    position: absolute;
                    right: 14px;
                    background: rgba(255, 255, 255, 0.1);
                    border: none;
                    color: #94a3b8;
                    padding: 4px 10px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 0.8rem;
                }

                .meds-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
                    gap: 20px;
                }

                .med-card {
                    background: rgba(13, 20, 36, 0.72);
                    backdrop-filter: blur(24px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 18px;
                    padding: 20px;
                    cursor: pointer;
                    transition: all 0.25s ease;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                }

                .med-card:hover {
                    transform: translateY(-4px);
                    border-color: rgba(6, 182, 212, 0.4);
                    box-shadow: 0 10px 30px rgba(6, 182, 212, 0.2);
                }

                .med-top { display: flex; gap: 14px; align-items: flex-start; margin-bottom: 12px; }

                .med-pill-icon {
                    width: 44px;
                    height: 44px;
                    border-radius: 12px;
                    background: rgba(6, 182, 212, 0.15);
                    border: 1px solid rgba(6, 182, 212, 0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .med-info-header h3 { font-size: 1.05rem; font-weight: 800; color: #f8fafc; margin-bottom: 4px; }

                .med-category-chip {
                    display: inline-block;
                    padding: 2px 8px;
                    background: rgba(56, 189, 248, 0.15);
                    border: 1px solid rgba(56, 189, 248, 0.3);
                    color: #38bdf8;
                    font-size: 0.725rem;
                    font-weight: 700;
                    border-radius: 10px;
                }

                .med-use-text { font-size: 0.85rem; color: #94a3b8; line-height: 1.5; margin-bottom: 16px; }

                .tap-hint {
                    color: #38bdf8;
                    font-size: 0.8rem;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }

                .med-details-card {
                    background: rgba(13, 20, 36, 0.9);
                    backdrop-filter: blur(28px);
                    border: 1px solid rgba(255, 255, 255, 0.12);
                    border-radius: 24px;
                    padding: 36px;
                    max-width: 640px;
                    margin: 0 auto;
                    text-align: center;
                }

                .med-icon-badge {
                    width: 80px;
                    height: 80px;
                    border-radius: 50%;
                    background: rgba(6, 182, 212, 0.15);
                    border: 1px solid #06b6d4;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 16px;
                    box-shadow: 0 0 30px rgba(6, 182, 212, 0.3);
                }

                .med-details-card h2 { font-size: 1.8rem; font-weight: 800; color: #f8fafc; margin-bottom: 6px; }

                .med-category-pill {
                    display: inline-block;
                    padding: 4px 14px;
                    background: rgba(6, 182, 212, 0.15);
                    color: #38bdf8;
                    font-weight: 700;
                    font-size: 0.85rem;
                    border-radius: 20px;
                    margin-bottom: 24px;
                }

                .detail-row {
                    text-align: left;
                    background: rgba(7, 12, 23, 0.6);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    padding: 16px 20px;
                    border-radius: 14px;
                    margin-bottom: 14px;
                }

                .detail-row label {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 0.8rem;
                    font-weight: 700;
                    color: #cbd5e1;
                    text-transform: uppercase;
                    margin-bottom: 6px;
                }

                .detail-row p { font-size: 0.95rem; color: #f8fafc; margin: 0; line-height: 1.5; }

                .close-details-btn {
                    margin-top: 16px;
                    width: 100%;
                    padding: 14px;
                    background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 0.95rem;
                    font-weight: 700;
                    cursor: pointer;
                    box-shadow: 0 6px 20px rgba(6, 182, 212, 0.4);
                }

                .no-results-box {
                    padding: 40px;
                    text-align: center;
                    color: #94a3b8;
                    grid-column: 1 / -1;
                }
            `}</style>
        </div>
    );
};

export default MedicineScreen;
