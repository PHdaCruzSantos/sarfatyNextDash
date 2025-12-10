import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import type { Layout } from 'react-grid-layout';

import type { Machine } from '../types';

export const generatePdfReport = async (title: string, layout: Layout[], machines: Machine[]) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 10;
  
  doc.setFontSize(20);
  doc.text(title, margin, 20);
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, margin, 26);

  let currentY = 35;
  doc.setFontSize(12);
  doc.text('Machines:', margin, currentY);
  currentY += 6;
  
  doc.setFontSize(10);
  machines.forEach(m => {
     doc.text(`- ${m.name} (ID: ${m.id})`, margin + 5, currentY);
     currentY += 5;
  });
  
  currentY += 5; 

  const sortedLayout = [...layout].sort((a, b) => a.y - b.y || a.x - b.x);

  for (const item of sortedLayout) {
    const element = document.getElementById(`widget-${item.i}`);
    
    if (element) {
      try {
        const canvas = await html2canvas(element, {
           scale: 2, 
           useCORS: true,
           logging: false,
           backgroundColor: '#ffffff'
        });

        const imgData = canvas.toDataURL('image/png');
        const imgWidth = pageWidth - (margin * 2);
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        if (currentY + imgHeight > pageHeight - margin) {
           doc.addPage();
           currentY = margin;
        }

        doc.addImage(imgData, 'PNG', margin, currentY, imgWidth, imgHeight);
        currentY += imgHeight + 10; 

      } catch (error) {
        console.error(`Failed to capture widget ${item.i}`, error);
      }
    }
  }

  doc.save(`${title.replace(/\s+/g, '_').toLowerCase()}.pdf`);
};
