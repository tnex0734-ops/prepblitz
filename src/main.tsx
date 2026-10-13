import { createRoot } from "react-dom/client";
import { pdfjs } from "react-pdf";
import App from "./App.tsx";
import "./index.css";

// Load the existing font families without asking the CSS compiler to fetch a URL.
const fonts = document.createElement("link");
fonts.rel = "stylesheet";
fonts.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Outfit:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&family=Bitcount+Prop+Single:wght@400;700;900&display=swap";
document.head.appendChild(fonts);

// Configure pdfjs worker globally (must be done once, outside any component)
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
