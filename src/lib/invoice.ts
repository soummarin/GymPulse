import logoUrl from "@/images/logo.jpg";

interface GymInvoiceSettings {
  gymName: string;
  address: string;
  city: string;
  phone: string;
  contactEmail: string;
}

const DEFAULT_GYM_SETTINGS: GymInvoiceSettings = {
  gymName: "GymPulse",
  address: "123 Avenue des Sports",
  city: "Alger, Algérie",
  phone: "+213 555 12 34 56",
  contactEmail: "contact@gympulse.dz",
};

function getGymSettings(): GymInvoiceSettings {
  try {
    const raw = localStorage.getItem("gympulse_settings");
    if (!raw) return DEFAULT_GYM_SETTINGS;
    return { ...DEFAULT_GYM_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_GYM_SETTINGS;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const generateInvoicePDF = (payment: {
  memberName: string;
  date: string;
  amount: number;
  method: string;
  description: string;
}) => {
  const invoiceNumber = `GP-${Date.now().toString().slice(-6)}`;
  const absoluteLogoUrl = new URL(logoUrl, window.location.origin).href;
  const gym = getGymSettings();
  const safeMemberName = escapeHtml(payment.memberName);
  const safeDate = escapeHtml(payment.date);
  const safeDescription = escapeHtml(payment.description);
  const safeGymName = escapeHtml(gym.gymName);
  const safeAddress = escapeHtml(`${gym.address}${gym.city ? `, ${gym.city}` : ""}`);
  const safePhone = escapeHtml(gym.phone);
  const safeEmail = escapeHtml(gym.contactEmail);
  
  const printContent = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8" />
      <title>Facture - GymPulse</title>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { 
          font-family: 'Inter', sans-serif; 
          background: #ffffff; 
          color: #0f172a; 
          padding: 40px; 
          position: relative;
        }
        
        /* Watermark */
        .watermark {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(-45deg);
          font-size: 120px;
          font-weight: 900;
          color: rgba(16, 185, 129, 0.03);
          z-index: -1;
          white-space: nowrap;
          pointer-events: none;
        }

        /* Paid Stamp */
        .paid-stamp {
          position: absolute;
          top: 120px;
          right: 40px;
          border: 5px solid #10b981;
          color: #10b981;
          font-size: 36px;
          font-weight: 800;
          padding: 8px 24px;
          border-radius: 10px;
          transform: rotate(15deg);
          opacity: 0.8;
          text-transform: uppercase;
          letter-spacing: 3px;
          box-shadow: 0 0 15px rgba(16, 185, 129, 0.2);
        }

        .header { 
          display: flex; 
          justify-content: space-between; 
          align-items: flex-start; 
          margin-bottom: 30px; 
        }
        
        .logo-container {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          box-shadow: 0 4px 10px rgba(16, 185, 129, 0.2);
          overflow: hidden;
        }
        
        .logo-icon img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .logo-text { 
          font-size: 28px; 
          font-weight: 800; 
          letter-spacing: -1px; 
          color: #0f172a;
        }
        .logo-text span { color: #10b981; }

        .company-info {
          font-size: 12px;
          color: #64748b;
          margin-top: 6px;
          line-height: 1.5;
        }

        .invoice-meta {
          text-align: right;
        }

        .invoice-title { 
          font-size: 32px; 
          font-weight: 800; 
          color: #0f172a;
          letter-spacing: -0.5px;
          margin-bottom: 4px;
          text-transform: uppercase;
        }

        .invoice-num { 
          font-size: 14px; 
          font-weight: 600; 
          color: #10b981;
          letter-spacing: 1px;
        }

        .divider {
          height: 2px;
          background: linear-gradient(to right, #10b981, transparent);
          margin: 20px 0;
          opacity: 0.3;
        }

        .info-grid { 
          display: grid; 
          grid-template-columns: 1.5fr 1fr; 
          gap: 20px; 
          margin-bottom: 30px; 
        }

        .info-block {
          background: #f8fafc;
          padding: 16px 20px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
        }

        .info-label { 
          font-size: 10px; 
          font-weight: 700;
          text-transform: uppercase; 
          letter-spacing: 1px; 
          color: #94a3b8; 
          margin-bottom: 8px; 
        }
        
        .info-value-large { 
          font-size: 18px; 
          font-weight: 700; 
          color: #0f172a;
          margin-bottom: 4px;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 13px;
        }
        .info-row:last-child { margin-bottom: 0; }
        .info-row span:first-child { color: #64748b; }
        .info-row span:last-child { font-weight: 600; color: #0f172a; text-align: right; }

        .table-container {
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          margin-bottom: 20px;
        }

        .table { 
          width: 100%; 
          border-collapse: collapse; 
        }

        .table th { 
          background: #f1f5f9; 
          padding: 12px 16px; 
          text-align: left; 
          font-size: 11px; 
          font-weight: 700;
          text-transform: uppercase; 
          letter-spacing: 1px; 
          color: #64748b; 
        }

        .table td { 
          padding: 16px; 
          border-bottom: 1px solid #e2e8f0; 
          font-size: 13px; 
          color: #334155;
          font-weight: 500;
        }

        .table tr:last-child td { border-bottom: none; }
        
        .td-amount { text-align: right; font-weight: 700 !important; color: #0f172a !important; font-size: 14px !important; }

        .summary-box {
          width: 300px;
          float: right;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 12px;
          padding: 16px 20px;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          font-size: 13px;
          color: #166534;
        }

        .summary-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 12px;
          border-top: 2px dashed #bbf7d0;
          font-size: 20px;
          font-weight: 800;
          color: #16a34a;
        }

        .clearfix::after {
          content: "";
          clear: both;
          display: table;
        }

        .footer { 
          text-align: center; 
          font-size: 11px; 
          color: #94a3b8; 
          margin-top: 40px; 
          padding-top: 20px; 
          border-top: 1px solid #e2e8f0; 
        }

        .footer-highlight {
          color: #10b981;
          font-weight: 600;
        }

        @media print { 
          body { padding: 30px; -webkit-print-color-adjust: exact; print-color-adjust: exact; } 
          .watermark { color: rgba(16, 185, 129, 0.05); }
        }
      </style>
    </head>
    <body>
      <div class="watermark">GYMPULSE</div>
      <div class="paid-stamp">PAYÉ</div>

      <div class="header">
        <div>
          <div class="logo-container">
            <div class="logo-icon">
              <img src="${absoluteLogoUrl}" alt="GymPulse Logo" />
            </div>
            <div class="logo-text">${safeGymName}</div>
          </div>
          <div class="company-info">
            ${safeAddress}<br/>
            ${safePhone}<br/>
            ${safeEmail}
          </div>
        </div>
        <div class="invoice-meta">
          <div class="invoice-title">FACTURE</div>
          <div class="invoice-num">${invoiceNumber}</div>
        </div>
      </div>

      <div class="divider"></div>

      <div class="info-grid">
        <div class="info-block">
          <div class="info-label">Facturé à</div>
          <div class="info-value-large">${safeMemberName}</div>
          <div style="color: #64748b; font-size: 12px; margin-top: 6px;">
            Membre Premium<br/>
            Identifiant: MB-${safeMemberName.substring(0,2).toUpperCase()}${Date.now().toString().slice(-4)}
          </div>
        </div>
        <div class="info-block">
          <div class="info-label">Détails du Paiement</div>
          <div class="info-row">
            <span>Date d'émission:</span>
            <span>${safeDate}</span>
          </div>
          <div class="info-row">
            <span>Méthode:</span>
            <span style="color: #10b981; font-weight: 700;">${payment.method === 'cash' ? 'Espèces' : 'Carte bancaire'}</span>
          </div>
          <div class="info-row">
            <span>Statut:</span>
            <span style="color: #10b981; background: #dcfce7; padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: 700;">Confirmé</span>
          </div>
        </div>
      </div>

      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>Description du service</th>
              <th style="text-align: right;">Montant</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <div style="font-weight: 700; color: #0f172a; margin-bottom: 4px;">${safeDescription}</div>
                <div style="font-size: 12px; color: #64748b;">Abonnement à la salle de sport ${safeGymName}</div>
              </td>
              <td class="td-amount">${payment.amount.toLocaleString('fr-DZ')} DA</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="clearfix">
        <div class="summary-box">
          <div class="summary-row">
            <span>Sous-total</span>
            <span>${payment.amount.toLocaleString('fr-DZ')} DA</span>
          </div>
          <div class="summary-row">
            <span>TVA (0%)</span>
            <span>0.00 DA</span>
          </div>
          <div class="summary-total">
            <span>Total Payé</span>
            <span>${payment.amount.toLocaleString('fr-DZ')} DA</span>
          </div>
        </div>
      </div>

      <div class="footer">
        <p>Merci de votre confiance. <span class="footer-highlight">GymPulse</span> - Votre partenaire fitness.</p>
        <p style="margin-top: 6px;">Ce document tient lieu de reçu officiel et est généré électroniquement.</p>
      </div>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  if (!printWindow) return;
  printWindow.document.write(printContent);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => { printWindow.print(); }, 500);
};
