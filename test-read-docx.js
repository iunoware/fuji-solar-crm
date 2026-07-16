const Pizzip = require("pizzip");
const fs = require("fs");
const path = require("path");

const templatePath = path.join(process.cwd(), "public", "uploads", "templates", "test-template.docx");
const content = fs.readFileSync(templatePath, "binary");
const zip = new Pizzip(content);
const docXml = zip.file("word/document.xml").asText();
console.log("Document XML Content:");
console.log(docXml);
