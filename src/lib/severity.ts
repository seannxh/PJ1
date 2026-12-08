import { AlertOctagon, AlertTriangle, Info } from 'lucide-react'
import type { Severity } from '../types'

export const severityStyle: Record<Severity, { label: string; className: string; icon: typeof Info }> = {
  error: { label: 'Error', className: 'text-danger bg-danger/10', icon: AlertOctagon },
  warning: { label: 'Warning', className: 'text-warn bg-warn/10', icon: AlertTriangle },
  suggestion: { label: 'Suggestion', className: 'text-info bg-info/10', icon: Info },
}
