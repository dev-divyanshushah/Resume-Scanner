import React, { useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ScannerWorkspace from './components/ScannerWorkspace';
import ResultsShowcase from './components/ResultsShowcase';
import ProcessStrip from './components/ProcessStrip';
import Footer from './components/Footer';
import {
  createSampleResumeFiles,
  DEFAULT_REQUIRED_SKILLS,
} from './data/sampleResumes';
import { runLocalFallbackScan } from './utils/clientFallback';

export default function App() {
  const [skills, setSkills] = useState(DEFAULT_REQUIRED_SKILLS);
  const [files, setFiles] = useState([]);
  const [roleTitle, setRoleTitle] = useState('Senior Full-Stack Engineer');
  const [minExperience, setMinExperience] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState('');
  const [error, setError] = useState('');
  const [engineMode, setEngineMode] = useState('');

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const scanFiles = async (targetFiles, targetSkills) => {
    if (!targetFiles.length || !targetSkills.length) return;
    setError('');
    setIsScanning(true);
    setScanStep('Extracting resume text...');

    const formData = new FormData();
    targetFiles.forEach((file) => formData.append('files', file));
    formData.append('required_skills', JSON.stringify(targetSkills));

    try {
      const stepTimer = setTimeout(() => {
        setScanStep('Normalizing skills & computing weighted scores...');
      }, 350);

      const response = await fetch('/api/scan', {
        method: 'POST',
        body: formData,
      });

      clearTimeout(stepTimer);

      if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw new Error(detail.detail || `Server returned ${response.status}`);
      }

      const data = await response.json();
      setCandidates(applyExperienceFilter(data));
      setEngineMode('FastAPI NLP Engine');
      setTimeout(() => scrollToSection('shortlist'), 120);
    } catch (err) {
      // Graceful fallback when FastAPI backend is not running locally
      const allTextResumes = targetFiles.every((f) =>
        f.name.toLowerCase().endsWith('.txt')
      );
      if (allTextResumes) {
        const fallbackResults = await runLocalFallbackScan(
          targetFiles,
          targetSkills
        );
        setCandidates(applyExperienceFilter(fallbackResults));
        setEngineMode('Local Demo Engine (FastAPI offline)');
        setTimeout(() => scrollToSection('shortlist'), 120);
      } else {
        setError(
          err?.message ||
            'Could not reach FastAPI backend at /api/scan. Start the backend to parse PDF/DOCX files.'
        );
      }
    } finally {
      setIsScanning(false);
      setScanStep('');
    }
  };

  const applyExperienceFilter = (list) => {
    const minExp = parseFloat(minExperience);
    if (Number.isNaN(minExp) || minExp <= 0) return list;
    return list.filter((c) => c.total_experience_years >= minExp);
  };

  const handleLoadSamples = async () => {
    const sampleFiles = createSampleResumeFiles();
    setFiles(sampleFiles);
    setSkills(DEFAULT_REQUIRED_SKILLS);
    await scanFiles(sampleFiles, DEFAULT_REQUIRED_SKILLS);
  };

  return (
    <div className="min-h-screen bg-alabaster text-obsidian">
      <Navbar onScrollToScanner={() => scrollToSection('scanner')} />

      <main>
        <HeroSection
          onScrollToScanner={() => scrollToSection('scanner')}
          onLoadDemo={handleLoadSamples}
        />

        <ScannerWorkspace
          skills={skills}
          setSkills={setSkills}
          files={files}
          setFiles={setFiles}
          roleTitle={roleTitle}
          setRoleTitle={setRoleTitle}
          minExperience={minExperience}
          setMinExperience={setMinExperience}
          isScanning={isScanning}
          scanStep={scanStep}
          error={error}
          onAnalyze={() => scanFiles(files, skills)}
          onLoadSamples={handleLoadSamples}
        />

        <ResultsShowcase
          candidates={candidates}
          roleTitle={roleTitle}
          engineMode={engineMode}
          isScanning={isScanning}
        />

        <ProcessStrip />
      </main>

      <Footer />
    </div>
  );
}
