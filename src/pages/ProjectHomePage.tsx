import { ArrowUpRight, Compass, NotebookPen, ScanText, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';
import './project-home.css';

export function ProjectHomePage() {
  return (
    <div className="project-home">
      <header className="project-header project-container">
        <div className="project-brand">
          <img src={logo} alt="" width="44" height="44" />
          <span>PathFinder</span>
        </div>
        <Link className="project-admin-link" to="/login">
          Masuk Admin <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </header>

      <main className="project-container">
        <section className="project-hero" aria-labelledby="project-title">
          <div className="project-intro">
            <p className="project-context">Proyek Tugas Akhir PBL</p>
            <h1 id="project-title">Temukan magang dari pengalamanmu.</h1>
            <p className="project-description">
              PathFinder membantu mahasiswa menemukan lowongan magang yang sesuai dengan
              keterampilan mereka. Ceritakan pengalaman kuliah, proyek, atau belajar mandiri.
              AI mengenali keterampilan dari ceritamu dan mencocokkannya dengan lowongan magang.
            </p>
          </div>

          <figure className="project-preview">
            <div className="project-phone">
              <div className="project-phone-screen">
                <Smartphone size={30} strokeWidth={1.5} aria-hidden="true" />
                <span>disini gambar</span>
              </div>
            </div>
            <figcaption>Aplikasi mobile PathFinder</figcaption>
          </figure>
        </section>

        <section className="project-flow" aria-labelledby="project-flow-title">
          <h2 id="project-flow-title">Cara kerja PathFinder</h2>
          <ol className="project-steps">
            <li>
              <NotebookPen size={24} aria-hidden="true" />
              <h3>Ceritakan dirimu</h3>
              <p>Tulis pengalaman yang menunjukkan apa yang pernah kamu pelajari dan kerjakan.</p>
            </li>
            <li>
              <ScanText size={24} aria-hidden="true" />
              <h3>Kenali keterampilanmu</h3>
              <p>Lihat keterampilan yang terdeteksi dan kemampuan yang masih bisa dikembangkan.</p>
            </li>
            <li>
              <Compass size={24} aria-hidden="true" />
              <h3>Temukan magang</h3>
              <p>Jelajahi rekomendasi lowongan dan lihat tingkat kecocokannya sebelum melamar.</p>
            </li>
          </ol>
        </section>
      </main>
    </div>
  );
}
