-- BI Pulse Dashboard Database Schema
-- SQL Server 2019+

USE [BIPulseDashboard]
GO

-- =============================================
-- Users & Authentication
-- =============================================

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Users')
BEGIN
    CREATE TABLE [dbo].[Users] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [Name] NVARCHAR(255) NOT NULL,
        [Email] NVARCHAR(255) NOT NULL UNIQUE,
        [PasswordHash] NVARCHAR(MAX) NOT NULL,
        [Role] NVARCHAR(50) NOT NULL CHECK ([Role] IN ('admin', 'team-lead', 'specialist', 'consultant')),
        [TeamId] NVARCHAR(50) NULL,
        [Permissions] NVARCHAR(MAX) NULL, -- JSON
        [IsActive] BIT NOT NULL DEFAULT 1,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL
    );

    CREATE NONCLUSTERED INDEX IX_Users_Email ON [dbo].[Users]([Email]);
    CREATE NONCLUSTERED INDEX IX_Users_Role ON [dbo].[Users]([Role]);
END
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'RefreshTokens')
BEGIN
    CREATE TABLE [dbo].[RefreshTokens] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [UserId] UNIQUEIDENTIFIER NOT NULL FOREIGN KEY REFERENCES [Users]([Id]) ON DELETE CASCADE,
        [Token] NVARCHAR(MAX) NOT NULL,
        [ExpiresAt] DATETIME2 NOT NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [IsRevoked] BIT NOT NULL DEFAULT 0
    );

    CREATE NONCLUSTERED INDEX IX_RefreshTokens_UserId ON [dbo].[RefreshTokens]([UserId]);
    CREATE NONCLUSTERED INDEX IX_RefreshTokens_Token ON [dbo].[RefreshTokens]([Token](450));
END
GO

-- =============================================
-- Integrations
-- =============================================

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Integrations')
BEGIN
    CREATE TABLE [dbo].[Integrations] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [Name] NVARCHAR(255) NOT NULL,
        [Type] NVARCHAR(50) NOT NULL CHECK ([Type] IN ('Zoho', 'Avaza', 'OnePage', 'DevOps')),
        [Status] NVARCHAR(50) NOT NULL CHECK ([Status] IN ('Connected', 'Disconnected', 'Error')) DEFAULT 'Disconnected',
        [ApiKey] NVARCHAR(MAX) NULL,
        [ApiEndpoint] NVARCHAR(500) NULL,
        [AccessToken] NVARCHAR(MAX) NULL,
        [RefreshToken] NVARCHAR(MAX) NULL,
        [TokenExpiresAt] DATETIME2 NULL,
        [LastSync] DATETIME2 NULL,
        [SyncInterval] INT NULL, -- in minutes
        [Configuration] NVARCHAR(MAX) NULL, -- JSON
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL
    );

    CREATE NONCLUSTERED INDEX IX_Integrations_Type ON [dbo].[Integrations]([Type]);
    CREATE NONCLUSTERED INDEX IX_Integrations_Status ON [dbo].[Integrations]([Status]);
END
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'SyncHistories')
BEGIN
    CREATE TABLE [dbo].[SyncHistories] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [IntegrationId] UNIQUEIDENTIFIER NOT NULL FOREIGN KEY REFERENCES [Integrations]([Id]) ON DELETE CASCADE,
        [StartedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [CompletedAt] DATETIME2 NULL,
        [Status] NVARCHAR(50) NOT NULL CHECK ([Status] IN ('Running', 'Success', 'Failed', 'PartialSuccess')) DEFAULT 'Running',
        [RecordsSynced] INT NOT NULL DEFAULT 0,
        [RecordsFailed] INT NOT NULL DEFAULT 0,
        [ErrorMessage] NVARCHAR(MAX) NULL,
        [ErrorDetails] NVARCHAR(MAX) NULL -- JSON
    );

    CREATE NONCLUSTERED INDEX IX_SyncHistories_IntegrationId ON [dbo].[SyncHistories]([IntegrationId]);
    CREATE NONCLUSTERED INDEX IX_SyncHistories_StartedAt ON [dbo].[SyncHistories]([StartedAt]);
