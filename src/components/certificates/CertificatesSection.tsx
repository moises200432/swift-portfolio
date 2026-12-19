import { certificates } from "@/data/certificates";
import CertificateCard from "./CertificateCard";
import CertificateQuickView from "./CertificateQuickView";
import { Download } from "lucide-react";
import "./certificates.css";

export default function CertificatesSection() {
  return (
    <section className="certs-section" id="certificados">
      {/* Featured documents section */}
      <div className="cert-featured-section">
        <div className="cert-featured-section-head">
          <span className="certs-eyebrow">Selección principal</span>
          <h2 className="cert-featured-section-title">Documentos destacados</h2>
        </div>

        <article className="cert-featured">
          <div className="cert-featured-head">
            <div>
              <span className="cert-featured-label">Documento destacado</span>
              <h3>Bachiller Técnico – Diseño y Desarrollo de Software</h3>
              <p>TECSUP N° 1 · Septiembre 2026</p>
            </div>
            <a
              className="cert-featured-download"
              href="/assets/bachiller-tecsup-josue-rojas.pdf"
              download="ROJAS-ROJAS-JOSUE-MOISES.pdf"
            >
              <Download size={18} />
              Descargar PDF
            </a>
          </div>
          <div className="cert-featured-pages">
            <img
              src="/assets/bachiller-tecsup-josue-rojas-pagina-1.jpg"
              alt="Página 1 horizontal del Bachiller Técnico de Josue Moises Rojas Rojas"
            />
            <img
              src="/assets/bachiller-tecsup-josue-rojas-pagina-2.jpg"
              alt="Página 2 horizontal del Bachiller Técnico de Josue Moises Rojas Rojas"
            />
          </div>
        </article>
      </div>

      {/* Header */}
      <div className="certs-header">
        <span className="certs-eyebrow">Formación & Logros</span>
        <h2 className="certs-title">
          Certificados &amp; <br />
          <span className="certs-title-accent">Constancias</span>
        </h2>
        <p className="certs-subtitle">
          Documentos que respaldan mi formación técnica y experiencia profesional.
        </p>
      </div>

      <CertificateQuickView certificates={certificates} />

      {/* Grid */}
      <div className="certs-grid">
        {certificates.map((cert, i) => (
          <CertificateCard key={cert.id} cert={cert} index={i} />
        ))}
      </div>
    </section>
  );
}
