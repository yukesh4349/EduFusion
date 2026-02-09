const PDFDocument = require('pdfkit');
const { Document, Packer, Paragraph, HeadingLevel, TextRun, AlignmentType } = require('docx');

// Generate DOCX from structured content
exports.generateDOCX = async (req, res) => {
    try {
        const { content } = req.body;

        if (!content || !content.sections) {
            return res.status(400).json({ error: 'Invalid content structure' });
        }

        // Create document sections
        const docSections = [];

        // Add title
        if (content.title) {
            docSections.push(
                new Paragraph({
                    text: content.title,
                    heading: HeadingLevel.HEADING_1,
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 400 }
                })
            );
        }

        // Add content sections
        content.sections.forEach(section => {
            // Add section heading
            if (section.heading) {
                const headingLevel = section.level === 3 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3;
                docSections.push(
                    new Paragraph({
                        text: section.heading,
                        heading: headingLevel,
                        spacing: { before: 300, after: 200 }
                    })
                );
            }

            // Add paragraphs
            if (section.paragraphs && section.paragraphs.length > 0) {
                section.paragraphs.forEach(para => {
                    docSections.push(
                        new Paragraph({
                            children: [new TextRun(para)],
                            spacing: { after: 200 }
                        })
                    );
                });
            }

            // Add lists
            if (section.lists && section.lists.length > 0) {
                section.lists.forEach(list => {
                    list.items.forEach(item => {
                        docSections.push(
                            new Paragraph({
                                text: `• ${item}`,
                                spacing: { after: 100 },
                                indent: { left: 720 }
                            })
                        );
                    });
                });
            }
        });

        // Create the document
        const doc = new Document({
            sections: [{
                properties: {},
                children: docSections
            }]
        });

        // Generate buffer
        const buffer = await Packer.toBuffer(doc);

        // Set headers and send
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        res.setHeader('Content-Disposition', 'attachment; filename=document.docx');
        res.send(buffer);

    } catch (err) {
        console.error('DOCX Generation Error:', err);
        res.status(500).json({ error: 'Failed to generate Word document' });
    }
};

// Generate PDF from structured content
exports.generatePDF = async (req, res) => {
    try {
        const { content } = req.body;

        if (!content || !content.sections) {
            return res.status(400).json({ error: 'Invalid content structure' });
        }

        const doc = new PDFDocument({
            margins: { top: 50, bottom: 50, left: 50, right: 50 }
        });

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=document.pdf');

        // Pipe PDF to response
        doc.pipe(res);

        // Add title
        if (content.title) {
            doc.fontSize(24)
                .fillColor('#3b82f6')
                .text(content.title, { align: 'center' })
                .moveDown(2);
        }

        // Add content sections
        content.sections.forEach(section => {
            // Add section heading
            if (section.heading) {
                const fontSize = section.level === 3 ? 18 : 16;
                doc.fontSize(fontSize)
                    .fillColor('#9b59ff')
                    .text(section.heading)
                    .moveDown(0.5);
            }

            // Add paragraphs
            if (section.paragraphs && section.paragraphs.length > 0) {
                section.paragraphs.forEach(para => {
                    doc.fontSize(12)
                        .fillColor('#d1d5db')
                        .text(para, { align: 'justify' })
                        .moveDown(0.5);
                });
            }

            // Add lists
            if (section.lists && section.lists.length > 0) {
                section.lists.forEach(list => {
                    list.items.forEach(item => {
                        doc.fontSize(12)
                            .fillColor('#d1d5db')
                            .list([item], { indent: 20 });
                    });
                    doc.moveDown(0.5);
                });
            }

            doc.moveDown(1);
        });

        // Finalize PDF
        doc.end();

    } catch (err) {
        console.error('PDF Generation Error:', err);
        res.status(500).json({ error: 'Failed to generate PDF' });
    }
};
