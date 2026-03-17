-- =============================================
-- NOTES & MEETING MANAGEMENT - DATABASE TABLES
-- =============================================
-- Version: 1.0
-- Created: 2026-02-05
-- Description: Tables for AI-powered notes, meetings, tasks, and action points
-- =============================================

USE [BIPulseDashboard]
GO

PRINT '========================================';
PRINT 'CREATING NOTES & MEETING MANAGEMENT TABLES';
PRINT '========================================';
PRINT '';

-- =============================================
-- 1. Meetings Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Meetings]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Meetings] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [MeetingId] NVARCHAR(50) NOT NULL UNIQUE,
        [Title] NVARCHAR(255) NOT NULL,
        [Description] NVARCHAR(MAX) NULL,
        [MeetingDate] DATETIME NOT NULL,
        [Duration] INT NULL, -- Duration in minutes
        [Type] NVARCHAR(50) NOT NULL, -- 'Monthly', 'Weekly', 'AdHoc', 'Quarterly'
        [Status] NVARCHAR(50) NOT NULL DEFAULT 'Scheduled', -- 'Scheduled', 'InProgress', 'Completed', 'Cancelled'
        [Location] NVARCHAR(255) NULL,
        [IsVirtual] BIT NOT NULL DEFAULT 1,
        [MeetingLink] NVARCHAR(500) NULL,
        [Attendees] NVARCHAR(MAX) NULL, -- JSON array of attendee IDs
        [AttendeeNames] NVARCHAR(MAX) NULL, -- Comma-separated names for display
        [Organizer] NVARCHAR(100) NULL,
        [OrganizerName] NVARCHAR(100) NULL,
        [Agenda] NVARCHAR(MAX) NULL,
        [RecurrenceRule] NVARCHAR(500) NULL, -- For recurring meetings
        [ParentMeetingId] UNIQUEIDENTIFIER NULL, -- For recurring series
        [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [CreatedBy] NVARCHAR(100) NULL,
        [UpdatedBy] NVARCHAR(100) NULL,
        [IsDeleted] BIT NOT NULL DEFAULT 0,
        
        CONSTRAINT FK_Meetings_Parent FOREIGN KEY ([ParentMeetingId]) 
            REFERENCES [dbo].[Meetings]([Id])
    );
    
    -- Indexes
    CREATE INDEX IX_Meetings_MeetingDate ON [dbo].[Meetings]([MeetingDate]) WHERE IsDeleted = 0;
    CREATE INDEX IX_Meetings_Status ON [dbo].[Meetings]([Status]) WHERE IsDeleted = 0;
    CREATE INDEX IX_Meetings_Type ON [dbo].[Meetings]([Type]) WHERE IsDeleted = 0;
    CREATE INDEX IX_Meetings_Organizer ON [dbo].[Meetings]([Organizer]) WHERE IsDeleted = 0;
    
    PRINT 'Table created: Meetings';
END
ELSE
    PRINT 'Table already exists: Meetings';
GO

-- =============================================
-- 2. Notes Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Notes]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Notes] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [NoteId] NVARCHAR(50) NOT NULL UNIQUE,
        [MeetingId] UNIQUEIDENTIFIER NULL,
        [Title] NVARCHAR(255) NOT NULL,
        [Content] NVARCHAR(MAX) NOT NULL,
        [ContentHtml] NVARCHAR(MAX) NULL, -- Rich text HTML
        [Summary] NVARCHAR(MAX) NULL, -- AI-generated summary
        [KeyPoints] NVARCHAR(MAX) NULL, -- JSON array of key points
        [IsAIEnhanced] BIT NOT NULL DEFAULT 0,
        [AIProcessedAt] DATETIME NULL,
        [Tags] NVARCHAR(500) NULL, -- Comma-separated tags
        [Category] NVARCHAR(100) NULL,
        [IsPrivate] BIT NOT NULL DEFAULT 0,
        [SharedWith] NVARCHAR(MAX) NULL, -- JSON array of user IDs
        [AttachmentsCount] INT NOT NULL DEFAULT 0,
        [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [CreatedBy] NVARCHAR(100) NULL,
        [CreatedByName] NVARCHAR(100) NULL,
        [UpdatedBy] NVARCHAR(100) NULL,
        [IsDeleted] BIT NOT NULL DEFAULT 0,
        
        CONSTRAINT FK_Notes_Meeting FOREIGN KEY ([MeetingId]) 
            REFERENCES [dbo].[Meetings]([Id]) ON DELETE SET NULL
    );
    
    -- Indexes
    CREATE INDEX IX_Notes_MeetingId ON [dbo].[Notes]([MeetingId]) WHERE IsDeleted = 0;
    CREATE INDEX IX_Notes_CreatedBy ON [dbo].[Notes]([CreatedBy]) WHERE IsDeleted = 0;
    CREATE INDEX IX_Notes_CreatedAt ON [dbo].[Notes]([CreatedAt]) WHERE IsDeleted = 0;
    CREATE INDEX IX_Notes_Category ON [dbo].[Notes]([Category]) WHERE IsDeleted = 0;
    
    PRINT 'Table created: Notes';
