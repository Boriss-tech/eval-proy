const fs = require('fs');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

async function createTemplate() {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 size
  const form = pdfDoc.getForm();

  // Colors
  const darkBlue = rgb(65 / 255, 84 / 255, 120 / 255);
  const lightBlue = rgb(218 / 255, 226 / 255, 243 / 255);
  const white = rgb(1, 1, 1);
  const textDark = rgb(40 / 255, 50 / 255, 80 / 255);

  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // 1. Header
  page.drawRectangle({
    x: 0,
    y: 841.89 - 100,
    width: 595.28,
    height: 100,
    color: darkBlue,
  });

  page.drawText('CRUISE PRO', {
    x: 180,
    y: 841.89 - 50,
    size: 28,
    font: helveticaBold,
    color: white,
  });
  page.drawText('COLEGIO VALPARAISO', {
    x: 180,
    y: 841.89 - 75,
    size: 16,
    font: helvetica,
    color: white,
  });

  // Logo placeholder
  page.drawCircle({
    x: 500,
    y: 841.89 - 50,
    size: 35,
    color: darkBlue,
    borderWidth: 2,
    borderColor: white,
  });
  page.drawText('C', {
    x: 485,
    y: 841.89 - 65,
    size: 40,
    font: helveticaBold,
    color: white,
  });

  // Title
  page.drawText('Boletín de Calificaciones', {
    x: 150,
    y: 841.89 - 150,
    size: 22,
    font: helveticaBold,
    color: textDark,
  });

  // 2. Info Block
  page.drawRectangle({
    x: 40,
    y: 841.89 - 260,
    width: 515,
    height: 90,
    color: lightBlue,
  });

  const infoLabels = ['Alumno/a', 'Profesor/a', 'Curso'];
  infoLabels.forEach((label, i) => {
    page.drawText(label, {
      x: 60,
      y: 841.89 - 195 - (i * 25),
      size: 11,
      font: helvetica,
      color: textDark,
    });
  });
  page.drawText('Año', { x: 350, y: 841.89 - 245, size: 11, font: helvetica, color: textDark });

  // Fields for Info
  const createTextField = (name, x, y, width, height) => {
    page.drawRectangle({ x, y, width, height, color: white });
    const field = form.createTextField(name);
    field.addToPage(page, { x, y, width, height, font: helveticaBold, textColor: rgb(0,0,0) });
  };

  createTextField('nombre_alumno', 150, 841.89 - 200, 380, 20);
  createTextField('nombre_profesor', 150, 841.89 - 225, 380, 20);
  createTextField('curso', 150, 841.89 - 250, 180, 20);
  createTextField('ano', 380, 841.89 - 250, 150, 20);

  // 3. Calificaciones Block
  page.drawText('Calificaciones', {
    x: 230,
    y: 841.89 - 300,
    size: 16,
    font: helveticaBold,
    color: textDark,
  });

  page.drawRectangle({
    x: 40,
    y: 841.89 - 460,
    width: 515,
    height: 140,
    color: lightBlue,
  });

  page.drawText('Final', { x: 345, y: 841.89 - 340, size: 10, font: helvetica, color: textDark });

  const subjects = ['Matematicas', 'Lenguaje', 'Historia'];
  subjects.forEach((subj, i) => {
    const startY = 841.89 - 370 - (i * 35);
    page.drawText(subj, { x: 50, y: startY + 5, size: 11, font: helveticaBold, color: textDark });
    
    // Notes 1-5
    for(let j=1; j<=5; j++) {
      createTextField(`${subj.toLowerCase()}_n${j}`, 120 + (j-1)*45, startY, 35, 20);
    }
    // Final Note
    createTextField(`${subj.toLowerCase()}_nf`, 345, startY, 35, 20);
  });

  // Grading System Info
  page.drawRectangle({ x: 390, y: 841.89 - 440, width: 155, height: 100, color: rgb(180/255, 190/255, 220/255) });
  page.drawText('Sistema de Calificación', { x: 400, y: 841.89 - 365, size: 10, font: helveticaBold, color: textDark });
  page.drawText('APROBADO  7,0 - 4,0', { x: 405, y: 841.89 - 395, size: 10, font: helveticaBold, color: textDark });
  page.drawText('REPROBADO  3,9 - 1,0', { x: 405, y: 841.89 - 425, size: 10, font: helveticaBold, color: textDark });

  // 4. Observaciones Block
  page.drawText('Observaciones', { x: 230, y: 841.89 - 500, size: 16, font: helveticaBold, color: textDark });
  page.drawRectangle({ x: 40, y: 841.89 - 740, width: 515, height: 220, color: lightBlue });
  
  createTextField('observaciones', 50, 841.89 - 730, 495, 200);

  // 5. Footer
  page.drawRectangle({ x: 0, y: 0, width: 595.28, height: 50, color: darkBlue });
  page.drawText('administracion@cruise.com  |  Calle Independencia 1786, Valparaiso  |  (+569) 59061666', {
    x: 60,
    y: 20,
    size: 10,
    font: helvetica,
    color: white,
  });

  // Save the PDF
  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync('public/templates/notas.pdf', pdfBytes);
  console.log('Template created successfully at public/templates/notas.pdf');
}

createTemplate().catch(console.error);
