import { useAppStore } from '@/app/hooks/useAppStore';
import { TeamColorIndicator } from './TeamBadge';

interface TeamSelectorProps {
  value: string;
  onChange: (teamId: string) => void;
  label?: string;
  required?: boolean;
  className?: string;
}

export function TeamSelector({ value, onChange, label = 'Team', required = false, className = '' }: TeamSelectorProps) {
  const { teams } = useAppStore('teams');

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none pr-10"
          style={{
            paddingLeft: value ? '36px' : '12px',
          }}
        >
          <option value="">Select a team...</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
        {value && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <TeamColorIndicator teamId={value} size="md" />
          </div>
        )}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
}