END
ELSE
    PRINT 'Table already exists: Notes';
GO

-- =============================================
-- 3. Tasks Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tasks]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Tasks] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [TaskId] NVARCHAR(50) NOT NULL UNIQUE,
        [NoteId] UNIQUEIDENTIFIER NULL,
        [MeetingId] UNIQUEIDENTIFIER NULL,
        [Title] NVARCHAR(255) NOT NULL,
        [Description] NVARCHAR(MAX) NULL,
        [Status] NVARCHAR(50) NOT NULL DEFAULT 'NotStarted', -- 'NotStarted', 'InProgress', 'Completed', 'Blocked', 'Cancelled'
        [Priority] NVARCHAR(50) NOT NULL DEFAULT 'Medium', -- 'Low', 'Medium', 'High', 'Critical'
        [DueDate] DATETIME NULL,
        [CompletedAt] DATETIME NULL,
        [AssignedTo] NVARCHAR(100) NULL,
        [AssignedToName] NVARCHAR(100) NULL,
        [EstimatedHours] DECIMAL(5,2) NULL,
        [ActualHours] DECIMAL(5,2) NULL,
        [Tags] NVARCHAR(500) NULL,
        [Category] NVARCHAR(100) NULL,
        [ParentTaskId] UNIQUEIDENTIFIER NULL, -- For subtasks
        [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [CreatedBy] NVARCHAR(100) NULL,
        [UpdatedBy] NVARCHAR(100) NULL,
        [IsDeleted] BIT NOT NULL DEFAULT 0,
        
        CONSTRAINT FK_Tasks_Note FOREIGN KEY ([NoteId]) 
            REFERENCES [dbo].[Notes]([Id]) ON DELETE SET NULL,
        CONSTRAINT FK_Tasks_Meeting FOREIGN KEY ([MeetingId]) 
            REFERENCES [dbo].[Meetings]([Id]) ON DELETE SET NULL,
        CONSTRAINT FK_Tasks_Parent FOREIGN KEY ([ParentTaskId]) 
            REFERENCES [dbo].[Tasks]([Id])
    );
    
    -- Indexes
    CREATE INDEX IX_Tasks_Status ON [dbo].[Tasks]([Status]) WHERE IsDeleted = 0;
    CREATE INDEX IX_Tasks_Priority ON [dbo].[Tasks]([Priority]) WHERE IsDeleted = 0;
    CREATE INDEX IX_Tasks_DueDate ON [dbo].[Tasks]([DueDate]) WHERE IsDeleted = 0;
    CREATE INDEX IX_Tasks_AssignedTo ON [dbo].[Tasks]([AssignedTo]) WHERE IsDeleted = 0;
    CREATE INDEX IX_Tasks_MeetingId ON [dbo].[Tasks]([MeetingId]) WHERE IsDeleted = 0;
    CREATE INDEX IX_Tasks_NoteId ON [dbo].[Tasks]([NoteId]) WHERE IsDeleted = 0;
    
    PRINT 'Table created: Tasks';
END
ELSE
    PRINT 'Table already exists: Tasks';
GO