END
GO

-- =============================================
-- Support Tickets (Zoho)
-- =============================================

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'SupportTickets')
BEGIN
    CREATE TABLE [dbo].[SupportTickets] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [ExternalTicketId] NVARCHAR(100) NOT NULL UNIQUE,
        [Title] NVARCHAR(500) NOT NULL,
        [Description] NVARCHAR(MAX) NULL,
        [Status] NVARCHAR(50) NOT NULL CHECK ([Status] IN ('Open', 'InProgress', 'Resolved', 'Closed')) DEFAULT 'Open',
        [Priority] NVARCHAR(50) NOT NULL CHECK ([Priority] IN ('Low', 'Medium', 'High', 'Critical')) DEFAULT 'Medium',
        [AssigneeId] NVARCHAR(100) NULL,
        [AssigneeName] NVARCHAR(255) NULL,
        [CustomerName] NVARCHAR(255) NULL,
        [CustomerEmail] NVARCHAR(255) NULL,
        [ResponseTime] INT NULL, -- in minutes
        [ResolutionTime] INT NULL, -- in minutes
        [Category] NVARCHAR(100) NULL,
        [SubCategory] NVARCHAR(100) NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL,
        [ResolvedAt] DATETIME2 NULL,
        [ClosedAt] DATETIME2 NULL,
        [LastSyncedAt] DATETIME2 NULL
    );

    CREATE NONCLUSTERED INDEX IX_SupportTickets_ExternalTicketId ON [dbo].[SupportTickets]([ExternalTicketId]);
    CREATE NONCLUSTERED INDEX IX_SupportTickets_Status ON [dbo].[SupportTickets]([Status]);
    CREATE NONCLUSTERED INDEX IX_SupportTickets_Priority ON [dbo].[SupportTickets]([Priority]);
    CREATE NONCLUSTERED INDEX IX_SupportTickets_CreatedAt ON [dbo].[SupportTickets]([CreatedAt]);
END
GO

-- =============================================
-- Projects (Avaza)
-- =============================================

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Projects')
BEGIN
    CREATE TABLE [dbo].[Projects] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [ExternalProjectId] NVARCHAR(100) NOT NULL UNIQUE,
        [Name] NVARCHAR(500) NOT NULL,
        [Description] NVARCHAR(MAX) NULL,
        [ClientId] NVARCHAR(100) NOT NULL,
        [ClientName] NVARCHAR(255) NOT NULL,
        [Status] NVARCHAR(50) NOT NULL CHECK ([Status] IN ('Planning', 'InProgress', 'OnHold', 'Completed', 'Cancelled')) DEFAULT 'Planning',
        [Progress] INT NOT NULL DEFAULT 0 CHECK ([Progress] >= 0 AND [Progress] <= 100),
        [Budget] DECIMAL(18,2) NOT NULL DEFAULT 0,
        [Spent] DECIMAL(18,2) NOT NULL DEFAULT 0,
        [StartDate] DATETIME2 NULL,
        [Deadline] DATETIME2 NULL,
        [ProjectManagerId] NVARCHAR(100) NULL,
        [ProjectManagerName] NVARCHAR(255) NULL,
        [TeamMembers] NVARCHAR(MAX) NULL, -- JSON
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL,
        [LastSyncedAt] DATETIME2 NULL
    );

    CREATE NONCLUSTERED INDEX IX_Projects_ExternalProjectId ON [dbo].[Projects]([ExternalProjectId]);
    CREATE NONCLUSTERED INDEX IX_Projects_Status ON [dbo].[Projects]([Status]);
    CREATE NONCLUSTERED INDEX IX_Projects_ClientId ON [dbo].[Projects]([ClientId]);
END
GO

