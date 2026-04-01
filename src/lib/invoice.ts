// jsPDF is not installed - use browser print API for simple invoices
export const generateInvoicePDF = (payment: {
  memberName: string;
  date: string;
  amount: number;
  method: string;
  description: string;
}) => {
  const printContent = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8" />
      <title>Facture - GymPulse</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Helvetica Neue', Arial, sans-serif; background: #fff; color: #1a1a1a; padding: 40px; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; border-bottom: 2px solid #10b981; padding-bottom: 24px; }
        .logo { font-size: 28px; font-weight: 800; color: #10b981; letter-spacing: -1px; }
        .logo span { color: #1a1a1a; }
        .invoice-label { font-size: 13px; color: #666; text-transform: uppercase; letter-spacing: 1px; }
        .invoice-num { font-size: 20px; font-weight: 700; margin-top: 4px; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 40px; }
        .info-block h3 { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #888; margin-bottom: 8px; }
        .info-block p { font-size: 15px; font-weight: 500; line-height: 1.6; }
        .table { width: 100%; border-collapse: collapse; margin-bottom: 32px; }
        .table th { background: #f0fdf4; padding: 12px 16px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #16a34a; border-bottom: 1px solid #d1fae5; }
        .table td { padding: 16px; border-bottom: 1px solid #f0f0f0; font-size: 14px; }
        .table tr:last-child td { border-bottom: none; }
        .total-row { background: #f0fdf4; font-weight: 700; font-size: 16px; }
        .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; background: #dcfce7; color: #16a34a; }
        .footer { text-align: center; font-size: 12px; color: #aaa; margin-top: 48px; padding-top: 24px; border-top: 1px solid #eee; }
        @media print { body { padding: 20px; } }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="logo">Gym<span>Pulse</span></div>
          <p style="font-size:13px; color:#666; margin-top:4px;">Gestion de salle de sport</p>
        </div>
        <div style="text-align:right">
          <div class="invoice-label">Facture</div>
          <div class="invoice-num">#GP-${Date.now().toString().slice(-6)}</div>
          <p style="font-size:13px; color:#666; margin-top:6px;">${new Date().toLocaleDateString('fr-DZ', { year:'numeric', month:'long', day:'numeric' })}</p>
        </div>
      </div>
      <div class="info-grid">
        <div class="info-block">
          <h3>Facturé à</h3>
          <p>${payment.memberName}</p>
        </div>
        <div class="info-block">
          <h3>Date de paiement</h3>
          <p>${payment.date}</p>
          <p style="margin-top:6px"><span class="badge">${payment.method === 'cash' ? 'Espèces' : 'Carte bancaire'}</span></p>
        </div>
      </div>
      <table class="table">
        <thead>
          <tr>
            <th>Description</th>
            <th>Montant</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${payment.description}</td>
            <td><strong>${payment.amount.toLocaleString('fr-DZ')} DA</strong></td>
          </tr>
          <tr class="total-row">
            <td>Total</td>
            <td>${payment.amount.toLocaleString('fr-DZ')} DA</td>
          </tr>
        </tbody>
      </table>
      <div class="footer">
        <p>Merci pour votre confiance — GymPulse · Gestion de salle de sport</p>
        <p style="margin-top:6px">Ce document tient lieu de reçu officiel</p>
      </div>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  if (!printWindow) return;
  printWindow.document.write(printContent);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => { printWindow.print(); }, 300);
};