-- =============================================
-- 4. ActionPoints Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[ActionPoints]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[ActionPoints] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [ActionPointId] NVARCHAR(50) NOT NULL UNIQUE,
        [NoteId] UNIQUEIDENTIFIER NOT NULL,
        [MeetingId] UNIQUEIDENTIFIER NULL,
        [Description] NVARCHAR(MAX) NOT NULL,
        [Status] NVARCHAR(50) NOT NULL DEFAULT 'Open', -- 'Open', 'InProgress', 'Completed', 'Deferred'
        [Priority] NVARCHAR(50) NOT NULL DEFAULT 'Medium',
        [AssignedTo] NVARCHAR(100) NULL,
        [AssignedToName] NVARCHAR(100) NULL,
        [DueDate] DATETIME NULL,
        [CompletedAt] DATETIME NULL,
        [LinkedTaskId] UNIQUEIDENTIFIER NULL, -- If converted to task
        [IsAIExtracted] BIT NOT NULL DEFAULT 0, -- Was this extracted by AI?
        [ExtractedAt] DATETIME NULL,
        [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [CreatedBy] NVARCHAR(100) NULL,
        [UpdatedBy] NVARCHAR(100) NULL,
        [IsDeleted] BIT NOT NULL DEFAULT 0,
        
        CONSTRAINT FK_ActionPoints_Note FOREIGN KEY ([NoteId]) 
            REFERENCES [dbo].[Notes]([Id]) ON DELETE CASCADE,
        CONSTRAINT FK_ActionPoints_Meeting FOREIGN KEY ([MeetingId]) 
            REFERENCES [dbo].[Meetings]([Id]) ON DELETE SET NULL,
        CONSTRAINT FK_ActionPoints_Task FOREIGN KEY ([LinkedTaskId]) 
            REFERENCES [dbo].[Tasks]([Id]) ON DELETE SET NULL
    );
    
    -- Indexes
    CREATE INDEX IX_ActionPoints_NoteId ON [dbo].[ActionPoints]([NoteId]) WHERE IsDeleted = 0;
    CREATE INDEX IX_ActionPoints_MeetingId ON [dbo].[ActionPoints]([MeetingId]) WHERE IsDeleted = 0;
    CREATE INDEX IX_ActionPoints_Status ON [dbo].[ActionPoints]([Status]) WHERE IsDeleted = 0;
    CREATE INDEX IX_ActionPoints_AssignedTo ON [dbo].[ActionPoints]([AssignedTo]) WHERE IsDeleted = 0;
    CREATE INDEX IX_ActionPoints_DueDate ON [dbo].[ActionPoints]([DueDate]) WHERE IsDeleted = 0;
    
    PRINT 'Table created: ActionPoints';
END
ELSE
    PRINT 'Table already exists: ActionPoints';
GO

-- =============================================
-- 5. NoteAttachments Table (Optional - for file management)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[NoteAttachments]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[NoteAttachments] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [AttachmentId] NVARCHAR(50) NOT NULL UNIQUE,
        [NoteId] UNIQUEIDENTIFIER NOT NULL,
        [FileName] NVARCHAR(255) NOT NULL,
        [FileSize] BIGINT NOT NULL, -- Size in bytes
        [FileType] NVARCHAR(100) NOT NULL, -- MIME type
        [StoragePath] NVARCHAR(500) NOT NULL,
        [ThumbnailPath] NVARCHAR(500) NULL,
        [UploadedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [UploadedBy] NVARCHAR(100) NULL,
        [UploadedByName] NVARCHAR(100) NULL,
        [IsDeleted] BIT NOT NULL DEFAULT 0,
        
        CONSTRAINT FK_NoteAttachments_Note FOREIGN KEY ([NoteId]) 
            REFERENCES [dbo].[Notes]([Id]) ON DELETE CASCADE
    );
    
    CREATE INDEX IX_NoteAttachments_NoteId ON [dbo].[NoteAttachments]([NoteId]) WHERE IsDeleted = 0;
    
    PRINT 'Table created: NoteAttachments';
END
ELSE
    PRINT 'Table already exists: NoteAttachments';
GO

-- =============================================
-- Grant Permissions
-- =============================================
IF EXISTS (SELECT 1 FROM sys.database_principals WHERE name = 'BIPulseAppUser')
BEGIN
    GRANT SELECT, INSERT, UPDATE, DELETE ON [dbo].[Meetings] TO [BIPulseAppUser];
    GRANT SELECT, INSERT, UPDATE, DELETE ON [dbo].[Notes] TO [BIPulseAppUser];
    GRANT SELECT, INSERT, UPDATE, DELETE ON [dbo].[Tasks] TO [BIPulseAppUser];
    GRANT SELECT, INSERT, UPDATE, DELETE ON [dbo].[ActionPoints] TO [BIPulseAppUser];
    GRANT SELECT, INSERT, UPDATE, DELETE ON [dbo].[NoteAttachments] TO [BIPulseAppUser];
    
    PRINT 'Permissions granted to BIPulseAppUser';
END
GO

PRINT '';
PRINT '========================================';
PRINT 'ALL TABLES CREATED SUCCESSFULLY';
PRINT '========================================';
PRINT '';
PRINT 'Tables Created:';
PRINT '  - Meetings';
PRINT '  - Notes';
PRINT '  - Tasks';
PRINT '  - ActionPoints';
PRINT '  - NoteAttachments';
PRINT '';
PRINT 'Next Step: Create Stored Procedures';
GO
