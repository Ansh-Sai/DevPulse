import React from 'react';
import type { MonitorStatus } from '../../types';
import { getStatusLabel } from '../../utils/formatters';
import { Badge } from '../ui/Badge';

interface MonitorStatusBadgeProps {
  status: MonitorStatus;
}

export const MonitorStatusBadge: React.FC<MonitorStatusBadgeProps> = ({ status }) => {
  const variant =
    status === 'operational'
      ? 'emerald'
      : status === 'degraded'
      ? 'amber'
      : status === 'down'
      ? 'red'
      : 'slate';

  return (
    <Badge
      variant={variant}
      dot
      pulse={status === 'down' || status === 'operational'}
    >
      {getStatusLabel(status)}
    </Badge>
  );
};
