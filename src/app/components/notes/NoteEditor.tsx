import React, { useState } from 'react';
import { Sparkles, Save, X, FileText, AlertCircle } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Textarea } from '@/app/components/ui/textarea';
import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { useAppStore } from '@/app/hooks/useAppStore';
import type { Note } from '@/app/lib/appStore';
import { toast } from 'sonner';

interface NoteEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  meetingId?: string;
  existingNote?: Note;
}

interface NoteFormData {
  title: string;
  content: string;
  type: string;
  tags: string[];
  isPrivate: boolean;
}

export function NoteEditor({ isOpen, onClose, onSuccess, meetingId, existingNote }: NoteEditorProps) {
  const { actions } = useAppStore('notes');
  const [loading, setLoading] = useState(false);
  const [aiProcessing, setAiProcessing] = useState(false);
  const [formData, setFormData] = useState<NoteFormData>({
    title: existingNote?.title || '',
    content: existingNote?.content || '',
    type: existingNote?.type || 'General',
    tags: existingNote?.tags ? existingNote.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    isPrivate: false,
  });

  const [aiSuggestions, setAiSuggestions] = useState<{
    summary?: string;
    keyPoints?: string[];
  }>({});

  const [tagInput, setTagInput] = useState('');

  const handleAIEnhance = async () => {
    if (!formData.content.trim()) {
      toast.error('Please enter some content first');
      return;
    }

    setAiProcessing(true);
    toast.info('AI is analyzing your notes...');

    const result = await actions.enhanceNote(
      existingNote?.noteId || 'temp',
      formData.content,
    );

    if (result.success) {
      setAiSuggestions({
        summary: result.data.summary,
        keyPoints: result.data.keyPoints,
      });
      toast.success('AI analysis complete! Review the suggestions below.');
    } else {
      toast.error(result.error.message);
    }
    setAiProcessing(false);
  };

  const handleExtractActions = async () => {
    if (!formData.content.trim()) {
      toast.error('Please enter some content first');
      return;
    }

    setAiProcessing(true);
    toast.info('AI is extracting action points...');

    const result = await actions.extractActions(existingNote?.noteId || 'temp');

    if (result.success) {
      toast.success(`Found ${result.data.length} action points! Check the Action Points section.`);
      console.log('Extracted action points:', result.data);
    } else {
      toast.error(result.error.message);
    }
    setAiProcessing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.content) {
      toast.error('Please fill in required fields');
      return;
    }

    setLoading(true);
    
    if (existingNote) {
      const result = await actions.updateNote(existingNote.id, {
        title: formData.title,
        content: formData.content,
        type: formData.type,
        tags: formData.tags.join(', '),
      });
      
      if (result.success) {
        toast.success('Note updated successfully');
        onSuccess();
        handleClose();
      } else {
        toast.error(result.error.message);
      }
    } else {
      const result = await actions.createNote({
        meetingId: meetingId || null,
        title: formData.title,
        content: formData.content,
        type: formData.type,
        tags: formData.tags.join(', '),
        createdBy: 'USR-001',
        createdByName: 'Current User',
        isAiEnhanced: false,
        aiSummary: aiSuggestions.summary || null,
      });
      
      if (result.success) {
        toast.success('Note created successfully');
        onSuccess();
        handleClose();
      } else {
        toast.error(result.error.message);
      }
    }
    setLoading(false);
  };

  const handleClose = () => {
    setFormData({
      title: '',
      content: '',
      type: 'General',
      tags: [],
      isPrivate: false,
    });
    setAiSuggestions({});
    setTagInput('');
    onClose();
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...(formData.tags || []), tagInput.trim()],
      });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter(t => t !== tag) || [],
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-green-50 to-white">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {existingNote ? 'Edit Note' : 'Create New Note'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Use AI to enhance your notes and extract action points
            </p>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto">
          {/* Title and Category */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Label htmlFor="title" className="required">
                Note Title *
              </Label>
              <Input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Q1 Planning Discussion Notes"
                required
              />
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm"
              >
                <option value="">Select...</option>
                <option value="Planning">Planning</option>
                <option value="Discussion">Discussion</option>
                <option value="Decision">Decision</option>
                <option value="Action Items">Action Items</option>
                <option value="Review">Review</option>
              </select>
            </div>
          </div>

          {/* AI Action Buttons */}
          <div className="flex gap-3 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
            <Button
              type="button"
              onClick={handleAIEnhance}
              disabled={aiProcessing || !formData.content.trim()}
              variant="outline"
              className="flex-1 bg-white"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              {aiProcessing ? 'Processing...' : 'AI Enhance'}
            </Button>
            <Button
              type="button"
              onClick={handleExtractActions}
              disabled={aiProcessing || !formData.content.trim()}
              variant="outline"
              className="flex-1 bg-white"
            >
              <AlertCircle className="h-4 w-4 mr-2" />
              {aiProcessing ? 'Extracting...' : 'Extract Actions'}
            </Button>
          </div>

          {/* Content */}
          <div>
            <Label htmlFor="content" className="required">
              Note Content *
            </Label>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Write your meeting notes here...&#10;&#10;You can use AI to:&#10;• Summarize your notes&#10;• Extract key points&#10;• Identify action items&#10;&#10;Just click the AI buttons above when you're done!"
              rows={12}
              className="font-mono text-sm"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.content.length} characters • {formData.content.split(/\s+/).filter(Boolean).length} words
            </p>
          </div>

          {/* AI Suggestions */}
          {(aiSuggestions.summary || aiSuggestions.keyPoints) && (
            <Card className="p-4 bg-blue-50 border-blue-200">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-blue-900">AI Suggestions</h3>
              </div>

              {aiSuggestions.summary && (
                <div className="mb-4">
                  <Label className="text-blue-900">Summary:</Label>
                  <p className="text-sm text-blue-800 mt-1 p-3 bg-white rounded border border-blue-200">
                    {aiSuggestions.summary}
                  </p>
                </div>
              )}

              {aiSuggestions.keyPoints && aiSuggestions.keyPoints.length > 0 && (
                <div>
                  <Label className="text-blue-900">Key Points:</Label>
                  <ul className="mt-1 space-y-2">
                    {aiSuggestions.keyPoints.map((point, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-blue-800 p-2 bg-white rounded border border-blue-200">
                        <span className="text-blue-600 font-bold">{index + 1}.</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          )}

          {/* Tags */}
          <div>
            <Label>Tags</Label>
            <div className="flex gap-2 mb-2">
              <Input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                placeholder="Add tag..."
              />
              <Button type="button" onClick={handleAddTag} variant="outline">
                Add
              </Button>
            </div>
            {formData.tags && formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-gray-900"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Privacy Toggle */}
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
            <input
              type="checkbox"
              id="isPrivate"
              checked={formData.isPrivate}
              onChange={(e) => setFormData({ ...formData, isPrivate: e.target.checked })}
              className="h-4 w-4 text-blue-600 rounded"
            />
            <Label htmlFor="isPrivate" className="cursor-pointer">
              Make this note private (only visible to you)
            </Label>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : existingNote ? 'Update Note' : 'Create Note'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}