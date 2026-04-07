'use client';

import dynamic from 'next/dynamic';

const IncidentReportClient = dynamic(() => import('./components/IncidentReportClient'), { ssr: false });

export default function IncidentReportPage() {
  return <IncidentReportClient />;
}