-- =============================================
-- Clients (OnePage CRM)
-- =============================================

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Clients')
BEGIN
    CREATE TABLE [dbo].[Clients] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [ExternalClientId] NVARCHAR(100) NOT NULL UNIQUE,
        [Name] NVARCHAR(255) NOT NULL,
        [CompanyName] NVARCHAR(255) NULL,
        [Email] NVARCHAR(255) NULL,
        [Phone] NVARCHAR(50) NULL,
        [Industry] NVARCHAR(100) NOT NULL,
        [Status] NVARCHAR(50) NOT NULL CHECK ([Status] IN ('Active', 'Inactive', 'Prospect', 'Churned')) DEFAULT 'Active',
        [Value] DECIMAL(18,2) NOT NULL DEFAULT 0,
        [Satisfaction] INT NULL CHECK ([Satisfaction] >= 0 AND [Satisfaction] <= 100),
        [LastContactDate] DATETIME2 NULL,
        [AccountManagerId] NVARCHAR(100) NULL,
        [AccountManagerName] NVARCHAR(255) NULL,
        [Address] NVARCHAR(500) NULL,
        [City] NVARCHAR(100) NULL,
        [Country] NVARCHAR(100) NULL,
        [Notes] NVARCHAR(MAX) NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL,
        [LastSyncedAt] DATETIME2 NULL
    );

    CREATE NONCLUSTERED INDEX IX_Clients_ExternalClientId ON [dbo].[Clients]([ExternalClientId]);
    CREATE NONCLUSTERED INDEX IX_Clients_Status ON [dbo].[Clients]([Status]);
    CREATE NONCLUSTERED INDEX IX_Clients_Industry ON [dbo].[Clients]([Industry]);
END
GO

-- =============================================
-- Builds (Azure DevOps)
-- =============================================

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Builds')
BEGIN
    CREATE TABLE [dbo].[Builds] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [ExternalBuildId] NVARCHAR(100) NOT NULL UNIQUE,
        [BuildNumber] INT NOT NULL,
        [Status] NVARCHAR(50) NOT NULL CHECK ([Status] IN ('Success', 'Failed', 'InProgress', 'Cancelled')) DEFAULT 'InProgress',
        [Branch] NVARCHAR(255) NOT NULL,
        [Commit] NVARCHAR(100) NULL,
        [AuthorId] NVARCHAR(100) NULL,
        [AuthorName] NVARCHAR(255) NULL,
        [AuthorEmail] NVARCHAR(255) NULL,
        [Duration] INT NOT NULL DEFAULT 0, -- in seconds
        [QueueTime] INT NULL, -- in seconds
        [StartTime] DATETIME2 NULL,
        [FinishTime] DATETIME2 NULL,
        [BuildDefinitionId] NVARCHAR(100) NULL,
        [BuildDefinitionName] NVARCHAR(255) NULL,
        [Repository] NVARCHAR(255) NULL,
        [ErrorMessage] NVARCHAR(MAX) NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [LastSyncedAt] DATETIME2 NULL
    );

    CREATE NONCLUSTERED INDEX IX_Builds_ExternalBuildId ON [dbo].[Builds]([ExternalBuildId]);
    CREATE NONCLUSTERED INDEX IX_Builds_Status ON [dbo].[Builds]([Status]);
    CREATE NONCLUSTERED INDEX IX_Builds_Branch ON [dbo].[Builds]([Branch]);
    CREATE NONCLUSTERED INDEX IX_Builds_StartTime ON [dbo].[Builds]([StartTime]);
END
GO

