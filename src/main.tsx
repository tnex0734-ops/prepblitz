import { createRoot } from "react-dom/client";
import { pdfjs } from "react-pdf";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import App from "./App.tsx";
import "./index.css";

// Load the existing font families without asking the CSS compiler to fetch a URL.
const fonts = document.createElement("link");
fonts.rel = "stylesheet";
fonts.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Outfit:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&family=Bitcount+Prop+Single:wght@400;700;900&display=swap";
document.head.appendChild(fonts);

// Configure pdfjs worker locally so PDFs render reliably online and offline.
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
