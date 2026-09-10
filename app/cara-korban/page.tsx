// Content ported from the AI Studio prototype's "8 Langkah Mudah
// Pengurusan Korban" workflow section (see components/workflow-steps-section.tsx),
// the same block also shown on the homepage.
import type { Metadata } from 'next';
import { WorkflowStepsSection } from '@/components/workflow-steps-section';

export const metadata: Metadata = {
  title: 'Cara Korban',
  description: '8 langkah mudah pengurusan korban — dari pemilihan ternakan hingga e-Sijil.',
};

export default function CaraKorbanPage() {
  return (
    <div className="py-16">
      <h1 className="sr-only">Cara Korban — Aliran Kerja Digital</h1>
      <WorkflowStepsSection />
    </div>
  );
}
