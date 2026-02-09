const PDFDocument = require('pdfkit');
const { Document, Packer, Paragraph, TextRun, HeadingLevel } = require('docx');

exports.generateSyllabusPDF = (data) => {
    const doc = new PDFDocument();

    // Title
    doc.fontSize(25).text(data.topic, { align: 'center' });
    doc.fontSize(12).text(`Target Level: ${data.level}`, { align: 'center' });
    doc.moveDown();

    // Content
    if (data.syllabus && Array.isArray(data.syllabus)) {
        data.syllabus.forEach(unit => {
            doc.fontSize(18).text(unit.title);
            doc.fontSize(12).text(unit.description || '');

            if (unit.chapters) {
                unit.chapters.forEach(chap => {
                    doc.fontSize(14).text(`- ${chap}`, { indent: 20 });
                });
            }
            doc.moveDown();
        });
    } else {
        // Fallback if syllabus is just text
        doc.fontSize(12).text(JSON.stringify(data.syllabus, null, 2));
    }

    doc.end();
    return doc;
};

exports.generateSyllabusDOCX = async (data) => {
    const children = [
        new Paragraph({
            text: data.topic,
            heading: HeadingLevel.TITLE,
            alignment: "center"
        }),
        new Paragraph({
            text: `Target Level: ${data.level}`,
            alignment: "center"
        }),
        new Paragraph({ text: "" }) // Spacer
    ];

    if (data.syllabus && Array.isArray(data.syllabus)) {
        data.syllabus.forEach(unit => {
            children.push(new Paragraph({
                text: unit.title,
                heading: HeadingLevel.HEADING_1
            }));
            if (unit.description) {
                children.push(new Paragraph({
                    text: unit.description
                }));
            }
            if (unit.chapters) {
                unit.chapters.forEach(chap => {
                    children.push(new Paragraph({
                        text: `• ${chap}`,
                        bullet: { level: 0 }
                    }));
                });
            }
            children.push(new Paragraph({ text: "" }));
        });
    }

    const doc = new Document({
        sections: [{
            properties: {},
            children: children,
        }],
    });

    return await Packer.toBuffer(doc);
};