-- =============================================
-- Quality Scores
-- =============================================

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'QualityScores')
BEGIN
    CREATE TABLE [dbo].[QualityScores] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [Category] NVARCHAR(100) NOT NULL,
        [Score] INT NOT NULL CHECK ([Score] >= 0 AND [Score] <= 100),
        [Target] INT NOT NULL CHECK ([Target] >= 0 AND [Target] <= 100),
        [Issues] INT NOT NULL DEFAULT 0,
        [CriticalIssues] INT NULL,
        [Trend] NVARCHAR(50) NOT NULL CHECK ([Trend] IN ('Improving', 'Stable', 'Declining')) DEFAULT 'Stable',
        [OverallScore] INT NULL,
        [TestCoverage] INT NULL,
        [CodeQuality] INT NULL,
        [PerformanceScore] INT NULL,
        [SecurityScore] INT NULL,
        [BugDensity] INT NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL
    );

    CREATE NONCLUSTERED INDEX IX_QualityScores_Category ON [dbo].[QualityScores]([Category]);
    CREATE NONCLUSTERED INDEX IX_QualityScores_CreatedAt ON [dbo].[QualityScores]([CreatedAt]);
END
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'QualityRecommendations')
BEGIN
    CREATE TABLE [dbo].[QualityRecommendations] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [Category] NVARCHAR(100) NOT NULL,
        [Severity] NVARCHAR(50) NOT NULL CHECK ([Severity] IN ('Low', 'Medium', 'High', 'Critical')) DEFAULT 'Medium',
        [Title] NVARCHAR(500) NOT NULL,
        [Description] NVARCHAR(MAX) NULL,
        [ProjectName] NVARCHAR(255) NULL,
        [AssignedTo] NVARCHAR(255) NULL,
        [ActionItems] NVARCHAR(MAX) NULL, -- JSON
        [EstimatedImpact] INT NOT NULL CHECK ([EstimatedImpact] >= 0 AND [EstimatedImpact] <= 100),
        [Priority] INT NOT NULL,
        [Status] NVARCHAR(50) NOT NULL CHECK ([Status] IN ('Open', 'InProgress', 'Completed', 'Dismissed')) DEFAULT 'Open',
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL
    );

    CREATE NONCLUSTERED INDEX IX_QualityRecommendations_Category ON [dbo].[QualityRecommendations]([Category]);
    CREATE NONCLUSTERED INDEX IX_QualityRecommendations_Status ON [dbo].[QualityRecommendations]([Status]);
    CREATE NONCLUSTERED INDEX IX_QualityRecommendations_Severity ON [dbo].[QualityRecommendations]([Severity]);
END
GO

-- =============================================
-- Meetings & Notes
-- =============================================

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Meetings')
BEGIN
    CREATE TABLE [dbo].[Meetings] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [Title] NVARCHAR(500) NOT NULL,
        [Description] NVARCHAR(MAX) NULL,
        [MeetingType] NVARCHAR(100) NOT NULL,
        [StartTime] DATETIME2 NOT NULL,
        [EndTime] DATETIME2 NOT NULL,
        [Status] NVARCHAR(50) NOT NULL CHECK ([Status] IN ('Scheduled', 'InProgress', 'Completed', 'Cancelled')) DEFAULT 'Scheduled',
        [TeamId] NVARCHAR(50) NULL,
        [Participants] NVARCHAR(MAX) NULL, -- JSON
        [Location] NVARCHAR(255) NULL,
        [MeetingLink] NVARCHAR(500) NULL,
        [Agenda] NVARCHAR(MAX) NULL,
        [Summary] NVARCHAR(MAX) NULL,
        [CreatedBy] NVARCHAR(255) NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL
    );

    CREATE NONCLUSTERED INDEX IX_Meetings_StartTime ON [dbo].[Meetings]([StartTime]);
    CREATE NONCLUSTERED INDEX IX_Meetings_TeamId ON [dbo].[Meetings]([TeamId]);
    CREATE NONCLUSTERED INDEX IX_Meetings_Status ON [dbo].[Meetings]([Status]);
