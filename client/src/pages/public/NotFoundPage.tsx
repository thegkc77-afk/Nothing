import React from 'react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../../components/ui/PageMeta';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-cream px-4 py-20 text-center">
      <PageMeta title="Page Not Found — FasalSapna" />
      <p className="text-xs font-semibold uppercase tracking-wider text-forest">404</p>
      <h1 className="mt-2 font-heading text-3xl font-bold text-ink sm:text-4xl">
        This page could not be found
      </h1>
      <p className="mt-3 max-w-md text-base text-ink-secondary">
        The link you followed may be broken or the page may have moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex min-h-[48px] items-center rounded-md bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-deep"
      >
        Return to Home
      </Link>
    </div>
  );
};
