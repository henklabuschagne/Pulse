import { useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/app/components/ui/popover';
import {
  Users, Shield, Code, HeadphonesIcon, BarChart3, Briefcase,
  Settings, Zap, Target, Megaphone, TrendingUp, Building2,
  Monitor, Database, Globe, Lock, Lightbulb, Rocket,
  Layers, PieChart, DollarSign, BookOpen, Wrench, Package,
  Search, Star, Heart, Flag, Award, Compass,
  Activity, Cpu, Cloud, Palette, Truck, MapPin,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Users, Shield, Code, HeadphonesIcon, BarChart3, Briefcase,
  Settings, Zap, Target, Megaphone, TrendingUp, Building2,
  Monitor, Database, Globe, Lock, Lightbulb, Rocket,
  Layers, PieChart, DollarSign, BookOpen, Wrench, Package,
  Search, Star, Heart, Flag, Award, Compass,
  Activity, Cpu, Cloud, Palette, Truck, MapPin,
};

export function getIconComponent(name: string): LucideIcon {
  return ICON_MAP[name] || Users;
}

interface IconPickerProps {
  value: string;
  onChange: (iconName: string) => void;
}

export function IconPicker({ value, onChange }: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const SelectedIcon = getIconComponent(value);

  const filteredIcons = Object.entries(ICON_MAP).filter(([name]) =>
    name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-start gap-2">
          <SelectedIcon className="h-4 w-4" />
          <span className="flex-1 text-left">{value || 'Select icon'}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-3" align="start">
        <Input
          placeholder="Search icons..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-3"
        />
        <div className="grid grid-cols-6 gap-1 max-h-48 overflow-y-auto">
          {filteredIcons.map(([name, Icon]) => (
            <Button
              key={name}
              variant={value === name ? 'default' : 'ghost'}
              size="sm"
              className="h-9 w-9 p-0"
              title={name}
              onClick={() => {
                onChange(name);
                setOpen(false);
                setSearch('');
              }}
            >
              <Icon className="h-4 w-4" />
            </Button>
          ))}
          {filteredIcons.length === 0 && (
            <p className="col-span-6 text-xs text-muted-foreground text-center py-3">No icons found</p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}