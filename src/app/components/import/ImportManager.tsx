import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Alert, AlertDescription } from '@/app/components/ui/alert';
import { Progress } from '@/app/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import {
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Eye,
  Trash2,
  FileCheck,
  Info,
  Users,
  Headphones,
  Building2,
  Clock,
  DollarSign,
  Calendar,
  TrendingUp
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';

type ImportType = 
  | 'support-tickets'
  | 'projects'
  | 'clients'
  | 'billing-time'
  | 'meetings'
  | 'tasks'
  | 'sales-leads'
  | 'marketing-campaigns';

interface ImportTemplate {
  type: ImportType;
  name: string;
  icon: any;
  description: string;
  fields: FieldDefinition[];
  sampleData: any[];
}

interface FieldDefinition {
  name: string;
  type: 'text' | 'number' | 'date' | 'select' | 'boolean';
  required: boolean;
  options?: string[];
  description: string;
  example: string;
}

interface ValidationError {
  row: number;
  field: string;
  value: any;
  error: string;
}

interface ImportResult {
  success: boolean;
  totalRows: number;
  successfulRows: number;
  failedRows: number;
  errors: ValidationError[];
  data?: any[];
}

export function ImportManager() {
  const [activeTab, setActiveTab] = useState<ImportType>('support-tickets');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Define import templates
  const templates: ImportTemplate[] = [
    {
      type: 'support-tickets',
      name: 'Support Tickets',
      icon: Headphones,
      description: 'Import support tickets, customer issues, and help desk data',
      fields: [
        { name: 'Ticket ID', type: 'text', required: true, description: 'Unique ticket identifier', example: 'TKT-001' },
        { name: 'Title', type: 'text', required: true, description: 'Ticket title/subject', example: 'Login issue' },
        { name: 'Status', type: 'select', required: true, options: ['Open', 'In Progress', 'Resolved', 'Closed'], description: 'Current status', example: 'Open' },
        { name: 'Priority', type: 'select', required: true, options: ['Low', 'Medium', 'High', 'Critical'], description: 'Urgency level', example: 'High' },
        { name: 'Assignee', type: 'text', required: true, description: 'Assigned team member', example: 'John Doe' },
        { name: 'Customer Name', type: 'text', required: true, description: 'Customer/requester name', example: 'Acme Corp' },
        { name: 'Created Date', type: 'date', required: true, description: 'Date created (YYYY-MM-DD)', example: '2026-02-01' },
        { name: 'Response Time (hours)', type: 'number', required: false, description: 'Hours to first response', example: '2' },
        { name: 'Description', type: 'text', required: false, description: 'Detailed description', example: 'User cannot login' },
      ],
      sampleData: [
        { 'Ticket ID': 'TKT-001', 'Title': 'Login issue', 'Status': 'Open', 'Priority': 'High', 'Assignee': 'John Doe', 'Customer Name': 'Acme Corp', 'Created Date': '2026-02-01', 'Response Time (hours)': 2, 'Description': 'User cannot login to portal' },
        { 'Ticket ID': 'TKT-002', 'Title': 'Feature request', 'Status': 'In Progress', 'Priority': 'Medium', 'Assignee': 'Jane Smith', 'Customer Name': 'Tech Inc', 'Created Date': '2026-02-03', 'Response Time (hours)': 4, 'Description': 'Request for dark mode' },
      ]
    },
    {
      type: 'projects',
      name: 'Projects',
      icon: TrendingUp,
      description: 'Import project data, implementation timelines, and milestones',
      fields: [
        { name: 'Project ID', type: 'text', required: true, description: 'Unique project identifier', example: 'PRJ-001' },
        { name: 'Project Name', type: 'text', required: true, description: 'Project title', example: 'Website Redesign' },
        { name: 'Client', type: 'text', required: true, description: 'Client company name', example: 'Acme Corp' },
        { name: 'Status', type: 'select', required: true, options: ['Planning', 'In Progress', 'Review', 'Completed'], description: 'Current status', example: 'In Progress' },
        { name: 'Progress (%)', type: 'number', required: true, description: 'Completion percentage (0-100)', example: '65' },
        { name: 'Budget', type: 'number', required: true, description: 'Total budget in dollars', example: '50000' },
        { name: 'Spent', type: 'number', required: true, description: 'Amount spent in dollars', example: '32500' },
        { name: 'Start Date', type: 'date', required: true, description: 'Project start date (YYYY-MM-DD)', example: '2026-01-15' },
        { name: 'Deadline', type: 'date', required: true, description: 'Project deadline (YYYY-MM-DD)', example: '2026-03-31' },
        { name: 'Team Lead', type: 'text', required: true, description: 'Project manager/lead', example: 'Sarah Chen' },
      ],
      sampleData: [
        { 'Project ID': 'PRJ-001', 'Project Name': 'Website Redesign', 'Client': 'Acme Corp', 'Status': 'In Progress', 'Progress (%)': 65, 'Budget': 50000, 'Spent': 32500, 'Start Date': '2026-01-15', 'Deadline': '2026-03-31', 'Team Lead': 'Sarah Chen' },
        { 'Project ID': 'PRJ-002', 'Project Name': 'Mobile App', 'Client': 'Tech Inc', 'Status': 'Planning', 'Progress (%)': 15, 'Budget': 120000, 'Spent': 18000, 'Start Date': '2026-02-01', 'Deadline': '2026-06-30', 'Team Lead': 'Michael Torres' },
      ]
    },
    {
      type: 'clients',
      name: 'Clients',
      icon: Building2,
      description: 'Import client information, contacts, and relationship data',
      fields: [
        { name: 'Client ID', type: 'text', required: true, description: 'Unique client identifier', example: 'CLI-001' },
        { name: 'Company Name', type: 'text', required: true, description: 'Client company name', example: 'Acme Corporation' },
        { name: 'Industry', type: 'text', required: true, description: 'Business industry', example: 'Technology' },
        { name: 'Status', type: 'select', required: true, options: ['Active', 'Inactive', 'Prospect'], description: 'Client status', example: 'Active' },
        { name: 'Contact Name', type: 'text', required: true, description: 'Primary contact person', example: 'John Smith' },
        { name: 'Contact Email', type: 'text', required: true, description: 'Contact email address', example: 'john@acme.com' },
        { name: 'Contact Phone', type: 'text', required: false, description: 'Contact phone number', example: '+1-555-0123' },
        { name: 'Annual Value ($)', type: 'number', required: true, description: 'Annual contract value', example: '250000' },
        { name: 'Start Date', type: 'date', required: true, description: 'Relationship start date (YYYY-MM-DD)', example: '2025-06-01' },
        { name: 'Last Contact', type: 'date', required: false, description: 'Last contact date (YYYY-MM-DD)', example: '2026-02-05' },
        { name: 'Satisfaction Score', type: 'number', required: false, description: 'CSAT score (0-100)', example: '92' },
      ],
      sampleData: [
        { 'Client ID': 'CLI-001', 'Company Name': 'Acme Corporation', 'Industry': 'Technology', 'Status': 'Active', 'Contact Name': 'John Smith', 'Contact Email': 'john@acme.com', 'Contact Phone': '+1-555-0123', 'Annual Value ($)': 250000, 'Start Date': '2025-06-01', 'Last Contact': '2026-02-05', 'Satisfaction Score': 92 },
      ]
    },
    {
      type: 'billing-time',
      name: 'Billable Time',
      icon: DollarSign,
      description: 'Import time tracking, billable hours, and utilization data',
      fields: [
        { name: 'Entry ID', type: 'text', required: true, description: 'Unique time entry ID', example: 'TIME-001' },
        { name: 'Employee Name', type: 'text', required: true, description: 'Team member name', example: 'Sarah Chen' },
        { name: 'Client', type: 'text', required: true, description: 'Client name', example: 'Acme Corp' },
        { name: 'Project', type: 'text', required: true, description: 'Project name', example: 'Website Redesign' },
        { name: 'Date', type: 'date', required: true, description: 'Work date (YYYY-MM-DD)', example: '2026-02-06' },
        { name: 'Hours', type: 'number', required: true, description: 'Hours worked', example: '8' },
        { name: 'Billable', type: 'select', required: true, options: ['Yes', 'No'], description: 'Is this billable?', example: 'Yes' },
        { name: 'Hourly Rate ($)', type: 'number', required: false, description: 'Billing rate per hour', example: '150' },
        { name: 'Category', type: 'select', required: false, options: ['Development', 'Design', 'Consulting', 'Support', 'Meeting', 'Admin', 'Training'], description: 'Work category', example: 'Development' },
        { name: 'Description', type: 'text', required: false, description: 'Work description', example: 'Implemented login page' },
      ],
      sampleData: [
        { 'Entry ID': 'TIME-001', 'Employee Name': 'Sarah Chen', 'Client': 'Acme Corp', 'Project': 'Website Redesign', 'Date': '2026-02-06', 'Hours': 8, 'Billable': 'Yes', 'Hourly Rate ($)': 150, 'Category': 'Development', 'Description': 'Implemented login page' },
        { 'Entry ID': 'TIME-002', 'Employee Name': 'Sarah Chen', 'Client': 'Internal', 'Project': 'Team Meeting', 'Date': '2026-02-06', 'Hours': 1, 'Billable': 'No', 'Hourly Rate ($)': 0, 'Category': 'Meeting', 'Description': 'Weekly team standup' },
      ]
    },
    {
      type: 'meetings',
      name: 'Meetings',
      icon: Calendar,
      description: 'Import meeting schedules, notes, and action items',
      fields: [
        { name: 'Meeting ID', type: 'text', required: true, description: 'Unique meeting identifier', example: 'MTG-001' },
        { name: 'Title', type: 'text', required: true, description: 'Meeting title', example: 'Sprint Planning' },
        { name: 'Date', type: 'date', required: true, description: 'Meeting date (YYYY-MM-DD)', example: '2026-02-10' },
        { name: 'Start Time', type: 'text', required: true, description: 'Start time (HH:MM)', example: '09:00' },
        { name: 'Duration (minutes)', type: 'number', required: true, description: 'Duration in minutes', example: '60' },
        { name: 'Type', type: 'select', required: true, options: ['Team Meeting', 'Client Call', '1-on-1', 'All Hands', 'Training'], description: 'Meeting type', example: 'Team Meeting' },
        { name: 'Team', type: 'text', required: true, description: 'Team name', example: 'Client Services' },
        { name: 'Organizer', type: 'text', required: true, description: 'Meeting organizer', example: 'Sarah Chen' },
        { name: 'Attendees', type: 'text', required: false, description: 'Comma-separated names', example: 'John, Jane, Mike' },
        { name: 'Notes', type: 'text', required: false, description: 'Meeting notes/summary', example: 'Discussed Q1 goals' },
      ],
      sampleData: [
        { 'Meeting ID': 'MTG-001', 'Title': 'Sprint Planning', 'Date': '2026-02-10', 'Start Time': '09:00', 'Duration (minutes)': 60, 'Type': 'Team Meeting', 'Team': 'Client Services', 'Organizer': 'Sarah Chen', 'Attendees': 'John, Jane, Mike', 'Notes': 'Discussed Q1 goals' },
      ]
    },
    {
      type: 'tasks',
      name: 'Tasks',
      icon: CheckCircle2,
      description: 'Import tasks, action items, and deliverables',
      fields: [
        { name: 'Task ID', type: 'text', required: true, description: 'Unique task identifier', example: 'TSK-001' },
        { name: 'Title', type: 'text', required: true, description: 'Task title', example: 'Review documentation' },
        { name: 'Status', type: 'select', required: true, options: ['To Do', 'In Progress', 'Review', 'Done'], description: 'Current status', example: 'In Progress' },
        { name: 'Priority', type: 'select', required: true, options: ['Low', 'Medium', 'High', 'Urgent'], description: 'Priority level', example: 'High' },
        { name: 'Assignee', type: 'text', required: true, description: 'Assigned person', example: 'John Doe' },
        { name: 'Project', type: 'text', required: false, description: 'Related project', example: 'Website Redesign' },
        { name: 'Due Date', type: 'date', required: true, description: 'Due date (YYYY-MM-DD)', example: '2026-02-15' },
        { name: 'Estimated Hours', type: 'number', required: false, description: 'Estimated effort', example: '4' },
        { name: 'Description', type: 'text', required: false, description: 'Task description', example: 'Review and update API docs' },
      ],
      sampleData: [
        { 'Task ID': 'TSK-001', 'Title': 'Review documentation', 'Status': 'In Progress', 'Priority': 'High', 'Assignee': 'John Doe', 'Project': 'Website Redesign', 'Due Date': '2026-02-15', 'Estimated Hours': 4, 'Description': 'Review and update API docs' },
      ]
    },
    {
      type: 'sales-leads',
      name: 'Sales Leads',
      icon: TrendingUp,
      description: 'Import sales leads, opportunities, and pipeline data',
      fields: [
        { name: 'Lead ID', type: 'text', required: true, description: 'Unique lead identifier', example: 'LEAD-001' },
        { name: 'Company Name', type: 'text', required: true, description: 'Prospect company', example: 'Future Corp' },
        { name: 'Contact Name', type: 'text', required: true, description: 'Contact person', example: 'Jane Doe' },
        { name: 'Contact Email', type: 'text', required: true, description: 'Contact email', example: 'jane@future.com' },
        { name: 'Stage', type: 'select', required: true, options: ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'], description: 'Pipeline stage', example: 'Qualified' },
        { name: 'Value ($)', type: 'number', required: true, description: 'Potential deal value', example: '75000' },
        { name: 'Probability (%)', type: 'number', required: false, description: 'Win probability (0-100)', example: '60' },
        { name: 'Source', type: 'text', required: false, description: 'Lead source', example: 'Referral' },
        { name: 'Created Date', type: 'date', required: true, description: 'Date created (YYYY-MM-DD)', example: '2026-01-15' },
        { name: 'Expected Close', type: 'date', required: false, description: 'Expected close date (YYYY-MM-DD)', example: '2026-03-31' },
      ],
      sampleData: [
        { 'Lead ID': 'LEAD-001', 'Company Name': 'Future Corp', 'Contact Name': 'Jane Doe', 'Contact Email': 'jane@future.com', 'Stage': 'Qualified', 'Value ($)': 75000, 'Probability (%)': 60, 'Source': 'Referral', 'Created Date': '2026-01-15', 'Expected Close': '2026-03-31' },
      ]
    },
    {
      type: 'marketing-campaigns',
      name: 'Marketing Campaigns',
      icon: TrendingUp,
      description: 'Import marketing campaigns, leads, and performance metrics',
      fields: [
        { name: 'Campaign ID', type: 'text', required: true, description: 'Unique campaign identifier', example: 'CMP-001' },
        { name: 'Campaign Name', type: 'text', required: true, description: 'Campaign title', example: 'Q1 Product Launch' },
        { name: 'Status', type: 'select', required: true, options: ['Active', 'Scheduled', 'Completed', 'Paused'], description: 'Campaign status', example: 'Active' },
        { name: 'Channel', type: 'select', required: true, options: ['Email', 'Social Media', 'Paid Ads', 'Content', 'Events'], description: 'Marketing channel', example: 'Email' },
        { name: 'Start Date', type: 'date', required: true, description: 'Campaign start (YYYY-MM-DD)', example: '2026-01-01' },
        { name: 'End Date', type: 'date', required: false, description: 'Campaign end (YYYY-MM-DD)', example: '2026-03-31' },
        { name: 'Budget ($)', type: 'number', required: true, description: 'Campaign budget', example: '15000' },
        { name: 'Leads Generated', type: 'number', required: false, description: 'Number of leads', example: '234' },
        { name: 'Conversions', type: 'number', required: false, description: 'Number of conversions', example: '48' },
        { name: 'Revenue ($)', type: 'number', required: false, description: 'Revenue generated', example: '125000' },
      ],
      sampleData: [
        { 'Campaign ID': 'CMP-001', 'Campaign Name': 'Q1 Product Launch', 'Status': 'Active', 'Channel': 'Email', 'Start Date': '2026-01-01', 'End Date': '2026-03-31', 'Budget ($)': 15000, 'Leads Generated': 234, 'Conversions': 48, 'Revenue ($)': 125000 },
      ]
    },
  ];

  const currentTemplate = templates.find(t => t.type === activeTab);

  const handleDownloadTemplate = () => {
    if (!currentTemplate) return;

    // Create worksheet from sample data
    const ws = XLSX.utils.json_to_sheet(currentTemplate.sampleData);
    
    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data');

    // Add instructions sheet
    const instructions = currentTemplate.fields.map(field => ({
      'Field Name': field.name,
      'Type': field.type,
      'Required': field.required ? 'Yes' : 'No',
      'Options': field.options?.join(', ') || '-',
      'Description': field.description,
      'Example': field.example
    }));
    const wsInstructions = XLSX.utils.json_to_sheet(instructions);
    XLSX.utils.book_append_sheet(wb, wsInstructions, 'Field Definitions');

    // Download
    XLSX.writeFile(wb, `${currentTemplate.name.replace(/\s+/g, '_')}_Template.xlsx`);
    toast.success(`Template downloaded: ${currentTemplate.name}`);
  };

  const handleFileSelect = (file: File) => {
    if (!file) return;

    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];

    if (!validTypes.includes(file.type)) {
      toast.error('Invalid file type. Please upload an Excel (.xlsx, .xls) or CSV file.');
      return;
    }

    setUploadedFile(file);
    parseExcelFile(file);
  };

  const parseExcelFile = (file: File) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        
        // Get first sheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        if (jsonData.length === 0) {
          toast.error('The uploaded file appears to be empty.');
          return;
        }

        setParsedData(jsonData);
        toast.success(`Parsed ${jsonData.length} rows from ${file.name}`);
        
        // Auto-validate after parsing
        validateData(jsonData);
      } catch (error) {
        console.error('Error parsing file:', error);
        toast.error('Failed to parse file. Please check the file format.');
      }
    };

    reader.readAsBinaryString(file);
  };

  const validateData = (data: any[]) => {
    if (!currentTemplate) return;

    setIsValidating(true);
    const errors: ValidationError[] = [];

    data.forEach((row, index) => {
      currentTemplate.fields.forEach(field => {
        const value = row[field.name];

        // Check required fields
        if (field.required && (value === undefined || value === null || value === '')) {
          errors.push({
            row: index + 2, // +2 because of header row and 0-based index
            field: field.name,
            value: value,
            error: 'Required field is empty'
          });
        }

        // Validate field types
        if (value !== undefined && value !== null && value !== '') {
          if (field.type === 'number' && isNaN(Number(value))) {
            errors.push({
              row: index + 2,
              field: field.name,
              value: value,
              error: 'Must be a number'
            });
          }

          if (field.type === 'date') {
            const date = new Date(value);
            if (isNaN(date.getTime())) {
              errors.push({
                row: index + 2,
                field: field.name,
                value: value,
                error: 'Invalid date format (use YYYY-MM-DD)'
              });
            }
          }

          if (field.type === 'select' && field.options) {
            if (!field.options.includes(value)) {
              errors.push({
                row: index + 2,
                field: field.name,
                value: value,
                error: `Must be one of: ${field.options.join(', ')}`
              });
            }
          }
        }
      });
    });

    setValidationErrors(errors);
    setIsValidating(false);

    if (errors.length === 0) {
      toast.success('✓ Validation passed! Ready to import.');
    } else {
      toast.error(`Found ${errors.length} validation error(s). Please review.`);
    }
  };

  const handleImport = () => {
    if (!currentTemplate || parsedData.length === 0) {
      toast.error('No data to import');
      return;
    }

    if (validationErrors.length > 0) {
      toast.error('Please fix validation errors before importing');
      return;
    }

    // Simulate import process
    const result: ImportResult = {
      success: true,
      totalRows: parsedData.length,
      successfulRows: parsedData.length,
      failedRows: 0,
      errors: [],
      data: parsedData
    };

    setImportResult(result);
    toast.success(`Successfully imported ${result.successfulRows} ${currentTemplate.name.toLowerCase()}!`);

    // In real app, would call API here:
    // await api.importData(activeTab, parsedData);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleReset = () => {
    setUploadedFile(null);
    setParsedData([]);
    setValidationErrors([]);
    setImportResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl mb-2">Data Import Manager</h1>
        <p className="text-muted-foreground">
          Import data manually when integrations are unavailable. Download templates, fill with your data, and upload.
        </p>
      </div>

      {/* Info Alert */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>How it works:</strong> Download the Excel template for your data type, fill it with your information,
          and upload it back. We'll validate the data and import it into your dashboard.
        </AlertDescription>
      </Alert>

      <Tabs value={activeTab} onValueChange={(value) => {
        setActiveTab(value as ImportType);
        handleReset();
      }}>
        <TabsList className="grid grid-cols-4 lg:grid-cols-8 gap-2 h-auto">
          {templates.map((template) => {
            const Icon = template.icon;
            return (
              <TabsTrigger
                key={template.type}
                value={template.type}
                className="flex flex-col items-center gap-1 py-3"
              >
                <Icon className="h-4 w-4" />
                <span className="text-xs">{template.name}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {templates.map((template) => (
          <TabsContent key={template.type} value={template.type} className="space-y-6">
            {/* Template Info */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    {(() => {
                      const Icon = template.icon;
                      return <Icon className="h-6 w-6 text-brand-primary mt-1" />;
                    })()}
                    <div>
                      <CardTitle>{template.name} Import</CardTitle>
                      <CardDescription className="mt-1">
                        {template.description}
                      </CardDescription>
                    </div>
                  </div>
                  <Button onClick={handleDownloadTemplate} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Download Template
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-sm mb-2">Required Fields ({template.fields.filter(f => f.required).length})</h4>
                    <div className="space-y-1">
                      {template.fields.filter(f => f.required).map((field, idx) => (
                        <div key={idx} className="text-xs flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">{field.type}</Badge>
                          <span>{field.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-2">Optional Fields ({template.fields.filter(f => !f.required).length})</h4>
                    <div className="space-y-1">
                      {template.fields.filter(f => !f.required).map((field, idx) => (
                        <div key={idx} className="text-xs flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">{field.type}</Badge>
                          <span className="text-muted-foreground">{field.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upload Area */}
            <Card>
              <CardHeader>
                <CardTitle>Upload Your Data</CardTitle>
                <CardDescription>
                  Upload the filled template to import your data
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                    isDragging
                      ? 'border-brand-primary bg-brand-primary-light'
                      : 'border-border hover:border-brand-secondary'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {uploadedFile ? (
                    <div className="space-y-4">
                      <FileCheck className="h-16 w-16 mx-auto text-green-600" />
                      <div>
                        <p className="font-semibold">{uploadedFile.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {parsedData.length} rows parsed
                        </p>
                      </div>
                      <div className="flex items-center justify-center gap-3">
                        <Button onClick={handleReset} variant="outline" size="sm">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Remove
                        </Button>
                        <Button
                          onClick={() => validateData(parsedData)}
                          variant="outline"
                          size="sm"
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Re-validate
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Upload className="h-16 w-16 mx-auto text-brand-secondary" />
                      <div>
                        <p className="font-semibold mb-1">
                          Drag and drop your Excel file here
                        </p>
                        <p className="text-sm text-muted-foreground mb-4">
                          or click to browse (.xlsx, .xls, .csv)
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".xlsx,.xls,.csv"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileSelect(file);
                          }}
                          className="hidden"
                          id="file-upload"
                        />
                        <label htmlFor="file-upload">
                          <Button asChild variant="default">
                            <span>
                              <FileSpreadsheet className="h-4 w-4 mr-2" />
                              Choose File
                            </span>
                          </Button>
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Validation Results */}
            {parsedData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {validationErrors.length === 0 ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                        Validation Passed
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-5 w-5 text-orange-600" />
                        Validation Issues Found
                      </>
                    )}
                  </CardTitle>
                  <CardDescription>
                    {validationErrors.length === 0
                      ? `All ${parsedData.length} rows are valid and ready to import`
                      : `Found ${validationErrors.length} error(s) in ${parsedData.length} rows`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {validationErrors.length > 0 ? (
                    <div className="space-y-3">
                      <div className="max-h-64 overflow-y-auto">
                        {validationErrors.map((error, idx) => (
                          <div
                            key={idx}
                            className="p-3 bg-orange-50 border border-orange-200 rounded-lg mb-2"
                          >
                            <div className="flex items-start gap-2">
                              <XCircle className="h-4 w-4 text-orange-600 mt-0.5" />
                              <div className="flex-1">
                                <p className="text-sm font-medium text-orange-900">
                                  Row {error.row}: {error.field}
                                </p>
                                <p className="text-xs text-orange-700 mt-1">
                                  {error.error}
                                  {error.value && ` (value: "${error.value}")`}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      <Alert className="bg-blue-50 border-blue-200">
                        <Info className="h-4 w-4 text-blue-600" />
                        <AlertDescription className="text-blue-800">
                          <strong>Fix these errors:</strong> Update your Excel file to fix the errors above,
                          then re-upload the corrected file.
                        </AlertDescription>
                      </Alert>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-8 w-8 text-green-600" />
                        <div>
                          <p className="font-semibold text-green-900">Ready to Import</p>
                          <p className="text-sm text-green-700">
                            {parsedData.length} {template.name.toLowerCase()} validated successfully
                          </p>
                        </div>
                      </div>
                      <Button onClick={handleImport} size="lg">
                        <Upload className="h-4 w-4 mr-2" />
                        Import Data
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Import Result */}
            {importResult && (
              <Card className="border-green-500">
                <CardHeader className="bg-green-50">
                  <CardTitle className="flex items-center gap-2 text-green-900">
                    <CheckCircle2 className="h-5 w-5" />
                    Import Successful!
                  </CardTitle>
                  <CardDescription className="text-green-700">
                    Your data has been imported and is now available in your dashboard
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <p className="text-2xl font-bold text-foreground">
                        {importResult.totalRows}
                      </p>
                      <p className="text-sm text-muted-foreground">Total Rows</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">
                        {importResult.successfulRows}
                      </p>
                      <p className="text-sm text-green-700">Imported</p>
                    </div>
                    <div className="text-center p-4 bg-red-50 rounded-lg">
                      <p className="text-2xl font-bold text-red-600">
                        {importResult.failedRows}
                      </p>
                      <p className="text-sm text-red-700">Failed</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <Button onClick={handleReset} variant="outline">
                      Import More Data
                    </Button>
                    <Button variant="default">
                      <Eye className="h-4 w-4 mr-2" />
                      View in Dashboard
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Data Preview */}
            {parsedData.length > 0 && !importResult && (
              <Card>
                <CardHeader>
                  <CardTitle>Data Preview</CardTitle>
                  <CardDescription>
                    Showing first 5 rows of {parsedData.length} total rows
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">#</TableHead>
                          {Object.keys(parsedData[0]).map((key) => (
                            <TableHead key={key}>{key}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {parsedData.slice(0, 5).map((row, idx) => (
                          <TableRow key={idx}>
                            <TableCell className="font-medium">{idx + 1}</TableCell>
                            {Object.values(row).map((value: any, cellIdx) => (
                              <TableCell key={cellIdx} className="max-w-xs truncate">
                                {value?.toString() || '-'}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  {parsedData.length > 5 && (
                    <p className="text-sm text-muted-foreground mt-3 text-center">
                      ... and {parsedData.length - 5} more rows
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}