END
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Notes')
BEGIN
    CREATE TABLE [dbo].[Notes] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [Title] NVARCHAR(500) NOT NULL,
        [Content] NVARCHAR(MAX) NOT NULL,
        [Category] NVARCHAR(100) NULL,
        [TeamId] NVARCHAR(50) NULL,
        [MeetingId] UNIQUEIDENTIFIER NULL FOREIGN KEY REFERENCES [Meetings]([Id]) ON DELETE SET NULL,
        [Tags] NVARCHAR(MAX) NULL, -- JSON
        [IsPinned] BIT NOT NULL DEFAULT 0,
        [IsAiEnhanced] BIT NOT NULL DEFAULT 0,
        [CreatedBy] NVARCHAR(255) NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL
    );

    CREATE NONCLUSTERED INDEX IX_Notes_TeamId ON [dbo].[Notes]([TeamId]);
    CREATE NONCLUSTERED INDEX IX_Notes_MeetingId ON [dbo].[Notes]([MeetingId]);
    CREATE NONCLUSTERED INDEX IX_Notes_Category ON [dbo].[Notes]([Category]);
    CREATE NONCLUSTERED INDEX IX_Notes_CreatedAt ON [dbo].[Notes]([CreatedAt]);
END
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Tasks')
BEGIN
    CREATE TABLE [dbo].[Tasks] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [Title] NVARCHAR(500) NOT NULL,
        [Description] NVARCHAR(MAX) NULL,
        [Status] NVARCHAR(50) NOT NULL CHECK ([Status] IN ('Todo', 'InProgress', 'Completed', 'Cancelled')) DEFAULT 'Todo',
        [Priority] NVARCHAR(50) NOT NULL CHECK ([Priority] IN ('Low', 'Medium', 'High', 'Critical')) DEFAULT 'Medium',
        [TeamId] NVARCHAR(50) NULL,
        [MeetingId] UNIQUEIDENTIFIER NULL FOREIGN KEY REFERENCES [Meetings]([Id]) ON DELETE SET NULL,
        [AssignedTo] NVARCHAR(255) NULL,
        [DueDate] DATETIME2 NULL,
        [Tags] NVARCHAR(MAX) NULL, -- JSON
        [CreatedBy] NVARCHAR(255) NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL,
        [CompletedAt] DATETIME2 NULL
    );

    CREATE NONCLUSTERED INDEX IX_Tasks_TeamId ON [dbo].[Tasks]([TeamId]);
    CREATE NONCLUSTERED INDEX IX_Tasks_MeetingId ON [dbo].[Tasks]([MeetingId]);
    CREATE NONCLUSTERED INDEX IX_Tasks_Status ON [dbo].[Tasks]([Status]);
    CREATE NONCLUSTERED INDEX IX_Tasks_AssignedTo ON [dbo].[Tasks]([AssignedTo]);
    CREATE NONCLUSTERED INDEX IX_Tasks_DueDate ON [dbo].[Tasks]([DueDate]);
END
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ActionPoints')
BEGIN
    CREATE TABLE [dbo].[ActionPoints] (
        [Id] UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        [Description] NVARCHAR(1000) NOT NULL,
        [Status] NVARCHAR(50) NOT NULL CHECK ([Status] IN ('Pending', 'InProgress', 'Completed')) DEFAULT 'Pending',
        [Priority] NVARCHAR(50) NOT NULL CHECK ([Priority] IN ('Low', 'Medium', 'High')) DEFAULT 'Medium',
        [MeetingId] UNIQUEIDENTIFIER NULL FOREIGN KEY REFERENCES [Meetings]([Id]) ON DELETE CASCADE,
        [NoteId] UNIQUEIDENTIFIER NULL FOREIGN KEY REFERENCES [Notes]([Id]) ON DELETE CASCADE,
        [AssignedTo] NVARCHAR(255) NULL,
        [DueDate] DATETIME2 NULL,
        [ConvertedToTaskId] UNIQUEIDENTIFIER NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL
    );

    CREATE NONCLUSTERED INDEX IX_ActionPoints_MeetingId ON [dbo].[ActionPoints]([MeetingId]);
    CREATE NONCLUSTERED INDEX IX_ActionPoints_NoteId ON [dbo].[ActionPoints]([NoteId]);
    CREATE NONCLUSTERED INDEX IX_ActionPoints_Status ON [dbo].[ActionPoints]([Status]);
END
GO

PRINT 'All tables created successfully';
