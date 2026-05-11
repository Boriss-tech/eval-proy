const fs = require('fs');
const { PDFDocument } = require('pdf-lib');

async function checkPdf() {
  try {
    const pdfBytes = fs.readFileSync('public/templates/notas.pdf');
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const form = pdfDoc.getForm();
    const fields = form.getFields();
    
    console.log("Found fields:", fields.length);
    fields.forEach(field => {
      const type = field.constructor.name;
      const name = field.getName();
      console.log(`${type}: ${name}`);
    });
  } catch (error) {
    console.error("Error reading PDF:", error);
  }
}

checkPdf();
