import React from 'react';
import { PageMeta } from '../../components/ui/PageMeta';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="bg-cream py-14 sm:py-20">
      <PageMeta
        title="Privacy Policy — FasalSapna"
        description="How FasalSapna handles your farm and financial records locally on your device."
      />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <span className="text-xs font-semibold uppercase tracking-wider text-forest">
          PRIVACY & DATA
        </span>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Privacy Policy (Frontend Prototype)
        </h1>

        <div className="mt-8 space-y-6 rounded-xl border border-border bg-white p-6 sm:p-8 text-base leading-relaxed text-ink-secondary">
          <section>
            <h2 className="font-heading text-lg font-bold text-ink">1. Local-Only Storage</h2>
            <p className="mt-2">
              In this frontend-only phase, all information you enter—including your preferred name,
              district, farm plan, Digital Khata expenses, personal goals, buyer offers, and harvest
              records—is stored strictly in your browser&apos;s local storage on your own device.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-bold text-ink">
              2. No Backend Database or Cloud Sync Yet
            </h2>
            <p className="mt-2">
              FasalSapna does not currently transmit your farm or financial records to any remote
              server. No real passwords are stored or collected during this demonstration phase.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-bold text-ink">
              3. Export & Deletion Control
            </h2>
            <p className="mt-2">
              Inside the application&apos;s Settings page, you can export your local records as a
              JSON file or permanently clear your personal data from this device at any time.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
