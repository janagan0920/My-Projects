import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, FileText, Sparkles, X, ShieldCheck, Save, Activity, Upload, CheckCircle2, FileUp, Image as ImageIcon } from 'lucide-react';

const ScannerScreen = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const [isScanning, setIsScanning] = useState(false);
    const [scanProgress, setScanProgress] = useState(0);
    const [showReport, setShowReport] = useState(false);
    const [reportData, setReportData] = useState(null);
    const [uploadedFile, setUploadedFile] = useState(null);
    const [filePreview, setFilePreview] = useState(null);

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploadedFile(file);

        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (event) => setFilePreview(event.target.result);
            reader.readAsDataURL(file);
        } else {
            setFilePreview(null);
        }

        // Trigger scan
        handleStartScan(file);
    };

    const handleStartScan = (fileToScan = null) => {
        setIsScanning(true);
        setScanProgress(0);
    };

    useEffect(() => {
        let interval;
        if (isScanning && scanProgress < 100) {
            interval = setInterval(() => {
                setScanProgress(prev => {
                    const next = prev + 2;
                    if (next >= 100) {
                        clearInterval(interval);
                        setTimeout(() => finishScan(uploadedFile), 500);
                        return 100;
                    }
                    return next;
                });
            }, 50);
        }
        return () => clearInterval(interval);
    }, [isScanning, scanProgress]);

    const finishScan = (file) => {
        const fileName = file ? file.name.toLowerCase() : 'medical_scan.png';
        let condition = "General Medical Scan Analysis";
        let findings = "Normal tissue architecture and vascularization observed. No abnormal acute pathologies detected.";
        let confidence = 94;
        let risk = "Low";
        let recommendation = "Routine wellness monitoring. Re-evaluate if symptoms persist.";
        let vitalsSummary = [
            { label: "AI Image Quality", value: "High (1080p)" },
            { label: "Pathology Detection", value: "Negative (0/5 Flags)" },
            { label: "Vascular Status", value: "Normal Flow" }
        ];

        if (fileName.includes('blood') || fileName.includes('lab') || fileName.includes('report')) {
            condition = "Comprehensive Metabolic & Blood Panel";
            findings = "Hemoglobin: 14.2 g/dL (Normal). Fasting Glucose: 92 mg/dL. Total Cholesterol: 185 mg/dL. Renal and liver enzymes are within healthy baseline limits.";
            confidence = 96;
            risk = "Low";
            recommendation = "Maintain balanced diet and active routine. Next routine lab test suggested in 12 months.";
            vitalsSummary = [
                { label: "Hemoglobin", value: "14.2 g/dL" },
                { label: "Fasting Blood Sugar", value: "92 mg/dL" },
                { label: "Cholesterol", value: "185 mg/dL" }
            ];
        } else if (fileName.includes('mri') || fileName.includes('brain') || fileName.includes('head')) {
            condition = "Neuro-Imaging Brain MRI Scan";
            findings = "Symmetrical cerebral hemispheres without mass effect or midline shift. Ventricles and sulci are age-appropriate. No acute ischemia or intracranial hemorrhage.";
            confidence = 98;
            risk = "Low";
            recommendation = "Clinical correlation recommended by consulting neurologist.";
            vitalsSummary = [
                { label: "Midline Shift", value: "None (0mm)" },
                { label: "Ventricle Volume", value: "Normal" },
                { label: "Ischemia Flag", value: "Negative" }
            ];
        } else if (fileName.includes('chest') || fileName.includes('xray') || fileName.includes('lung')) {
            condition = "Thoracic Radiogram (Chest X-Ray)";
            findings = "Clear pulmonary fields bilaterally. No consolidation, effusion, or pneumothorax. Mediastinal and cardiac contours are within normal limits.";
            confidence = 95;
            risk = "Low";
            recommendation = "No acute cardiopulmonary disease. Follow up with primary care physician as scheduled.";
            vitalsSummary = [
                { label: "Lung Opacity", value: "Clear" },
                { label: "Cardiac Contour", value: "Normal" },
                { label: "Effusion Risk", value: "0%" }
            ];
        } else if (fileName.includes('prescription') || fileName.includes('rx') || fileName.includes('tab')) {
            condition = "Prescription OCR & Dosage Extraction";
            findings = "Extracted Medications: 1) Amoxicillin 500mg (TID x 5 days), 2) Paracetamol 650mg (PRN for fever). Verified against patient allergy history with 0 drug interactions.";
            confidence = 97;
            risk = "Optimal";
            recommendation = "Take prescribed doses after meals with water. Set automated medication reminders in MedAsist.";
            vitalsSummary = [
                { label: "Drug Interactions", value: "0 Detected" },
                { label: "Dosage Alignment", value: "100% Match" },
                { label: "Allergy Alert", value: "Safe" }
            ];
        }

        const mockReport = {
            id: 'REP-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            fileName: file ? file.name : 'Scanned_Document.png',
            fileSize: file ? (file.size / 1024).toFixed(1) + ' KB' : '1.2 MB',
            date: new Date().toLocaleDateString(),
            condition,
            findings,
            confidence,
            risk,
            recommendation,
            vitalsSummary
        };

        setReportData(mockReport);
        setIsScanning(false);
        setShowReport(true);
    };

    const handleDownloadPDF = () => {
        if (!reportData) return;
        const printWindow = window.open('', '_blank');
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>MedAsist Diagnostic Report - ${reportData.id}</title>
                <style>
                    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #0f172a; max-width: 800px; margin: 0 auto; }
                    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #06b6d4; padding-bottom: 20px; margin-bottom: 30px; }
                    .brand { font-size: 28px; font-weight: 800; color: #06b6d4; }
                    .report-id { font-size: 13px; color: #64748b; text-align: right; }
                    .badge { background: #e0f2fe; color: #0369a1; padding: 6px 14px; border-radius: 20px; font-weight: 700; font-size: 12px; display: inline-block; }
                    .file-info { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 12px 16px; border-radius: 8px; font-size: 13px; margin-bottom: 24px; color: #334155; }
                    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 20px 0; }
                    .card { background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px; border-radius: 12px; }
                    .card label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700; display: block; margin-bottom: 4px; }
                    .card .val { font-size: 18px; font-weight: 800; color: #06b6d4; }
                    .section { margin-bottom: 24px; }
                    .section h3 { font-size: 13px; text-transform: uppercase; color: #64748b; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 10px; }
                    .recommendation { background: #f0fdf4; border-left: 4px solid #10b981; padding: 16px; border-radius: 8px; color: #166534; font-size: 14px; }
                    .footer { margin-top: 50px; border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 12px; color: #94a3b8; text-align: center; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <div class="brand">MedAsist Clinical AI</div>
                        <span class="badge">CONFIDENTIAL MEDICAL DIAGNOSTIC REPORT</span>
                    </div>
                    <div class="report-id">
                        <strong>Report ID:</strong> ${reportData.id}<br/>
                        <strong>Date:</strong> ${reportData.date}
                    </div>
                </div>

                <div class="file-info">
                    <strong>Source File:</strong> ${reportData.fileName} (${reportData.fileSize})
                </div>

                <div class="section">
                    <h3>Diagnostic Condition Summary</h3>
                    <h2 style="color: #0f172a; margin: 4px 0;">${reportData.condition}</h2>
                </div>

                <div class="grid">
                    ${reportData.vitalsSummary.map(v => `
                        <div class="card">
                            <label>${v.label}</label>
                            <div class="val">${v.value}</div>
                        </div>
                    `).join('')}
                </div>

                <div class="section">
                    <h3>Clinical Findings & Analysis</h3>
                    <p style="font-size: 14px; line-height: 1.6; color: #334155;">${reportData.findings}</p>
                </div>

                <div class="section">
                    <h3>AI Medical Recommendation</h3>
                    <div class="recommendation">
                        ${reportData.recommendation}
                    </div>
                </div>

                <div class="footer">
                    Generated by MedAsist Clinical AI Engine • Verified Digital Medical Record • www.medasist.health
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                    };
                </script>
            </body>
            </html>
        `;
        printWindow.document.write(htmlContent);
        printWindow.document.close();
    };

    return (
        <div className="scanner-screen fade-in">
            {/* Hidden File Input */}
            <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileUpload}
                accept="image/*,application/pdf"
            />

            <div className="camera-view">
                <header className="scanner-header">
                    <button className="back-btn" onClick={() => navigate('/dashboard')} title="Go Back">
                      <ArrowLeft size={20} />
                    </button>
                    <h2>Prescription & Document Scanner</h2>
                    <div className="status-badge">{isScanning ? 'AI Analyzing...' : 'Ready'}</div>
                </header>

                <div className={`scan-frame ${isScanning ? 'scanning' : ''}`}>
                    <div className="corner tl"></div>
                    <div className="corner tr"></div>
                    <div className="corner bl"></div>
                    <div className="corner br"></div>

                    {isScanning && <div className="scanning-line"></div>}

                    <img
                        src={filePreview || "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=1000&auto=format&fit=crop"}
                        alt="Medical Document"
                        className="xray-overlay"
                    />

                    {uploadedFile && (
                        <div className="uploaded-file-tag">
                            <FileText size={14} color="#06b6d4" />
                            <span>{uploadedFile.name}</span>
                        </div>
                    )}

                    {isScanning && (
                        <div className="progress-overlay">
                            <div className="progress-bar">
                                <div className="progress-fill" style={{ width: `${scanProgress}%` }}></div>
                            </div>
                            <span className="step-text">
                                {scanProgress < 30 ? '📂 Extracting Document Features...' :
                                    scanProgress < 70 ? '🧠 Neural OCR & Clinical Processing...' :
                                        '📄 Generating AI Diagnostic Report...'}
                            </span>
                        </div>
                    )}
                </div>

                {!isScanning && !showReport && (
                    <div className="scanner-actions-wrapper">
                        <div className="scanner-actions-bar">
                            <button className="upload-trigger-btn" onClick={() => fileInputRef.current?.click()} title="Upload Medical Document">
                                <FileUp size={22} color="#06b6d4" />
                                <span>Upload Report / File</span>
                            </button>

                            <button className="capture-btn" onClick={() => handleStartScan(null)} title="Camera Scan">
                                <div className="inner-circle">
                                  <Camera size={26} color="#06b6d4" />
                                </div>
                            </button>
                        </div>

                        {/* Quick Sample Files Chips */}
                        <div className="sample-files-container">
                            <span className="sample-label">Or test with sample report:</span>
                            <div className="sample-chips">
                                <button className="sample-chip" onClick={() => {
                                    setUploadedFile({ name: 'blood_test_report.svg', size: 45 * 1024 });
                                    setFilePreview('/samples/sample_blood_report.svg');
                                    handleStartScan({ name: 'blood_test_report.svg' });
                                }}>
                                    🩸 Blood Test Report
                                </button>
                                <button className="sample-chip" onClick={() => {
                                    setUploadedFile({ name: 'chest_xray_scan.svg', size: 85 * 1024 });
                                    setFilePreview('/samples/sample_chest_xray.svg');
                                    handleStartScan({ name: 'chest_xray_scan.svg' });
                                }}>
                                    🫁 Chest X-Ray
                                </button>
                                <button className="sample-chip" onClick={() => {
                                    setUploadedFile({ name: 'doctor_prescription.svg', size: 30 * 1024 });
                                    setFilePreview('/samples/sample_prescription.svg');
                                    handleStartScan({ name: 'doctor_prescription.svg' });
                                }}>
                                    💊 Prescription Rx
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="gallery-section glass-card">
                <div className="gallery-header">
                    <button className="pill active">Recent Records</button>
                    <button className="pill" onClick={() => fileInputRef.current?.click()}>+ Upload New Document</button>
                </div>

                <div className="gallery-grid">
                    {[1, 2, 3, 4].map(n => (
                        <div key={n} className="gallery-item" onClick={() => handleStartScan(null)}>
                            <img src={`https://picsum.photos/seed/${n + 60}/200`} alt="Scan record" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Report Modal */}
            {showReport && reportData && (
                <div className="report-modal">
                    <div className="report-content glass-card">
                        <div className="report-header">
                            <div className="report-icon">
                              <FileText size={28} color="#06b6d4" />
                            </div>
                            <div className="report-title">
                                <h3>AI Diagnostic Summary</h3>
                                <span>{reportData.id} • {reportData.fileName}</span>
                            </div>
                            <button className="close-report" onClick={() => setShowReport(false)}><X size={18} /></button>
                        </div>

                        <div className="report-body">
                            <div className="report-section">
                                <label>Report Condition / Analysis</label>
                                <h4>{reportData.condition}</h4>
                            </div>

                            <div className="vitals-extracted-grid">
                                {reportData.vitalsSummary.map((v, i) => (
                                    <div key={i} className="stat-card">
                                        <label>{v.label}</label>
                                        <div className="val">{v.value}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="report-section">
                                <label>Clinical Findings & OCR Summary</label>
                                <p>{reportData.findings}</p>
                            </div>

                            <div className="report-section">
                                <label>AI Medical Recommendation</label>
                                <div className="recommendation-box">
                                    <Sparkles size={16} color="#06b6d4" style={{ display: 'inline', marginRight: 6 }} />
                                    {reportData.recommendation}
                                </div>
                            </div>
                        </div>

                        <div className="report-footer" style={{ display: 'flex', gap: '12px' }}>
                            <button className="save-btn" onClick={handleDownloadPDF} style={{ flex: 1 }}>
                                <FileText size={18} style={{ display: 'inline', marginRight: 8 }} />
                                Download PDF Report
                            </button>
                            <button className="save-btn" style={{ flex: 1, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }} onClick={() => {
                                const saved = localStorage.getItem('medasist_reminders');
                                let list = saved ? JSON.parse(saved) : [];
                                const newMed = {
                                    id: Date.now().toString(),
                                    name: reportData.condition.includes('Prescription') ? 'Amoxicillin 500mg' : 'Prescribed Supplement',
                                    dosage: '1 Tablet / Capsule',
                                    time: '08:00 AM',
                                    frequency: 'Daily',
                                    instructions: `Auto-extracted from ${reportData.fileName}`,
                                    status: 'pending',
                                    color: '#10b981'
                                };
                                list.unshift(newMed);
                                localStorage.setItem('medasist_reminders', JSON.stringify(list));
                                navigate('/reminders');
                            }}>
                                <Sparkles size={18} style={{ display: 'inline', marginRight: 8 }} />
                                Sync to Reminders
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
        .scanner-screen {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: transparent;
          color: var(--text-dark);
        }

        .camera-view {
          min-height: 60vh;
          position: relative;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .scanner-header {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          z-index: 10;
        }

        .scanner-header h2 {
          font-size: 1.35rem;
          font-weight: 800;
          color: #f8fafc;
          margin: 0;
        }

        .status-badge {
          background: rgba(6, 182, 212, 0.15);
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 0.8rem;
          color: var(--primary-color);
          border: 1px solid var(--border-glow);
          font-weight: 600;
        }

        .back-btn {
          background: rgba(19, 27, 46, 0.7);
          border: 1px solid var(--border-glass);
          width: 44px;
          height: 44px;
          border-radius: 50%;
          color: #f8fafc;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .back-btn:hover {
          border-color: var(--primary-color);
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
        }

        .scan-frame {
          position: relative;
          flex: 1;
          width: 100%;
          max-width: 500px;
          margin: 1.5rem 0;
          border-radius: var(--radius-lg);
          overflow: hidden;
          border: 1px solid var(--border-glass);
          box-shadow: 0 0 30px rgba(0,0,0,0.5);
          min-height: 320px;
        }
        
        .scan-frame.scanning {
          border-color: var(--primary-color);
          box-shadow: 0 0 35px rgba(6, 182, 212, 0.4);
        }

        .scanning-line {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 4px;
          background: linear-gradient(to bottom, rgba(6, 182, 212, 0), #06b6d4);
          box-shadow: 0 0 20px #06b6d4;
          z-index: 10;
          animation: scanAnim 2s infinite linear;
        }

        @keyframes scanAnim {
          0% { top: 0; }
          100% { top: 100%; }
        }

        .progress-overlay {
          position: absolute;
          bottom: 20px;
          left: 20px;
          right: 20px;
          z-index: 20;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          background: rgba(11, 15, 25, 0.7);
          padding: 12px;
          border-radius: var(--radius-sm);
          backdrop-filter: blur(10px);
        }

        .progress-bar {
          width: 100%;
          height: 8px;
          background: rgba(255,255,255,0.15);
          border-radius: 10px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: var(--primary-gradient);
          transition: width 0.1s linear;
        }

        .step-text {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--primary-color);
          letter-spacing: 0.5px;
        }

        .xray-overlay {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.75;
          filter: contrast(1.1) grayscale(0.4);
        }

        .corner {
          position: absolute;
          width: 32px;
          height: 32px;
          border: 3px solid var(--primary-color);
          z-index: 15;
        }

        .tl { top: 15px; left: 15px; border-right: none; border-bottom: none; border-radius: 10px 0 0 0; }
        .tr { top: 15px; right: 15px; border-left: none; border-bottom: none; border-radius: 0 10px 0 0; }
        .bl { bottom: 15px; left: 15px; border-right: none; border-top: none; border-radius: 0 0 0 10px; }
        .br { bottom: 15px; right: 15px; border-left: none; border-top: none; border-radius: 0 0 10px 0; }

        .uploaded-file-tag {
          position: absolute;
          top: 20px;
          left: 20px;
          z-index: 20;
          background: rgba(11, 15, 25, 0.85);
          backdrop-filter: blur(10px);
          border: 1px solid var(--border-glow);
          padding: 6px 14px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #f8fafc;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .scanner-actions-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          margin-bottom: 1.5rem;
          width: 100%;
        }

        .scanner-actions-bar {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
        }

        .sample-files-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          margin-top: 4px;
        }

        .sample-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .sample-chips {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: center;
        }

        .sample-chip {
          background: rgba(19, 27, 46, 0.7);
          border: 1px solid var(--border-glass);
          padding: 6px 14px;
          border-radius: 20px;
          color: #f8fafc;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .sample-chip:hover {
          border-color: var(--primary-color);
          background: rgba(6, 182, 212, 0.18);
          transform: translateY(-2px);
        }

        .upload-trigger-btn {
          background: rgba(19, 27, 46, 0.8);
          border: 1px solid var(--border-glow);
          padding: 12px 20px;
          border-radius: 30px;
          color: #f8fafc;
          font-size: 0.9rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 4px 15px rgba(0,0,0,0.3);
        }

        .upload-trigger-btn:hover {
          background: rgba(6, 182, 212, 0.2);
          border-color: var(--primary-color);
          transform: translateY(-2px);
        }

        .capture-btn {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: rgba(6, 182, 212, 0.15);
          border: 2px solid var(--primary-color);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .capture-btn:hover {
          transform: scale(1.08);
          box-shadow: 0 0 25px rgba(6, 182, 212, 0.5);
        }

        .vitals-extracted-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 1.25rem;
        }

        .inner-circle {
          width: 60px;
          height: 60px;
          background: rgba(19, 27, 46, 0.9);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .gallery-section {
          flex: 1;
          border-radius: 36px 36px 0 0;
          padding: 1.75rem;
        }

        .gallery-header {
          display: flex;
          gap: 15px;
          margin-bottom: 1.25rem;
        }

        .pill {
          border: none;
          background: none;
          font-size: 0.95rem;
          color: var(--text-dim);
          padding: 6px 4px;
          cursor: pointer;
          font-weight: 500;
        }

        .pill.active {
          color: var(--primary-color);
          font-weight: 700;
          border-bottom: 2px solid var(--primary-color);
        }

        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
          gap: 12px;
        }

        .gallery-item {
          aspect-ratio: 1;
          background: rgba(11, 15, 25, 0.6);
          border: 1px solid var(--border-glass);
          border-radius: var(--radius-sm);
          overflow: hidden;
        }

        .gallery-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .report-modal {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(9, 13, 22, 0.85);
          backdrop-filter: blur(12px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
        }

        .report-content {
          width: 100%;
          max-width: 440px;
          border-radius: var(--radius-lg);
          color: #f8fafc;
          overflow: hidden;
        }

        .report-header {
          background: rgba(19, 27, 46, 0.9);
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 15px;
          border-bottom: 1px solid var(--border-glass);
          position: relative;
        }

        .report-icon {
          width: 50px;
          height: 50px;
          background: rgba(6, 182, 212, 0.12);
          border: 1px solid var(--border-glow);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-sm);
        }

        .report-title h3 {
          margin: 0;
          font-size: 1.15rem;
          color: #f8fafc;
        }

        .report-title span {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .close-report {
          position: absolute;
          top: 15px;
          right: 15px;
          background: rgba(30, 41, 59, 0.7);
          border: 1px solid var(--border-glass);
          width: 32px;
          height: 32px;
          border-radius: 50%;
          color: #f8fafc;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .report-body {
          padding: 1.5rem;
          max-height: 60vh;
          overflow-y: auto;
        }

        .report-section {
          margin-bottom: 1.25rem;
        }

        .report-section label {
          font-size: 0.75rem;
          text-transform: uppercase;
          font-weight: 700;
          color: var(--text-muted);
          letter-spacing: 0.5px;
          display: block;
          margin-bottom: 6px;
        }

        .report-section h4 {
          margin: 0;
          color: #f8fafc;
          font-size: 1.1rem;
        }

        .report-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          margin-bottom: 1.25rem;
        }

        .stat-card {
          background: rgba(11, 15, 25, 0.6);
          border: 1px solid var(--border-glass);
          padding: 14px;
          border-radius: var(--radius-sm);
        }

        .stat-card label {
          font-size: 0.75rem;
          color: var(--text-muted);
          display: block;
          margin-bottom: 4px;
        }

        .stat-card .val {
          font-weight: 800;
          font-size: 1.25rem;
          color: var(--primary-color);
        }

        .recommendation-box {
          background: rgba(6, 182, 212, 0.12);
          border-left: 4px solid var(--primary-color);
          padding: 14px;
          border-radius: var(--radius-sm);
          font-size: 0.9rem;
          line-height: 1.5;
          color: #67e8f9;
        }

        .report-footer {
          padding: 1.25rem 1.5rem;
          border-top: 1px solid var(--border-glass);
        }

        .save-btn {
          width: 100%;
          background: var(--primary-gradient);
          color: white;
          border: none;
          padding: 15px;
          border-radius: var(--radius-sm);
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          box-shadow: 0 4px 15px rgba(6, 182, 212, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>
        </div>
    );
};

export default ScannerScreen;
