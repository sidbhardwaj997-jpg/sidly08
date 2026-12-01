import {
  CheckCircle2,
  Clock,
  FileCheck2,
  Inbox,
  MessageSquareText,
  XCircle,
} from 'lucide-react';
import { PipelineStage } from '../types/recruiting';

interface StageIndicatorProps {
  stage: PipelineStage;
}

const STAGE_STYLES: Record<
  PipelineStage,
  { textClass: string; bgClass: string; Icon: typeof Inbox }
> = {
  Applied: {
    textClass: 'text-slate-700',
    bgClass: 'bg-slate-100',
    Icon: Inbox,
  },
  Screened: {
    textClass: 'text-[#0A2540]',
    bgClass: 'bg-sky-50',
    Icon: Clock,
  },
  Interview: {
    textClass: 'text-amber-800',
    bgClass: 'bg-amber-50',
    Icon: MessageSquareText,
  },
  Offered: {
    textClass: 'text-[#0D7A7B]',
    bgClass: 'bg-teal-50',
    Icon: FileCheck2,
  },
  Hired: {
    textClass: 'text-emerald-800',
    bgClass: 'bg-emerald-50',
    Icon: CheckCircle2,
  },
  Rejected: {
    textClass: 'text-rose-800',
    bgClass: 'bg-rose-50',
    Icon: XCircle,
  },
};

export function StageIndicator({ stage }: StageIndicatorProps) {
  const { textClass, bgClass, Icon } = STAGE_STYLES[stage];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${bgClass} ${textClass}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{stage}</span>
    </span>
  );
}
