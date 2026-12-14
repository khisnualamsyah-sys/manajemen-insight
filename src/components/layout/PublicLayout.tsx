import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { SubmissionModal } from '../features/SubmissionModal';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function PublicLayout() {
  const [submitOpen, setSubmitOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#202833]">
      <Navbar onOpenSubmit={() => setSubmitOpen(true)} />
      <main className="flex-1">
        <Outlet context={{ openSubmitModal: () => setSubmitOpen(true) }} />
      </main>
      <Footer onOpenSubmit={() => setSubmitOpen(true)} />
      <SubmissionModal open={submitOpen} onClose={() => setSubmitOpen(false)} />
    </div>
  );
}