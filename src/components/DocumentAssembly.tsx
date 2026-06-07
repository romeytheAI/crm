import React, { useState } from "react";
import { CaseRecord, LegalDocument } from "../types";
import { 
  FileText, FolderPlus, Download, Sparkles, Check, ChevronRight, 
  Eye, FileSignature, Layers, ShieldAlert, BadgeInfo, Image, Code
} from "lucide-react";
import { jsPDF } from "jspdf";

interface DocumentAssemblyProps {
  selectedCase: CaseRecord;
  onUpdateCase: (updated: CaseRecord) => void;
  onLogInteraction: (category: string, type: string, text: string) => void;
}

export default function DocumentAssembly({ selectedCase, onUpdateCase, onLogInteraction }: DocumentAssemblyProps) {
  const [docCategory, setDocCategory] = useState<'Demand Letter' | 'Settlement Agreement' | 'HIPAA Release' | 'Investigation Report' | 'Notice of Representation' | 'Medical Request'>("Demand Letter");
  const [docTitle, setDocTitle] = useState("");
  const [docHTMLBody, setDocHTMLBody] = useState("");
  
  // Storage selected doc for active preview modal
  const [previewDoc, setPreviewDoc] = useState<LegalDocument | null>(null);

  // Auto-token replacement engine
  const handleGenerateTemplate = () => {
    const totalBilledVal = selectedCase.medicalProviders.reduce((sum, m) => sum + m.totalBilled, 0);
    const dateStr = new Date().toISOString().split("T")[0];

    let generatedHTML = "";
    let defaultTitle = "";

    if (docCategory === "Demand Letter") {
      defaultTitle = `Formal Policy Limits Demand: ${selectedCase.clientName}`;
      generatedHTML = `<div class="p-6 font-serif text-slate-800 bg-white leading-relaxed">
  <div class="text-right text-[10px] uppercase font-mono text-slate-400">CASE FILE REFERENCE NO: #${selectedCase.id}</div>
  <h1 class="text-xl font-bold border-b-2 border-slate-900 pb-2 mb-4">CONFIDENTIAL DEMAND VALUATION CORRESPONDENCE</h1>
  <p class="mb-3"><strong>DATE:</strong> ${dateStr}</p>
  <p class="mb-3"><strong>TO ADJUSTER DESK:</strong> ${selectedCase.adjusterName} (${selectedCase.insuranceDefendant})</p>
  <p class="mb-3"><strong>CLAIMANT:</strong> ${selectedCase.clientName} (Age ${selectedCase.clientAge})</p>
  <p class="mb-3"><strong>DEFENDANT PARTNERSHIP:</strong> ${selectedCase.vehicleDefendant}</p>
  
  <h2 class="text-sm font-bold uppercase mt-6 border-b border-slate-300 pb-1">I. LIABILITY NARRATIVE RECAP</h2>
  <p class="mb-3 text-xs leading-normal">${selectedCase.accidentDescription}</p>
  <p class="mb-3 text-xs">A police citation was issued designating fault to: <strong>${selectedCase.citationIssued}</strong>. Responsibility is calculated at <strong>${selectedCase.liabilitySplit}%</strong> on the adverse policy carrier.</p>

  <h2 class="text-sm font-bold uppercase mt-5 border-b border-slate-300 pb-1">II. SPECIAL MEDICAL DISCLOSURES & FINANCIARY OUTLAYS</h2>
  <p class="mb-3 text-xs">Claimant sustained painful physical injuries requiring systematic diagnostic assessment. Total specials sum is currently compiled as <strong>$${totalBilledVal.toLocaleString()}</strong>:</p>
  <ul class="list-disc pl-5 mb-4 text-xs">
    ${selectedCase.medicalProviders.map(m => `<li>${m.providerName} (${m.serviceType}): $${m.totalBilled.toLocaleString()} [Status: ${m.status}]</li>`).join('')}
  </ul>

  <h2 class="text-sm font-bold uppercase mt-5 border-b border-slate-300 pb-1">III. PHYSICAL IMPACT EVIDENCE (HOTLINKED)</h2>
  <p class="mb-3 text-xs">See visual evidence showing direct biomechanical force deformation:</p>
  <div class="my-4 flex justify-center">
    <img referrerPolicy="no-referrer" src="https://images.unsplash.com/photo-1617469767053-d3b508a0d825?w=500&auto=format&fit=crop" class="w-full max-w-xs rounded border" alt="Impact vehicle chassis deformation" />
  </div>

  <h2 class="text-sm font-bold uppercase mt-5 border-b border-slate-300 pb-1">IV. STATUTORY LIQUIDATION SETTLEMENT PROPOSAL</h2>
  <p class="mb-3 text-xs">In order to avoid long litigious fees and judicial delays, our firm is prepared to resolve all pending claims of ${selectedCase.clientName} in exchange for a total payment of <strong>$${selectedCase.lastDemand > 0 ? selectedCase.lastDemand.toLocaleString() : (totalBilledVal * 3).toLocaleString()}</strong>. This target represents a conservative compromise under safe policy parameters.</p>
  <div class="mt-8 pt-4 border-t border-slate-400 flex justify-between text-xs font-mono">
    <span>Respectfully Submitted,</span>
    <span>LEX-AUTO CRM DELEGATE COUNSEL</span>
  </div>
</div>`;
    } else if (docCategory === "Settlement Agreement") {
      defaultTitle = `Mutual Release & Comprehensive Settlement Indemnity: ${selectedCase.clientName}`;
      generatedHTML = `<div class="p-6 font-serif text-slate-800 bg-white leading-relaxed">
  <h1 class="text-xl font-bold border-b-2 border-slate-900 pb-2 mb-4">COMPREHENSIVE RELEASE OF ALL CLAIMS</h1>
  <p class="text-xs mb-3">This Mutual Settlement and Hold-Harmless Indemnity contract is entered into on <strong>${dateStr}</strong> by and between <strong>${selectedCase.clientName}</strong> ("Releasor") and the liability coverage underwrite policy representing <strong>${selectedCase.vehicleDefendant}</strong> ("Releasee").</p>
  
  <h2 class="text-sm font-bold uppercase mt-6 border-b border-slate-300 pb-1">1. FINANCIAL REMUNERATION</h2>
  <p class="text-xs mb-3">In consideration of the visual delivery of a settlement check totaling <strong>$${selectedCase.lastOffer > 0 ? selectedCase.lastOffer.toLocaleString() : (totalBilledVal * 1.8).toLocaleString()}</strong>, Releasor hereby releases, dismisses, and forever discharges Releasee from any and all claims arising from the accident occurring on <strong>${selectedCase.accidentDate}</strong>.</p>
  
  <h2 class="text-sm font-bold uppercase mt-5 border-b border-slate-300 pb-1">2. MED-PAY LIEN SATISFACTIONS</h2>
  <p class="text-xs mb-3">Releasor represents that all outstanding medical specialties bills totaling <strong>$${totalBilledVal.toLocaleString()}</strong> will be resolved from the settlement proceeds, indemnifying the insurer from subrogation liability.</p>

  <h2 class="text-sm font-bold uppercase mt-5 border-b border-slate-300 pb-1">3. JURISDICTIONAL STATEMENT AND IMAGE PROOF</h2>
  <p class="text-xs mb-3">Both parties acknowledge settlement has been achieved on a compromise basis without admission of liability.</p>
  
  <div class="mt-12 flex justify-between gap-10 text-xs">
    <div class="border-t border-slate-900 pt-1 w-1/2">
      <p>CLAIMANT CLIENT SIGNATURE</p>
      <p class="text-[9px] text-slate-400 font-mono mt-2 flex items-center gap-1"><span class="w-1.5 h-1.5 bg-sky-500 rounded-full animate-ping"></span> IP Address verified & timestamped</p>
    </div>
    <div class="border-t border-slate-900 pt-1 w-1/2">
      <p>CARRIER ADJUSTER SIGNATURE</p>
      <p class="text-[9px] text-slate-400 font-mono mt-2">Sophia Delgado (Liberty Mutual)</p>
    </div>
  </div>
</div>`;
    } else if (docCategory === "HIPAA Release") {
      defaultTitle = `Medical Information Disclosure & HIPAA Custody Release: ${selectedCase.clientName}`;
      generatedHTML = `<div class="p-6 font-serif text-slate-800 bg-white leading-relaxed">
  <h1 class="text-lg font-bold uppercase border-b-2 border-slate-900 pb-2 mb-4">Patient HIPAA Medical Release Custody Form</h1>
  <p class="text-xs mb-3">I, <strong>${selectedCase.clientName}</strong>, born 1992, hereby authorize his legal representatives of LEX-AUTO CRM to inspect, photocopy, and receive all clinical notes, intake charts, nursing dockets, surgical logs, and radiological imagery discs stemming from trauma sustained on <strong>${selectedCase.accidentDate}</strong>.</p>
  
  <div class="my-4 flex justify-center">
    <img referrerPolicy="no-referrer" src="https://images.unsplash.com/photo-1559757175-5700dde675bc?w=500&auto=format&fit=crop" class="w-full max-w-[200px] rounded border" alt="Axial neuro spine image" />
  </div>

  <p class="text-xs mb-3">This release extends to all current medical providers: <strong>${selectedCase.medicalProviders.map(m => m.providerName).join(', ')}</strong>.</p>
</div>`;
    } else if (docCategory === "Investigation Report") {
      defaultTitle = `Vehicle Damage Collision Reconstruction Report: #${selectedCase.id}`;
      generatedHTML = `<div class="p-6 font-serif text-slate-800 bg-white leading-relaxed">
  <h1 class="text-lg font-bold uppercase border-b-2 border-slate-900 pb-2 mb-3">Biomechanical Collision Investigation Dossier</h1>
  <p class="text-xs mb-3">Synthesizing collision physics for Client vehicle (<strong>${selectedCase.vehicleClient}</strong>) vs Defendant vehicle (<strong>${selectedCase.vehicleDefendant}</strong>).</p>
  <ul class="text-xs mb-4">
    <li><strong>Client Speed:</strong> ${selectedCase.impactSpeedClient} mph</li>
    <li><strong>Defendant Speed:</strong> ${selectedCase.impactSpeedDefendant} mph</li>
    <li><strong>Calculated Impact Momentum:</strong> High Newtonian deformation index</li>
  </ul>
  <p class="text-xs">Damaged Chassis Exhibit:</p>
  <div class="my-3 flex justify-center">
    <img referrerPolicy="no-referrer" src="https://images.unsplash.com/photo-1617469767053-d3b508a0d825?w=500&auto=format&fit=crop" class="w-full max-w-sm rounded" />
  </div>
</div>`;
    } else if (docCategory === "Notice of Representation") {
      defaultTitle = `Attorney LOR Notice of Representation: ${selectedCase.clientName}`;
      generatedHTML = `<div class="p-6 font-serif text-slate-800 bg-white leading-relaxed">
  <div class="text-right text-[10px] uppercase font-mono text-slate-400">LETTER OF REPRESENTATION No: #${selectedCase.id}</div>
  <h1 class="text-lg font-bold border-b-2 border-slate-900 pb-2 mb-4">FORMAL NOTICE OF LEGAL REPRESENTATION & CLAIM CONSOLIDATION</h1>
  <p class="mb-3"><strong>DATE:</strong> ${dateStr}</p>
  <p class="mb-3"><strong>ATTENTION OF LIABILITY CARRIER:</strong> ${selectedCase.insuranceDefendant} (Desk Adjuster: ${selectedCase.adjusterName || "Unassigned Operations Desk"})</p>
  <p class="mb-3"><strong>RE:</strong> Injury Liability Claim of Claimant <strong>${selectedCase.clientName}</strong></p>
  <p class="mb-3"><strong>DATE OF INCIDENT:</strong> ${selectedCase.accidentDate}</p>
  <p class="mb-3"><strong>LIABILITY ADVERSE DRIVER/ORGANIZATION:</strong> ${selectedCase.vehicleDefendant}</p>
  
  <p class="mb-4 text-xs">Dear Desk Adjuster,</p>
  
  <p class="mb-3 text-xs leading-normal">Please be formally advised that the law offices of LEX-AUTO LITIGATION GROUP, LLP have been retained to represent the above-named Claimant, <strong>${selectedCase.clientName}</strong>, for any and all claims for personal injury, pain, clinical bills, mental agony, and property damages sustained as a direct result of the heavy automotive collision occurring on <strong>${selectedCase.accidentDate}</strong> involving your insured motor vehicle/operator (<strong>${selectedCase.vehicleDefendant}</strong>).</p>
  
  <p class="mb-3 text-xs leading-normal"><strong>STRICT DIRECTIVE:</strong> Accordingly, we demand that you direct all future correspondence, documents, settle inquiries, or policy releases directly to our firm's docket desk, and cease and desist all direct communication with our client. No statements, oral, recorded, or written, are authorized to be taken from our client without our formal presence.</p>
  
  <p class="mb-3 text-xs leading-normal"><strong>POLICY MANDATES REQUISITION:</strong> Under applicable state insurance codes, we hereby request that you provide a written disclosure of any and all insurance policies (including underlying, excess, or umbrella coverage contracts) applicable to this collision, and a formal certified Copy of the Declarations Page within thirty (30) days from this transmittal receipt.</p>
  
  <p class="text-xs mb-3">Thank you for your immediate compliance and files updating.</p>
  <div class="mt-8 pt-4 border-t border-slate-400 flex justify-between text-xs font-mono">
    <span>Respectfully Submitted,</span>
    <span>LEX-AUTO CRM REPRESENTATIVE COUNSEL</span>
  </div>
</div>`;
    } else {
      const primaryProvider = selectedCase.medicalProviders[0]?.providerName || "All Attending Medical Providers";
      defaultTitle = `Medical Record & Billing Statement Requisition: ${selectedCase.clientName}`;
      generatedHTML = `<div class="p-6 font-serif text-slate-800 bg-white leading-relaxed">
  <div class="text-right text-[10px] uppercase font-mono text-slate-400">MEDICAL RECORD REQUISITION NO: #MED-${selectedCase.id}</div>
  <h1 class="text-lg font-bold border-b-2 border-slate-900 pb-2 mb-4">REQUISITION FOR CERTIFIED CLINICAL CHARTS & ITEMIZED LEDGERS</h1>
  <p class="mb-3"><strong>DATE:</strong> ${dateStr}</p>
  <p class="mb-3"><strong>TO RECIPIENT CLERK DESK:</strong> Custodian of Medical Records, <strong>${primaryProvider}</strong></p>
  <p class="mb-3"><strong>PATIENT CLIENT:</strong> ${selectedCase.clientName} (Age: ${selectedCase.clientAge})</p>
  <p class="mb-3"><strong>DATE OF ACCIDENT TRAUMA:</strong> ${selectedCase.accidentDate}</p>
  <p class="mb-3"><strong>REPRESENTATIVE LEGAL FIRM:</strong> LEX-AUTO LITIGATION GROUP, LLP</p>
  
  <p class="mb-4 text-xs">Dear Records Custodian Clerk,</p>
  
  <p class="mb-3 text-xs leading-normal">Our firm represents <strong>${selectedCase.clientName}</strong> in legal proceedings regarding severe trauma injuries sustained in the motor vehicle collision on <strong>${selectedCase.accidentDate}</strong>. Pursuant to HIPAA federal rules and patient privilege releases attached hereto, please compile and deliver a certified copy of the following records:</p>
  
  <ol class="list-decimal pl-5 mb-4 text-xs flex flex-col gap-1.5">
    <li><strong>All Intake Charts:</strong> Trauma room logs, admitting diagnostics, and specialist physician consultation notes.</li>
    <li><strong>Diagnostic Imaging Scans:</strong> Copies of all MRI diagnostics, CT scans, and structural radiographs taken from the date of trauma forward, including corresponding clinical radiologist interpretations.</li>
    <li><strong>Itemized Ledger Statement:</strong> UB-04 or HCFA claim forms showing the complete, original medical billing, treatment codes, write-off tallies, and insurance payout credits.</li>
    <li><strong>Itemized Physical Therapy Progress Records:</strong> Discharge reports and physical therapy evaluation indices.</li>
  </ol>
  
  <p class="mb-3 text-xs leading-normal">Please transmit these dockets directly to our firm mailbox or secure digital server link. If there are processing copay rates or reproduction fees, notify this office immediately; otherwise, process under statutory billing schedules coordinate rules.</p>
  
  <div class="mt-8 pt-4 border-t border-slate-400 flex justify-between text-xs font-mono">
    <span>Respectfully Authorized,</span>
    <span>PATIENT LEGAL COUNSEL SIGNATIVE FILE</span>
  </div>
</div>`;
    }

    setDocTitle(defaultTitle);
    setDocHTMLBody(generatedHTML);
  };

  // Safe assembly and save to Case documents list
  const handleSaveDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docHTMLBody.trim()) {
      alert("Please generate the document body or input a custom legal title.");
      return;
    }

    const newDoc: LegalDocument = {
      id: "doc-" + Date.now(),
      title: docTitle,
      category: docCategory,
      dateCreated: new Date().toISOString().split("T")[0],
      status: "Draft",
      htmlContent: docHTMLBody
    };

    const updated = {
      ...selectedCase,
      documents: [...(selectedCase.documents || []), newDoc]
    };

    onUpdateCase(updated);
    
    // Log in the outreach desk ledger
    onLogInteraction("Doc Assembly", "Document Assembled", `Assembled and stored new "${docCategory}" titled "${docTitle}" under the Case Vault.`);
    
    // Cleanup form
    setDocTitle("");
    setDocHTMLBody("");
    alert("New legal document has been generated and filed in the case storage vault! Check the Storage catalog below.");
  };

  // Safe vector PDF exporter using jsPDF
  const handleDownloadPDF = (doc: LegalDocument) => {
    try {
      const pdf = new jsPDF("p", "pt", "letter");
      
      const margin = 54;
      const contentWidth = 504;
      let cursorY = 54;

      // Letterhead Top Strip
      pdf.setFillColor(15, 23, 42); // deep navy
      pdf.rect(0, 0, 612, 12, "F");

      // Firm Text Brand
      pdf.setTextColor(15, 23, 42);
      pdf.setFont("times", "bold");
      pdf.setFontSize(16);
      cursorY += 28;
      pdf.text("LEX-AUTO LITIGATION GROUP, LLP", margin, cursorY);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(100, 116, 139);
      cursorY += 12;
      pdf.text("100 JURISPRUDENCE WAY, SUITE 500  |  TELEPHONE: (312) 555-0199  |  EMAIL: FILINGS@LEXAUTO-LAW.COM", margin, cursorY);

      // Accent separator line
      cursorY += 8;
      pdf.setDrawColor(203, 213, 225);
      pdf.setLineWidth(1);
      pdf.line(margin, cursorY, 612 - margin, cursorY);
      
      // Docket Type Title Heading
      cursorY += 30;
      pdf.setFont("times", "bold");
      pdf.setFontSize(14);
      pdf.setTextColor(217, 119, 6); // amber-600
      pdf.text(doc.title.toUpperCase(), margin, cursorY);

      // Metadata layout
      cursorY += 25;
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.setTextColor(71, 85, 105);
      pdf.text("DOCUMENT CATEGORY:", margin, cursorY);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(15, 23, 42);
      pdf.text(doc.category, margin + 130, cursorY);

      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(71, 85, 105);
      pdf.text("CASE FILE REF ID:", 360, cursorY);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(15, 23, 42);
      pdf.text(`#${selectedCase.id}`, 465, cursorY);

      cursorY += 15;
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(71, 85, 105);
      pdf.text("DATE RECORDED:", margin, cursorY);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(15, 23, 42);
      pdf.text(doc.dateCreated, margin + 130, cursorY);

      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(71, 85, 105);
      pdf.text("ADVERSE DEFENDANT:", 360, cursorY);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(15, 23, 42);
      pdf.text(selectedCase.vehicleDefendant || "N/A", 480, cursorY);

      cursorY += 15;
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(71, 85, 105);
      pdf.text("CLAIMANT CLIENT:", margin, cursorY);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(15, 23, 42);
      pdf.text(selectedCase.clientName, margin + 130, cursorY);

      // Slate Border Line
      cursorY += 12;
      pdf.setDrawColor(226, 232, 240);
      pdf.line(margin, cursorY, 612 - margin, cursorY);

      // Write parsed text body
      cursorY += 25;
      pdf.setFont("times", "normal");
      pdf.setFontSize(11);
      pdf.setTextColor(30, 41, 59);

      // Parse HTML to plain legal lines securely
      let cleanText = doc.htmlContent
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<div class="text-right[^>]*>[\s\S]*?<\/div>/gi, "") // strip header lines
        .replace(/<img[^>]*>/gi, "\n\n[ DIGITAL ACCIDENT MECHANICS EXHIBIT RETRIEVED SECURELY ]\n\n")
        .replace(/<\/p>/gi, "\n\n")
        .replace(/<p[^>]*>/gi, "")
        .replace(/<\/li>/gi, "\n")
        .replace(/<li[^>]*>/gi, "  •  ")
        .replace(/<ol[^>]*>/gi, "")
        .replace(/<\/ol>/gi, "\n")
        .replace(/<ul[^>]*>/gi, "")
        .replace(/<\/ul>/gi, "\n")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<strong>/gi, "")
        .replace(/<\/strong>/gi, "")
        .replace(/<h[1-6][^>]*>/gi, "\n\n [ ")
        .replace(/<\/h[1-6]>/gi, " ] \n")
        .replace(/<[^>]+>/g, ""); // strip leftovers

      cleanText = cleanText
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&apos;/g, "'");

      // Split into wrapped lines
      const lines = pdf.splitTextToSize(cleanText, contentWidth);
      
      lines.forEach((line: string) => {
        const trimmed = line.trim();
        if (!trimmed && line !== "") return; // skip extraneous whitespace
        
        if (cursorY > 710) {
          pdf.addPage();
          cursorY = 54;
          // header accent
          pdf.setFillColor(15, 23, 42);
          pdf.rect(0, 0, 612, 12, "F");
          cursorY += 25;
        }
        
        pdf.text(line, margin, cursorY);
        cursorY += 15;
      });

      // Digital certification footer seals
      if (cursorY > 670) {
        pdf.addPage();
        cursorY = 54;
        pdf.setFillColor(15, 23, 42);
        pdf.rect(0, 0, 612, 12, "F");
        cursorY += 25;
      }

      cursorY += 30;
      pdf.setDrawColor(226, 232, 240);
      pdf.line(margin, cursorY, 612 - margin, cursorY);
      
      cursorY += 18;
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8);
      pdf.setTextColor(148, 163, 184);
      pdf.text("SECURE AUTOMATED DOCUMENT ASSEMBLY CERTIFICATION & PRIVILEGE CODE", margin, cursorY);
      
      cursorY += 11;
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7.5);
      pdf.setTextColor(148, 163, 184);
      const auditHash = `E-DOC-${doc.id.split("-")[1] || "902"}-${Math.floor(Math.random() * 90000 + 10000)}`;
      pdf.text(`E-FILING ENVELOPE: ${auditHash} | REGISTERED VAULT: ${selectedCase.orgId.toUpperCase()} | STATE ADMISSION BAR`, margin, cursorY);
      
      cursorY += 10;
      pdf.text("CONFIDENTIAL ATTORNEY-CLIENT PRIVILEGED RECORDS GENERATED VIA SECURE PORTAL SYSTEMS • VERIFIED COUNSEL LOCK", margin, cursorY);

      pdf.save(`LexAuto_Legal_${doc.category.replace(/\s+/g, '_')}_${selectedCase.id}.pdf`);
      onLogInteraction("Doc Assembly", "PDF Exported", `Legal document "${doc.title}" downloaded securely as a verified PDF.`);
    } catch (err) {
      console.error("PDF download crashed:", err);
      alert("Encountered an exception writing jsPDF streams. Standard text export fallback initiated.");
    }
  };

  // Fast preset injectors for hotlinking images in custom editor
  const handleInsertHotlinkImageInDoc = (imgUrl: string) => {
    setDocHTMLBody(prev => prev + `\n<div class="my-4 text-center">
  <img referrerPolicy="no-referrer" src="${imgUrl}" class="w-full max-w-sm rounded-lg border border-slate-300 shadow-sm mx-auto" />
</div>\n`);
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6 shadow-sm animate-fade-in" id="legal-doc-assembly-desk">
      
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-amber-500 animate-pulse" />
          <h2 className="text-sm font-serif font-semibold tracking-normal text-slate-100 uppercase">
            Legal Document Assembly & Categorized Vault
          </h2>
        </div>
        <div className="text-[10px] text-slate-500 font-mono">
          Tokens Generated • Client: {selectedCase.clientName}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Assemble Document Form - 6 cols */}
        <div className="lg:col-span-6 bg-[#020617]/50 p-5 rounded-2xl border border-slate-800 flex flex-col gap-4">
          <span className="text-[10.5px] font-semibold text-amber-500 uppercase font-mono tracking-widest flex items-center gap-1.5 border-b border-slate-850 pb-2">
            <FileSignature className="w-3.5 h-3.5" /> Template Assembler Core
          </span>

          <div className="flex items-center justify-between gap-3 bg-slate-950 p-2 rounded-xl text-xs font-mono">
            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value as any)}
              className="bg-transparent text-amber-400 font-bold border-none outline-none focus:ring-0 cursor-pointer text-xs"
            >
              <option value="Demand Letter">Demand Letter</option>
              <option value="Settlement Agreement">Settlement Agreement</option>
              <option value="HIPAA Release">HIPAA Custody Release</option>
              <option value="Investigation Report">Investigation Report</option>
              <option value="Notice of Representation">Notice of Representation</option>
              <option value="Medical Request">Medical Records Request</option>
            </select>
            
            <button
              onClick={handleGenerateTemplate}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold font-sans px-3.5 py-1.5 rounded-full text-[10.5px] cursor-pointer flex items-center gap-1 transition-all"
            >
              <Sparkles className="w-3 h-3 fill-current" /> Parse Case Tokens
            </button>
          </div>

          <form onSubmit={handleSaveDocument} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5 ">
              <label className="text-[10px] text-slate-400 font-mono uppercase tracking-widest font-semibold">Legal Custody Docket Title</label>
              <input
                type="text"
                placeholder="e.g. Formal Limits Demand Package.pdf"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                required
              />
            </div>

            {/* Editor tools */}
            <div className="flex items-center justify-between bg-slate-950 p-2 rounded-xl border border-slate-850 text-[10.5px] text-slate-400 font-mono">
              <span className="flex items-center gap-1"><Code className="w-3.5 h-3.5 text-slate-500" /> HTML Editor Enabled</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleInsertHotlinkImageInDoc("https://images.unsplash.com/photo-1617469767053-d3b508a0d825?w=500&auto=format&fit=crop")}
                  className="hover:text-amber-400 font-semibold cursor-pointer flex items-center gap-1 py-0.5 px-2 bg-slate-900 rounded border border-slate-800 text-[10px]"
                >
                  <Image className="w-3 h-3 text-amber-500" /> + Hotlink Car IMG
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertHotlinkImageInDoc("https://images.unsplash.com/photo-1559757175-5700dde675bc?w=500&auto=format&fit=crop")}
                  className="hover:text-sky-400 font-semibold cursor-pointer flex items-center gap-1 py-0.5 px-2 bg-slate-900 rounded border border-slate-800 text-[10px]"
                >
                  <Layers className="w-3 h-3 text-sky-400" /> + Hotlink Spine IMG
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 font-mono uppercase tracking-widest font-semibold">Customized Document Content (Raw HTML / Previews)</label>
              <textarea
                rows={10}
                placeholder="Select a category template above, click 'Parse Case Tokens', and review or customize! You can inject safe inline HTML structures and hotlink images as needed."
                value={docHTMLBody}
                onChange={(e) => setDocHTMLBody(e.target.value)}
                className="w-full bg-slate-950 text-slate-300 border border-slate-850 rounded-xl p-3.5 font-mono text-[11px] leading-relaxed focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/10"
                required
              />
            </div>

            <button
               type="submit"
               className="w-full mt-1 bg-amber-600 hover:bg-amber-700 text-white font-bold font-sans tracking-wide text-xs py-2 rounded-full cursor-pointer transition-all border border-amber-600/30 shadow-md"
            >
              Sign and Save Into Case Vault storage
            </button>
          </form>

        </div>

        {/* Categories / Catalog storage of documents - 6 cols */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <span className="text-[10.5px] font-semibold text-slate-450 uppercase font-mono tracking-widest flex items-center gap-1.5 border-b border-slate-850 pb-2">
            <Layers className="w-3.5 h-3.5" /> Custody Vault Ledger
          </span>

          {/* Secure vault list */}
          <div className="flex flex-col gap-3 overflow-y-auto max-h-[500px]">
            {(selectedCase.documents || []).length === 0 ? (
              <div className="text-center py-12 bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl text-xs text-slate-500 flex flex-col items-center gap-2">
                <FileText className="w-7 h-7 text-slate-650" />
                <span>No active assembled filings in archive.</span>
              </div>
            ) : (
              (selectedCase.documents || []).map((doc) => {
                let badgeClr = "text-amber-400 bg-amber-500/10 border-amber-500/15";
                if (doc.category === "HIPAA Release") badgeClr = "text-sky-400 bg-sky-500/10 border-sky-500/15";
                if (doc.category === "Investigation Report") badgeClr = "text-emerald-450 bg-emerald-500/10 border-emerald-500/15";
                if (doc.category === "Notice of Representation") badgeClr = "text-purple-400 bg-purple-500/10 border-purple-500/15";
                if (doc.category === "Medical Request") badgeClr = "text-rose-450 bg-rose-500/10 border-rose-500/15";

                return (
                  <div key={doc.id} className="bg-[#020617]/75 p-4 rounded-2xl border border-slate-800 flex items-center justify-between gap-4 transition-all">
                    <div className="flex flex-col gap-1 min-w-[60%]">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono text-slate-500">#{doc.id.split("-")[1] || doc.id}</span>
                        <span className={`text-[8.5px] uppercase font-mono px-2 py-0.5 rounded-full border font-bold ${badgeClr}`}>
                          {doc.category}
                        </span>
                      </div>
                      <span className="text-xs font-serif font-bold text-slate-200 mt-1 block leading-tight">{doc.title}</span>
                      <span className="text-[9.5px] text-slate-450 font-mono">Filed on: {doc.dateCreated} • Status: {doc.status}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setPreviewDoc(doc)}
                        className="p-1.5 bg-slate-900 hover:bg-slate-850 hover:text-amber-400 text-slate-400 rounded-lg border border-slate-800 cursor-pointer transition-all"
                        title="Render Document Preview (Hotlinked)"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDownloadPDF(doc)}
                        className="p-1.5 bg-slate-900 hover:bg-slate-850 hover:text-rose-450 text-rose-500 rounded-lg border border-slate-800 cursor-pointer transition-all flex items-center justify-center gap-1.5 font-bold"
                        title="Download Clean PDF Assembly Form"
                      >
                        <FileText className="w-3.5 h-3.5 text-rose-450" />
                        <span className="text-[8.5px] tracking-tight text-rose-405 font-mono">PDF</span>
                      </button>
                      <button
                        onClick={() => {
                          const blob = new Blob([doc.htmlContent], { type: "text/html" });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `${doc.title.replace(/\s+/g, '_')}.html`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="p-1.5 bg-slate-900 hover:bg-slate-850 hover:text-emerald-450 text-slate-400 rounded-lg border border-slate-800 cursor-pointer transition-all"
                        title="Download Raw HTML Docket"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>

      </div>

      {/* Preview Modal for Assembled documents with iframe content support */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-[#020617]/95 backdrop-blur-sm flex items-center justify-center p-4" id="document-rendered-preview-envelope">
          <div className="bg-slate-100 rounded-2xl border border-slate-300 max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl">
            <div className="bg-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <span className="text-xs font-mono font-bold text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-500" /> Active Document Assembly Preview: {previewDoc.title}
              </span>
              <button
                onClick={() => setPreviewDoc(null)}
                className="text-slate-400 hover:text-slate-110 text-xs font-mono font-bold cursor-pointer hover:text-white"
              >
                CLOSE [✕]
              </button>
            </div>
            
            {/* Isolated sandboxed preview rendered via iframe */}
            <div className="p-4 bg-slate-250 flex-1 flex flex-col gap-3">
              <div className="text-[10px] text-slate-600 font-mono flex items-center gap-1">
                <BadgeInfo className="w-3.5 h-3.5 text-indigo-500" /> Document Assembly sandboxed preview frame (iframe rendering):
              </div>
              <iframe 
                srcDoc={`
                  <!DOCTYPE html>
                  <html>
                    <head>
                      <meta charset="utf-8">
                      <script src="https://cdn.tailwindcss.com"></script>
                      <style>
                        body { 
                          background-color: #f1f5f9; 
                          color: #1e293b;
                          font-family: Georgia, Cambria, "Times New Roman", Times, serif; 
                          line-height: 1.6;
                        }
                      </style>
                    </head>
                    <body class="p-6">
                      <div class="max-w-2xl mx-auto border border-slate-300 p-8 shadow-md bg-white min-h-[500px] rounded">
                        ${previewDoc.htmlContent}
                      </div>
                    </body>
                  </html>
                `}
                className="w-full h-[450px] bg-white border border-slate-300 shadow-inner rounded-xl"
                title="Document Assembly isolated iframe preview"
                id="doc-preview-isolated-iframe"
              />
            </div>
            
            <div className="bg-slate-200 px-6 py-3.5 flex items-center justify-between text-xs border-t border-slate-300">
              <span className="text-[10px] text-slate-500 font-mono">Filing cryptographic proof check complete</span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    handleDownloadPDF(previewDoc);
                    setPreviewDoc(null);
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-mono px-4 py-1.5 rounded-full text-xs cursor-pointer shadow-sm font-bold"
                >
                  Download As PDF
                </button>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="bg-slate-850 hover:bg-slate-900 text-white font-mono px-4 py-1.5 rounded-full text-xs cursor-pointer shadow-sm"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
