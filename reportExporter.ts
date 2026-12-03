import reportCss from '../styles/report.css?raw';
import { HealthDataMap, MedicationItem } from '../types/astraOrbit';

interface ExportReportParams {
  crewName: string;
  location: string;
  readinessScore: number;
  communicationDelay: string;
  healthData: HealthDataMap;
  medications: MedicationItem[];
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function exportMedicalReport({
  crewName,
  location,
  readinessScore,
  communicationDelay,
  healthData,
  medications,
}: ExportReportParams): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Popup blocked. Please allow popups to export the medical PDF report.');
    return;
  }

  const safeCrewName = escapeHtml(crewName);
  const safeLocation = escapeHtml(location);
  const safeDelay = escapeHtml(communicationDelay);

  const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>AstraOrbit Medical Summary Report - ${safeCrewName}</title>
        <style>${reportCss}</style>
      </head>
      <body>
        <h1>AstraOrbit Flight Surgeon Medical Summary</h1>
        <div class="subtitle">Crew Member: <strong>${safeCrewName}</strong> | Location: <strong>${safeLocation}</strong> | Timestamp: ${new Date().toLocaleString()}</div>

        <div class="card">
          <h3>Autonomous xEHR Readiness Score: <strong>${readinessScore} / 100</strong></h3>
          <p>Communication Delay: ${safeDelay} | Status: ${readinessScore > 80 ? 'Nominal Mission Status' : 'Attention Required'}</p>
        </div>

        <h3>Current Physiological Indicators</h3>
        <table>
          <thead>
            <tr>
              <th>Indicator Name</th>
              <th>Current Value</th>
              <th>Status</th>
              <th>Drift Trajectory</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(healthData)
              .map(
                ([k, v]) => `
              <tr>
                <td><strong>${k.replace(/([A-Z])/g, ' $1')}</strong></td>
                <td>${v.value} ${v.unit}</td>
                <td class="badge-${v.status}">${v.status.toUpperCase()}</td>
                <td>${v.drift}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <h3 style="margin-top: 24px;">Medication Shelf & RFID Inventory</h3>
        <table>
          <thead>
            <tr>
              <th>Medication Name</th>
              <th>Dosage</th>
              <th>Stock Remaining</th>
              <th>Potency</th>
              <th>Expiry</th>
            </tr>
          </thead>
          <tbody>
            ${medications
              .map(
                (m) => `
              <tr>
                <td><strong>${m.name}</strong> (${m.category})</td>
                <td>${m.dosage}</td>
                <td>${m.stock} / ${m.totalStock} units</td>
                <td>${m.potency}</td>
                <td>${m.expiry}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <div class="footer">
          <p>Generated autonomously by AstraOrbit In-Suit Edge-AI CDSS & Exploration Electronic Health Record (xEHR). Ready for flight surgeon review.</p>
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
