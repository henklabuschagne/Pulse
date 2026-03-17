import { Badge } from '@/app/components/ui/badge';
import { useAppStore } from '@/app/hooks/useAppStore';

interface TeamBadgeProps {
  teamId: string;
  variant?: 'solid' | 'outline' | 'subtle';
  showName?: boolean;
  className?: string;
}

export function TeamBadge({ teamId, variant = 'subtle', showName = true, className = '' }: TeamBadgeProps) {
  const { reads } = useAppStore('teams');
  const team = reads.getTeamById(teamId);
  
  if (!team) {
    return (
      <Badge variant="outline" className={className}>
        Unknown Team
      </Badge>
    );
  }

  const getStyles = () => {
    switch (variant) {
      case 'solid':
        return {
          backgroundColor: team.color,
          color: 'white',
          borderColor: team.color,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          color: team.color,
          borderColor: team.color,
        };
      case 'subtle':
      default:
        return {
          backgroundColor: team.color + '20',
          color: team.color,
          borderColor: team.color + '40',
        };
    }
  };

  return (
    <Badge 
      variant="outline" 
      className={className}
      style={getStyles()}
    >
      {showName ? team.name : team.id}
    </Badge>
  );
}

interface TeamColorIndicatorProps {
  teamId: string;
  size?: 'sm' | 'md' | 'lg';
}

export function TeamColorIndicator({ teamId, size = 'md' }: TeamColorIndicatorProps) {
  const { reads } = useAppStore('teams');
  const team = reads.getTeamById(teamId);
  
  if (!team) return null;

  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  return (
    <div
      className={`${sizeClasses[size]} rounded-full`}
      style={{ backgroundColor: team.color }}
      title={team.name}
    />
  );
}
