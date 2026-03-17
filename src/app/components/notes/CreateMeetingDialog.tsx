import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Textarea } from '@/app/components/ui/textarea';
import { useAppStore } from '@/app/hooks/useAppStore';
import { toast } from 'sonner';

interface CreateMeetingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface MeetingFormData {
  title: string;
  description: string;
  meetingDate: string;
  duration: number;
  type: string;
  location: string;
  isVirtual: boolean;
  meetingLink: string;
  attendees: string[];
  attendeeNames: string;
  agenda: string;
}

export function CreateMeetingDialog({ isOpen, onClose, onSuccess }: CreateMeetingDialogProps) {
  const { actions } = useAppStore('meetings');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<MeetingFormData>({
    title: '',
    description: '',
    meetingDate: '',
    duration: 60,
    type: 'Monthly',
    location: '',
    isVirtual: true,
    meetingLink: '',
    attendees: [],
    attendeeNames: '',
    agenda: '',
  });

  const [attendeeInput, setAttendeeInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.meetingDate) {
      toast.error('Please fill in required fields');
      return;
    }

    setLoading(true);
    const result = await actions.createMeeting({
      title: formData.title,
      description: formData.description,
      meetingDate: formData.meetingDate,
      duration: formData.duration,
      type: formData.type,
      status: 'Scheduled',
      location: formData.isVirtual ? null : formData.location,
      isVirtual: formData.isVirtual,
      meetingLink: formData.isVirtual ? formData.meetingLink : null,
      agenda: formData.agenda,
      attendeeNames: formData.attendeeNames,
      teamId: 'product',
      teamName: 'Product',
      createdBy: 'USR-001',
      createdByName: 'Current User',
    });
    setLoading(false);

    if (result.success) {
      toast.success('Meeting created successfully');
      onSuccess();
      handleClose();
    } else {
      toast.error(result.error.message);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      meetingDate: '',
      duration: 60,
      type: 'Monthly',
      location: '',
      isVirtual: true,
      meetingLink: '',
      attendees: [],
      attendeeNames: '',
      agenda: '',
    });
    setAttendeeInput('');
    onClose();
  };

  const handleAddAttendee = () => {
    if (attendeeInput.trim()) {
      const newAttendees = [...(formData.attendees || []), attendeeInput.trim()];
      setFormData({
        ...formData,
        attendees: newAttendees,
        attendeeNames: newAttendees.join(', '),
      });
      setAttendeeInput('');
    }
  };

  const handleRemoveAttendee = (index: number) => {
    const newAttendees = formData.attendees?.filter((_, i) => i !== index) || [];
    setFormData({
      ...formData,
      attendees: newAttendees,
      attendeeNames: newAttendees.join(', '),
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-50 to-white">
          <h2 className="text-2xl font-bold text-gray-900">Create New Meeting</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto">
          {/* Title */}
          <div>
            <Label htmlFor="title" className="required">
              Meeting Title *
            </Label>
            <Input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Monthly Planning Meeting"
              required
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the meeting..."
              rows={3}
            />
          </div>

          {/* Date, Time, Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="meetingDate">Date & Time *</Label>
              <Input
                id="meetingDate"
                type="datetime-local"
                value={formData.meetingDate}
                onChange={(e) => setFormData({ ...formData, meetingDate: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                placeholder="60"
                min="15"
                step="15"
              />
            </div>
          </div>

          {/* Type and Virtual Toggle */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="type">Meeting Type</Label>
              <select
                id="type"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm"
              >
                <option value="Monthly">Monthly</option>
                <option value="Weekly">Weekly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="AdHoc">Ad Hoc</option>
              </select>
            </div>
            <div>
              <Label htmlFor="isVirtual">Format</Label>
              <select
                id="isVirtual"
                value={formData.isVirtual ? 'virtual' : 'in-person'}
                onChange={(e) => setFormData({ ...formData, isVirtual: e.target.value === 'virtual' })}
                className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm"
              >
                <option value="virtual">Virtual</option>
                <option value="in-person">In-Person</option>
              </select>
            </div>
          </div>

          {/* Location or Meeting Link */}
          {formData.isVirtual ? (
            <div>
              <Label htmlFor="meetingLink">Meeting Link</Label>
              <Input
                id="meetingLink"
                type="url"
                value={formData.meetingLink}
                onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                placeholder="https://teams.microsoft.com/..."
              />
            </div>
          ) : (
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., Conference Room A"
              />
            </div>
          )}

          {/* Attendees */}
          <div>
            <Label>Attendees</Label>
            <div className="flex gap-2 mb-2">
              <Input
                type="text"
                value={attendeeInput}
                onChange={(e) => setAttendeeInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAttendee())}
                placeholder="Add attendee name..."
              />
              <Button type="button" onClick={handleAddAttendee} variant="outline">
                Add
              </Button>
            </div>
            {formData.attendees && formData.attendees.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.attendees.map((attendee, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                  >
                    <span>{attendee}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttendee(index)}
                      className="hover:text-blue-900"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Agenda */}
          <div>
            <Label htmlFor="agenda">Agenda</Label>
            <Textarea
              id="agenda"
              value={formData.agenda}
              onChange={(e) => setFormData({ ...formData, agenda: e.target.value })}
              placeholder="1. Review previous action items&#10;2. Discuss Q1 progress&#10;3. Plan next steps"
              rows={4}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Meeting'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}