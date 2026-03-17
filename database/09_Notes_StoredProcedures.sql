-- =============================================
-- NOTES & MEETING MANAGEMENT STORED PROCEDURES
-- =============================================
-- Version: 1.0
-- Created: 2026-02-05
-- Description: Stored procedures for meetings, notes, tasks, and action points
-- =============================================

USE [BIPulseDashboard]
GO

PRINT '========================================';
PRINT 'CREATING NOTES & MEETING STORED PROCEDURES';
PRINT '========================================';
PRINT '';

-- =============================================
-- MEETINGS PROCEDURES
-- =============================================

-- =============================================
-- 1. usp_GetMeetings
-- Description: Gets paginated list of meetings
-- =============================================
IF OBJECT_ID('dbo.usp_GetMeetings', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetMeetings;
GO

CREATE PROCEDURE dbo.usp_GetMeetings
    @PageNumber INT = 1,
    @PageSize INT = 20,
    @Status NVARCHAR(50) = NULL,
    @Type NVARCHAR(50) = NULL,
    @Organizer NVARCHAR(100) = NULL,
    @FromDate DATETIME = NULL,
    @ToDate DATETIME = NULL,
    @SearchTerm NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;
    
    -- Get total count
    DECLARE @TotalCount INT;
    
    SELECT @TotalCount = COUNT(*)
    FROM Meetings
    WHERE IsDeleted = 0
        AND (@Status IS NULL OR Status = @Status)
        AND (@Type IS NULL OR Type = @Type)
        AND (@Organizer IS NULL OR Organizer = @Organizer)
        AND (@FromDate IS NULL OR MeetingDate >= @FromDate)
        AND (@ToDate IS NULL OR MeetingDate <= @ToDate)
        AND (
            @SearchTerm IS NULL 
            OR Title LIKE '%' + @SearchTerm + '%'
            OR Description LIKE '%' + @SearchTerm + '%'
        );
    
    -- Get paginated results
    SELECT 
        Id,
        MeetingId,
        Title,
        Description,
        MeetingDate,
        Duration,
        Type,
        Status,
        Location,
        IsVirtual,
        MeetingLink,
        Attendees,
        AttendeeNames,
        Organizer,
        OrganizerName,
        Agenda,
        RecurrenceRule,
        ParentMeetingId,
        CreatedAt,
        UpdatedAt,
        CreatedBy,
        UpdatedBy,
        @TotalCount AS TotalCount,
        @PageNumber AS PageNumber,
        @PageSize AS PageSize,
        -- Additional calculated fields
        (SELECT COUNT(*) FROM Notes WHERE MeetingId = Meetings.Id AND IsDeleted = 0) AS NotesCount,
        (SELECT COUNT(*) FROM Tasks WHERE MeetingId = Meetings.Id AND IsDeleted = 0) AS TasksCount,
        (SELECT COUNT(*) FROM ActionPoints WHERE MeetingId = Meetings.Id AND IsDeleted = 0) AS ActionPointsCount
    FROM Meetings
    WHERE IsDeleted = 0
        AND (@Status IS NULL OR Status = @Status)
        AND (@Type IS NULL OR Type = @Type)
        AND (@Organizer IS NULL OR Organizer = @Organizer)
        AND (@FromDate IS NULL OR MeetingDate >= @FromDate)
        AND (@ToDate IS NULL OR MeetingDate <= @ToDate)
        AND (
            @SearchTerm IS NULL 
            OR Title LIKE '%' + @SearchTerm + '%'
            OR Description LIKE '%' + @SearchTerm + '%'
        )
    ORDER BY MeetingDate DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- =============================================
-- 2. usp_GetMeetingById
-- Description: Gets a single meeting with full details
-- =============================================
IF OBJECT_ID('dbo.usp_GetMeetingById', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetMeetingById;
GO

CREATE PROCEDURE dbo.usp_GetMeetingById
    @MeetingId NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        Id,
        MeetingId,
        Title,
        Description,
        MeetingDate,
        Duration,
        Type,
        Status,
        Location,
        IsVirtual,
        MeetingLink,
        Attendees,
        AttendeeNames,
        Organizer,
        OrganizerName,
        Agenda,
        RecurrenceRule,
        ParentMeetingId,
        CreatedAt,
        UpdatedAt,
        CreatedBy,
        UpdatedBy,
        (SELECT COUNT(*) FROM Notes WHERE MeetingId = Meetings.Id AND IsDeleted = 0) AS NotesCount,
        (SELECT COUNT(*) FROM Tasks WHERE MeetingId = Meetings.Id AND IsDeleted = 0) AS TasksCount,
        (SELECT COUNT(*) FROM ActionPoints WHERE MeetingId = Meetings.Id AND IsDeleted = 0) AS ActionPointsCount
    FROM Meetings
    WHERE MeetingId = @MeetingId
        AND IsDeleted = 0;
END
GO

-- =============================================
-- 3. usp_GetCalendarEvents
-- Description: Gets meetings and tasks for calendar view
-- =============================================
IF OBJECT_ID('dbo.usp_GetCalendarEvents', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetCalendarEvents;
GO

CREATE PROCEDURE dbo.usp_GetCalendarEvents
    @Year INT,
    @Month INT,
    @UserId NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @StartDate DATETIME = DATEFROMPARTS(@Year, @Month, 1);
    DECLARE @EndDate DATETIME = DATEADD(MONTH, 1, @StartDate);
    
    -- Get meetings
    SELECT 
        'meeting' AS EventType,
        MeetingId AS EventId,
        Title,
        MeetingDate AS StartDate,
        DATEADD(MINUTE, ISNULL(Duration, 60), MeetingDate) AS EndDate,
        Description,
        Status,
        Location,
        IsVirtual,
        Type AS Category,
        OrganizerName AS Owner
    FROM Meetings
    WHERE IsDeleted = 0
        AND MeetingDate >= @StartDate
        AND MeetingDate < @EndDate
    
    UNION ALL
    
    -- Get tasks with due dates
    SELECT 
        'task' AS EventType,
        TaskId AS EventId,
        Title,
        DueDate AS StartDate,
        DueDate AS EndDate,
        Description,
        Status,
        NULL AS Location,
        0 AS IsVirtual,
        Category,
        AssignedToName AS Owner
    FROM Tasks
    WHERE IsDeleted = 0
        AND DueDate IS NOT NULL
        AND DueDate >= @StartDate
        AND DueDate < @EndDate
        AND (@UserId IS NULL OR AssignedTo = @UserId)
    
    ORDER BY StartDate;
END
GO

-- =============================================
-- NOTES PROCEDURES
-- =============================================

-- =============================================
-- 4. usp_GetNotes
-- Description: Gets paginated list of notes
-- =============================================
IF OBJECT_ID('dbo.usp_GetNotes', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetNotes;
GO

CREATE PROCEDURE dbo.usp_GetNotes
    @PageNumber INT = 1,
    @PageSize INT = 20,
    @MeetingId UNIQUEIDENTIFIER = NULL,
    @CreatedBy NVARCHAR(100) = NULL,
    @Category NVARCHAR(100) = NULL,
    @SearchTerm NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;
    
    -- Get total count
    DECLARE @TotalCount INT;
    
    SELECT @TotalCount = COUNT(*)
    FROM Notes
    WHERE IsDeleted = 0
        AND (@MeetingId IS NULL OR MeetingId = @MeetingId)
        AND (@CreatedBy IS NULL OR CreatedBy = @CreatedBy)
        AND (@Category IS NULL OR Category = @Category)
        AND (
            @SearchTerm IS NULL 
            OR Title LIKE '%' + @SearchTerm + '%'
            OR Content LIKE '%' + @SearchTerm + '%'
        );
    
    -- Get paginated results
    SELECT 
        n.Id,
        n.NoteId,
        n.MeetingId,
        m.Title AS MeetingTitle,
        m.MeetingDate,
        n.Title,
        n.Content,
        n.ContentHtml,
        n.Summary,
        n.KeyPoints,
        n.IsAIEnhanced,
        n.AIProcessedAt,
        n.Tags,
        n.Category,
        n.IsPrivate,
        n.SharedWith,
        n.AttachmentsCount,
        n.CreatedAt,
        n.UpdatedAt,
        n.CreatedBy,
        n.CreatedByName,
        n.UpdatedBy,
        @TotalCount AS TotalCount,
        @PageNumber AS PageNumber,
        @PageSize AS PageSize,
        (SELECT COUNT(*) FROM ActionPoints WHERE NoteId = n.Id AND IsDeleted = 0) AS ActionPointsCount,
        (SELECT COUNT(*) FROM Tasks WHERE NoteId = n.Id AND IsDeleted = 0) AS TasksCount
    FROM Notes n
    LEFT JOIN Meetings m ON n.MeetingId = m.Id AND m.IsDeleted = 0
    WHERE n.IsDeleted = 0
        AND (@MeetingId IS NULL OR n.MeetingId = @MeetingId)
        AND (@CreatedBy IS NULL OR n.CreatedBy = @CreatedBy)
        AND (@Category IS NULL OR n.Category = @Category)
        AND (
            @SearchTerm IS NULL 
            OR n.Title LIKE '%' + @SearchTerm + '%'
            OR n.Content LIKE '%' + @SearchTerm + '%'
        )
    ORDER BY n.CreatedAt DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- =============================================
-- 5. usp_GetNoteById
-- Description: Gets a single note with full details
-- =============================================
IF OBJECT_ID('dbo.usp_GetNoteById', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetNoteById;
GO

CREATE PROCEDURE dbo.usp_GetNoteById
    @NoteId NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        n.Id,
        n.NoteId,
        n.MeetingId,
        m.Title AS MeetingTitle,
        m.MeetingDate,
        n.Title,
        n.Content,
        n.ContentHtml,
        n.Summary,
        n.KeyPoints,
        n.IsAIEnhanced,
        n.AIProcessedAt,
        n.Tags,
        n.Category,
        n.IsPrivate,
        n.SharedWith,
        n.AttachmentsCount,
        n.CreatedAt,
        n.UpdatedAt,
        n.CreatedBy,
        n.CreatedByName,
        n.UpdatedBy,
        (SELECT COUNT(*) FROM ActionPoints WHERE NoteId = n.Id AND IsDeleted = 0) AS ActionPointsCount,
        (SELECT COUNT(*) FROM Tasks WHERE NoteId = n.Id AND IsDeleted = 0) AS TasksCount
    FROM Notes n
    LEFT JOIN Meetings m ON n.MeetingId = m.Id AND m.IsDeleted = 0
    WHERE n.NoteId = @NoteId
        AND n.IsDeleted = 0;
END
GO

-- =============================================
-- TASKS PROCEDURES
-- =============================================

-- =============================================
-- 6. usp_GetTasks
-- Description: Gets paginated list of tasks
-- =============================================
IF OBJECT_ID('dbo.usp_GetTasks', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetTasks;
GO

CREATE PROCEDURE dbo.usp_GetTasks
    @PageNumber INT = 1,
    @PageSize INT = 20,
    @Status NVARCHAR(50) = NULL,
    @Priority NVARCHAR(50) = NULL,
    @AssignedTo NVARCHAR(100) = NULL,
    @MeetingId UNIQUEIDENTIFIER = NULL,
    @DueDateFrom DATETIME = NULL,
    @DueDateTo DATETIME = NULL,
    @SearchTerm NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;
    
    -- Get total count
    DECLARE @TotalCount INT;
    
    SELECT @TotalCount = COUNT(*)
    FROM Tasks
    WHERE IsDeleted = 0
        AND (@Status IS NULL OR Status = @Status)
        AND (@Priority IS NULL OR Priority = @Priority)
        AND (@AssignedTo IS NULL OR AssignedTo = @AssignedTo)
        AND (@MeetingId IS NULL OR MeetingId = @MeetingId)
        AND (@DueDateFrom IS NULL OR DueDate >= @DueDateFrom)
        AND (@DueDateTo IS NULL OR DueDate <= @DueDateTo)
        AND (
            @SearchTerm IS NULL 
            OR Title LIKE '%' + @SearchTerm + '%'
            OR Description LIKE '%' + @SearchTerm + '%'
        );
    
    -- Get paginated results
    SELECT 
        t.Id,
        t.TaskId,
        t.NoteId,
        n.Title AS NoteTitle,
        t.MeetingId,
        m.Title AS MeetingTitle,
        m.MeetingDate,
        t.Title,
        t.Description,
        t.Status,
        t.Priority,
        t.DueDate,
        t.CompletedAt,
        t.AssignedTo,
        t.AssignedToName,
        t.EstimatedHours,
        t.ActualHours,
        t.Tags,
        t.Category,
        t.ParentTaskId,
        t.CreatedAt,
        t.UpdatedAt,
        t.CreatedBy,
        t.UpdatedBy,
        @TotalCount AS TotalCount,
        @PageNumber AS PageNumber,
        @PageSize AS PageSize,
        -- Calculate if overdue
        CASE 
            WHEN t.DueDate < GETDATE() AND t.Status NOT IN ('Completed', 'Cancelled') 
            THEN 1 
            ELSE 0 
        END AS IsOverdue
    FROM Tasks t
    LEFT JOIN Notes n ON t.NoteId = n.Id AND n.IsDeleted = 0
    LEFT JOIN Meetings m ON t.MeetingId = m.Id AND m.IsDeleted = 0
    WHERE t.IsDeleted = 0
        AND (@Status IS NULL OR t.Status = @Status)
        AND (@Priority IS NULL OR t.Priority = @Priority)
        AND (@AssignedTo IS NULL OR t.AssignedTo = @AssignedTo)
        AND (@MeetingId IS NULL OR t.MeetingId = @MeetingId)
        AND (@DueDateFrom IS NULL OR t.DueDate >= @DueDateFrom)
        AND (@DueDateTo IS NULL OR t.DueDate <= @DueDateTo)
        AND (
            @SearchTerm IS NULL 
            OR t.Title LIKE '%' + @SearchTerm + '%'
            OR t.Description LIKE '%' + @SearchTerm + '%'
        )
    ORDER BY 
        CASE 
            WHEN t.DueDate < GETDATE() AND t.Status NOT IN ('Completed', 'Cancelled') THEN 1
            ELSE 2
        END,
        CASE t.Priority
            WHEN 'Critical' THEN 1
            WHEN 'High' THEN 2
            WHEN 'Medium' THEN 3
            WHEN 'Low' THEN 4
        END,
        t.DueDate
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- =============================================
-- 7. usp_GetTaskById
-- Description: Gets a single task with full details
-- =============================================
IF OBJECT_ID('dbo.usp_GetTaskById', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetTaskById;
GO

CREATE PROCEDURE dbo.usp_GetTaskById
    @TaskId NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        t.Id,
        t.TaskId,
        t.NoteId,
        n.Title AS NoteTitle,
        t.MeetingId,
        m.Title AS MeetingTitle,
        m.MeetingDate,
        t.Title,
        t.Description,
        t.Status,
        t.Priority,
        t.DueDate,
        t.CompletedAt,
        t.AssignedTo,
        t.AssignedToName,
        t.EstimatedHours,
        t.ActualHours,
        t.Tags,
        t.Category,
        t.ParentTaskId,
        t.CreatedAt,
        t.UpdatedAt,
        t.CreatedBy,
        t.UpdatedBy,
        CASE 
            WHEN t.DueDate < GETDATE() AND t.Status NOT IN ('Completed', 'Cancelled') 
            THEN 1 
            ELSE 0 
        END AS IsOverdue
    FROM Tasks t
    LEFT JOIN Notes n ON t.NoteId = n.Id AND n.IsDeleted = 0
    LEFT JOIN Meetings m ON t.MeetingId = m.Id AND m.IsDeleted = 0
    WHERE t.TaskId = @TaskId
        AND t.IsDeleted = 0;
END
GO

-- =============================================
-- ACTION POINTS PROCEDURES
-- =============================================

-- =============================================
-- 8. usp_GetActionPoints
-- Description: Gets paginated list of action points
-- =============================================
IF OBJECT_ID('dbo.usp_GetActionPoints', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetActionPoints;
GO

CREATE PROCEDURE dbo.usp_GetActionPoints
    @PageNumber INT = 1,
    @PageSize INT = 50,
    @NoteId UNIQUEIDENTIFIER = NULL,
    @MeetingId UNIQUEIDENTIFIER = NULL,
    @Status NVARCHAR(50) = NULL,
    @AssignedTo NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;
    
    -- Get total count
    DECLARE @TotalCount INT;
    
    SELECT @TotalCount = COUNT(*)
    FROM ActionPoints
    WHERE IsDeleted = 0
        AND (@NoteId IS NULL OR NoteId = @NoteId)
        AND (@MeetingId IS NULL OR MeetingId = @MeetingId)
        AND (@Status IS NULL OR Status = @Status)
        AND (@AssignedTo IS NULL OR AssignedTo = @AssignedTo);
    
    -- Get paginated results
    SELECT 
        ap.Id,
        ap.ActionPointId,
        ap.NoteId,
        n.Title AS NoteTitle,
        ap.MeetingId,
        m.Title AS MeetingTitle,
        m.MeetingDate,
        ap.Description,
        ap.Status,
        ap.Priority,
        ap.AssignedTo,
        ap.AssignedToName,
        ap.DueDate,
        ap.CompletedAt,
        ap.LinkedTaskId,
        ap.IsAIExtracted,
        ap.ExtractedAt,
        ap.CreatedAt,
        ap.UpdatedAt,
        ap.CreatedBy,
        ap.UpdatedBy,
        @TotalCount AS TotalCount,
        @PageNumber AS PageNumber,
        @PageSize AS PageSize
    FROM ActionPoints ap
    LEFT JOIN Notes n ON ap.NoteId = n.Id AND n.IsDeleted = 0
    LEFT JOIN Meetings m ON ap.MeetingId = m.Id AND m.IsDeleted = 0
    WHERE ap.IsDeleted = 0
        AND (@NoteId IS NULL OR ap.NoteId = @NoteId)
        AND (@MeetingId IS NULL OR ap.MeetingId = @MeetingId)
        AND (@Status IS NULL OR ap.Status = @Status)
        AND (@AssignedTo IS NULL OR ap.AssignedTo = @AssignedTo)
    ORDER BY ap.CreatedAt DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- =============================================
-- Grant Permissions
-- =============================================
IF EXISTS (SELECT 1 FROM sys.database_principals WHERE name = 'BIPulseAppUser')
BEGIN
    GRANT EXECUTE ON dbo.usp_GetMeetings TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_GetMeetingById TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_GetCalendarEvents TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_GetNotes TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_GetNoteById TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_GetTasks TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_GetTaskById TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_GetActionPoints TO [BIPulseAppUser];
    
    PRINT 'Permissions granted to BIPulseAppUser';
END
GO

PRINT '';
PRINT '========================================';
PRINT 'ALL STORED PROCEDURES CREATED';
PRINT '========================================';
PRINT 'Total: 8 procedures';
PRINT '  - 3 Meetings procedures';
PRINT '  - 2 Notes procedures';
PRINT '  - 2 Tasks procedures';
PRINT '  - 1 ActionPoints procedure';
PRINT '';
GO
