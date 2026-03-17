-- =============================================
-- NOTES & MEETING MANAGEMENT - CUD PROCEDURES
-- =============================================
-- Version: 1.0
-- Created: 2026-02-05
-- Description: CREATE, UPDATE, DELETE stored procedures for meetings, notes, tasks, and action points
-- =============================================

USE [BIPulseDashboard]
GO

PRINT '========================================';
PRINT 'CREATING NOTES CUD STORED PROCEDURES';
PRINT '========================================';
PRINT '';

-- =============================================
-- MEETINGS CUD PROCEDURES
-- =============================================

-- =============================================
-- 1. usp_CreateMeeting
-- =============================================
IF OBJECT_ID('dbo.usp_CreateMeeting', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_CreateMeeting;
GO

CREATE PROCEDURE dbo.usp_CreateMeeting
    @MeetingId NVARCHAR(50),
    @Title NVARCHAR(255),
    @Description NVARCHAR(MAX) = NULL,
    @MeetingDate DATETIME,
    @Duration INT = NULL,
    @Type NVARCHAR(50),
    @Location NVARCHAR(255) = NULL,
    @IsVirtual BIT = 1,
    @MeetingLink NVARCHAR(500) = NULL,
    @Attendees NVARCHAR(MAX) = NULL,
    @AttendeeNames NVARCHAR(MAX) = NULL,
    @Organizer NVARCHAR(100) = NULL,
    @OrganizerName NVARCHAR(100) = NULL,
    @Agenda NVARCHAR(MAX) = NULL,
    @RecurrenceRule NVARCHAR(500) = NULL,
    @CreatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        DECLARE @NewId UNIQUEIDENTIFIER = NEWID();
        
        INSERT INTO Meetings (
            Id, MeetingId, Title, Description, MeetingDate, Duration, Type, Status,
            Location, IsVirtual, MeetingLink, Attendees, AttendeeNames,
            Organizer, OrganizerName, Agenda, RecurrenceRule,
            CreatedAt, UpdatedAt, CreatedBy, UpdatedBy, IsDeleted
        )
        VALUES (
            @NewId, @MeetingId, @Title, @Description, @MeetingDate, @Duration, @Type, 'Scheduled',
            @Location, @IsVirtual, @MeetingLink, @Attendees, @AttendeeNames,
            @Organizer, @OrganizerName, @Agenda, @RecurrenceRule,
            GETDATE(), GETDATE(), @CreatedBy, @CreatedBy, 0
        );
        
        SELECT 
            1 AS Success,
            'Meeting created successfully' AS Message,
            @MeetingId AS MeetingId,
            @NewId AS Id;
    END TRY
    BEGIN CATCH
        SELECT 
            0 AS Success,
            ERROR_MESSAGE() AS Message,
            NULL AS MeetingId,
            NULL AS Id;
    END CATCH
END
GO

-- =============================================
-- 2. usp_UpdateMeeting
-- =============================================
IF OBJECT_ID('dbo.usp_UpdateMeeting', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_UpdateMeeting;
GO

CREATE PROCEDURE dbo.usp_UpdateMeeting
    @MeetingId NVARCHAR(50),
    @Title NVARCHAR(255) = NULL,
    @Description NVARCHAR(MAX) = NULL,
    @MeetingDate DATETIME = NULL,
    @Duration INT = NULL,
    @Type NVARCHAR(50) = NULL,
    @Status NVARCHAR(50) = NULL,
    @Location NVARCHAR(255) = NULL,
    @IsVirtual BIT = NULL,
    @MeetingLink NVARCHAR(500) = NULL,
    @Attendees NVARCHAR(MAX) = NULL,
    @AttendeeNames NVARCHAR(MAX) = NULL,
    @Agenda NVARCHAR(MAX) = NULL,
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        UPDATE Meetings
        SET
            Title = ISNULL(@Title, Title),
            Description = CASE WHEN @Description IS NOT NULL THEN @Description ELSE Description END,
            MeetingDate = ISNULL(@MeetingDate, MeetingDate),
            Duration = CASE WHEN @Duration IS NOT NULL THEN @Duration ELSE Duration END,
            Type = ISNULL(@Type, Type),
            Status = ISNULL(@Status, Status),
            Location = CASE WHEN @Location IS NOT NULL THEN @Location ELSE Location END,
            IsVirtual = ISNULL(@IsVirtual, IsVirtual),
            MeetingLink = CASE WHEN @MeetingLink IS NOT NULL THEN @MeetingLink ELSE MeetingLink END,
            Attendees = CASE WHEN @Attendees IS NOT NULL THEN @Attendees ELSE Attendees END,
            AttendeeNames = CASE WHEN @AttendeeNames IS NOT NULL THEN @AttendeeNames ELSE AttendeeNames END,
            Agenda = CASE WHEN @Agenda IS NOT NULL THEN @Agenda ELSE Agenda END,
            UpdatedAt = GETDATE(),
            UpdatedBy = @UpdatedBy
        WHERE MeetingId = @MeetingId
            AND IsDeleted = 0;
        
        IF @@ROWCOUNT > 0
            SELECT 1 AS Success, 'Meeting updated successfully' AS Message;
        ELSE
            SELECT 0 AS Success, 'Meeting not found' AS Message;
    END TRY
    BEGIN CATCH
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- =============================================
-- 3. usp_DeleteMeeting
-- =============================================
IF OBJECT_ID('dbo.usp_DeleteMeeting', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_DeleteMeeting;
GO

CREATE PROCEDURE dbo.usp_DeleteMeeting
    @MeetingId NVARCHAR(50),
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        -- Soft delete
        UPDATE Meetings
        SET
            IsDeleted = 1,
            UpdatedAt = GETDATE(),
            UpdatedBy = @UpdatedBy
        WHERE MeetingId = @MeetingId
            AND IsDeleted = 0;
        
        IF @@ROWCOUNT > 0
            SELECT 1 AS Success, 'Meeting deleted successfully' AS Message;
        ELSE
            SELECT 0 AS Success, 'Meeting not found' AS Message;
    END TRY
    BEGIN CATCH
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- =============================================
-- NOTES CUD PROCEDURES
-- =============================================

-- =============================================
-- 4. usp_CreateNote
-- =============================================
IF OBJECT_ID('dbo.usp_CreateNote', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_CreateNote;
GO

CREATE PROCEDURE dbo.usp_CreateNote
    @NoteId NVARCHAR(50),
    @MeetingId UNIQUEIDENTIFIER = NULL,
    @Title NVARCHAR(255),
    @Content NVARCHAR(MAX),
    @ContentHtml NVARCHAR(MAX) = NULL,
    @Tags NVARCHAR(500) = NULL,
    @Category NVARCHAR(100) = NULL,
    @IsPrivate BIT = 0,
    @SharedWith NVARCHAR(MAX) = NULL,
    @CreatedBy NVARCHAR(100) = NULL,
    @CreatedByName NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        DECLARE @NewId UNIQUEIDENTIFIER = NEWID();
        
        INSERT INTO Notes (
            Id, NoteId, MeetingId, Title, Content, ContentHtml,
            Tags, Category, IsPrivate, SharedWith,
            IsAIEnhanced, AttachmentsCount,
            CreatedAt, UpdatedAt, CreatedBy, CreatedByName, UpdatedBy, IsDeleted
        )
        VALUES (
            @NewId, @NoteId, @MeetingId, @Title, @Content, @ContentHtml,
            @Tags, @Category, @IsPrivate, @SharedWith,
            0, 0,
            GETDATE(), GETDATE(), @CreatedBy, @CreatedByName, @CreatedBy, 0
        );
        
        SELECT 
            1 AS Success,
            'Note created successfully' AS Message,
            @NoteId AS NoteId,
            @NewId AS Id;
    END TRY
    BEGIN CATCH
        SELECT 
            0 AS Success,
            ERROR_MESSAGE() AS Message,
            NULL AS NoteId,
            NULL AS Id;
    END CATCH
END
GO

-- =============================================
-- 5. usp_UpdateNote
-- =============================================
IF OBJECT_ID('dbo.usp_UpdateNote', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_UpdateNote;
GO

CREATE PROCEDURE dbo.usp_UpdateNote
    @NoteId NVARCHAR(50),
    @Title NVARCHAR(255) = NULL,
    @Content NVARCHAR(MAX) = NULL,
    @ContentHtml NVARCHAR(MAX) = NULL,
    @Summary NVARCHAR(MAX) = NULL,
    @KeyPoints NVARCHAR(MAX) = NULL,
    @Tags NVARCHAR(500) = NULL,
    @Category NVARCHAR(100) = NULL,
    @IsPrivate BIT = NULL,
    @SharedWith NVARCHAR(MAX) = NULL,
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        UPDATE Notes
        SET
            Title = ISNULL(@Title, Title),
            Content = ISNULL(@Content, Content),
            ContentHtml = CASE WHEN @ContentHtml IS NOT NULL THEN @ContentHtml ELSE ContentHtml END,
            Summary = CASE WHEN @Summary IS NOT NULL THEN @Summary ELSE Summary END,
            KeyPoints = CASE WHEN @KeyPoints IS NOT NULL THEN @KeyPoints ELSE KeyPoints END,
            Tags = CASE WHEN @Tags IS NOT NULL THEN @Tags ELSE Tags END,
            Category = CASE WHEN @Category IS NOT NULL THEN @Category ELSE Category END,
            IsPrivate = ISNULL(@IsPrivate, IsPrivate),
            SharedWith = CASE WHEN @SharedWith IS NOT NULL THEN @SharedWith ELSE SharedWith END,
            UpdatedAt = GETDATE(),
            UpdatedBy = @UpdatedBy
        WHERE NoteId = @NoteId
            AND IsDeleted = 0;
        
        IF @@ROWCOUNT > 0
            SELECT 1 AS Success, 'Note updated successfully' AS Message;
        ELSE
            SELECT 0 AS Success, 'Note not found' AS Message;
    END TRY
    BEGIN CATCH
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- =============================================
-- 6. usp_UpdateNoteAI
-- =============================================
IF OBJECT_ID('dbo.usp_UpdateNoteAI', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_UpdateNoteAI;
GO

CREATE PROCEDURE dbo.usp_UpdateNoteAI
    @NoteId NVARCHAR(50),
    @Summary NVARCHAR(MAX),
    @KeyPoints NVARCHAR(MAX),
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        UPDATE Notes
        SET
            Summary = @Summary,
            KeyPoints = @KeyPoints,
            IsAIEnhanced = 1,
            AIProcessedAt = GETDATE(),
            UpdatedAt = GETDATE(),
            UpdatedBy = @UpdatedBy
        WHERE NoteId = @NoteId
            AND IsDeleted = 0;
        
        IF @@ROWCOUNT > 0
            SELECT 1 AS Success, 'Note AI enhancement applied' AS Message;
        ELSE
            SELECT 0 AS Success, 'Note not found' AS Message;
    END TRY
    BEGIN CATCH
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- =============================================
-- 7. usp_DeleteNote
-- =============================================
IF OBJECT_ID('dbo.usp_DeleteNote', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_DeleteNote;
GO

CREATE PROCEDURE dbo.usp_DeleteNote
    @NoteId NVARCHAR(50),
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        -- Soft delete
        UPDATE Notes
        SET
            IsDeleted = 1,
            UpdatedAt = GETDATE(),
            UpdatedBy = @UpdatedBy
        WHERE NoteId = @NoteId
            AND IsDeleted = 0;
        
        IF @@ROWCOUNT > 0
            SELECT 1 AS Success, 'Note deleted successfully' AS Message;
        ELSE
            SELECT 0 AS Success, 'Note not found' AS Message;
    END TRY
    BEGIN CATCH
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- =============================================
-- TASKS CUD PROCEDURES
-- =============================================

-- =============================================
-- 8. usp_CreateTask
-- =============================================
IF OBJECT_ID('dbo.usp_CreateTask', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_CreateTask;
GO

CREATE PROCEDURE dbo.usp_CreateTask
    @TaskId NVARCHAR(50),
    @NoteId UNIQUEIDENTIFIER = NULL,
    @MeetingId UNIQUEIDENTIFIER = NULL,
    @Title NVARCHAR(255),
    @Description NVARCHAR(MAX) = NULL,
    @Priority NVARCHAR(50) = 'Medium',
    @DueDate DATETIME = NULL,
    @AssignedTo NVARCHAR(100) = NULL,
    @AssignedToName NVARCHAR(100) = NULL,
    @EstimatedHours DECIMAL(5,2) = NULL,
    @Tags NVARCHAR(500) = NULL,
    @Category NVARCHAR(100) = NULL,
    @ParentTaskId UNIQUEIDENTIFIER = NULL,
    @CreatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        DECLARE @NewId UNIQUEIDENTIFIER = NEWID();
        
        INSERT INTO Tasks (
            Id, TaskId, NoteId, MeetingId, Title, Description, Status, Priority,
            DueDate, AssignedTo, AssignedToName, EstimatedHours,
            Tags, Category, ParentTaskId,
            CreatedAt, UpdatedAt, CreatedBy, UpdatedBy, IsDeleted
        )
        VALUES (
            @NewId, @TaskId, @NoteId, @MeetingId, @Title, @Description, 'NotStarted', @Priority,
            @DueDate, @AssignedTo, @AssignedToName, @EstimatedHours,
            @Tags, @Category, @ParentTaskId,
            GETDATE(), GETDATE(), @CreatedBy, @CreatedBy, 0
        );
        
        SELECT 
            1 AS Success,
            'Task created successfully' AS Message,
            @TaskId AS TaskId,
            @NewId AS Id;
    END TRY
    BEGIN CATCH
        SELECT 
            0 AS Success,
            ERROR_MESSAGE() AS Message,
            NULL AS TaskId,
            NULL AS Id;
    END CATCH
END
GO

-- =============================================
-- 9. usp_UpdateTask
-- =============================================
IF OBJECT_ID('dbo.usp_UpdateTask', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_UpdateTask;
GO

CREATE PROCEDURE dbo.usp_UpdateTask
    @TaskId NVARCHAR(50),
    @Title NVARCHAR(255) = NULL,
    @Description NVARCHAR(MAX) = NULL,
    @Status NVARCHAR(50) = NULL,
    @Priority NVARCHAR(50) = NULL,
    @DueDate DATETIME = NULL,
    @CompletedAt DATETIME = NULL,
    @AssignedTo NVARCHAR(100) = NULL,
    @AssignedToName NVARCHAR(100) = NULL,
    @EstimatedHours DECIMAL(5,2) = NULL,
    @ActualHours DECIMAL(5,2) = NULL,
    @Tags NVARCHAR(500) = NULL,
    @Category NVARCHAR(100) = NULL,
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        UPDATE Tasks
        SET
            Title = ISNULL(@Title, Title),
            Description = CASE WHEN @Description IS NOT NULL THEN @Description ELSE Description END,
            Status = ISNULL(@Status, Status),
            Priority = ISNULL(@Priority, Priority),
            DueDate = CASE WHEN @DueDate IS NOT NULL THEN @DueDate ELSE DueDate END,
            CompletedAt = CASE WHEN @CompletedAt IS NOT NULL THEN @CompletedAt ELSE CompletedAt END,
            AssignedTo = CASE WHEN @AssignedTo IS NOT NULL THEN @AssignedTo ELSE AssignedTo END,
            AssignedToName = CASE WHEN @AssignedToName IS NOT NULL THEN @AssignedToName ELSE AssignedToName END,
            EstimatedHours = CASE WHEN @EstimatedHours IS NOT NULL THEN @EstimatedHours ELSE EstimatedHours END,
            ActualHours = CASE WHEN @ActualHours IS NOT NULL THEN @ActualHours ELSE ActualHours END,
            Tags = CASE WHEN @Tags IS NOT NULL THEN @Tags ELSE Tags END,
            Category = CASE WHEN @Category IS NOT NULL THEN @Category ELSE Category END,
            UpdatedAt = GETDATE(),
            UpdatedBy = @UpdatedBy
        WHERE TaskId = @TaskId
            AND IsDeleted = 0;
        
        IF @@ROWCOUNT > 0
            SELECT 1 AS Success, 'Task updated successfully' AS Message;
        ELSE
            SELECT 0 AS Success, 'Task not found' AS Message;
    END TRY
    BEGIN CATCH
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- =============================================
-- 10. usp_UpdateTaskStatus
-- =============================================
IF OBJECT_ID('dbo.usp_UpdateTaskStatus', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_UpdateTaskStatus;
GO

CREATE PROCEDURE dbo.usp_UpdateTaskStatus
    @TaskId NVARCHAR(50),
    @Status NVARCHAR(50),
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        DECLARE @CompletedAt DATETIME = NULL;
        
        -- Set CompletedAt if status is Completed
        IF @Status = 'Completed'
            SET @CompletedAt = GETDATE();
        
        UPDATE Tasks
        SET
            Status = @Status,
            CompletedAt = @CompletedAt,
            UpdatedAt = GETDATE(),
            UpdatedBy = @UpdatedBy
        WHERE TaskId = @TaskId
            AND IsDeleted = 0;
        
        IF @@ROWCOUNT > 0
            SELECT 1 AS Success, 'Task status updated successfully' AS Message;
        ELSE
            SELECT 0 AS Success, 'Task not found' AS Message;
    END TRY
    BEGIN CATCH
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- =============================================
-- 11. usp_DeleteTask
-- =============================================
IF OBJECT_ID('dbo.usp_DeleteTask', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_DeleteTask;
GO

CREATE PROCEDURE dbo.usp_DeleteTask
    @TaskId NVARCHAR(50),
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        -- Soft delete
        UPDATE Tasks
        SET
            IsDeleted = 1,
            UpdatedAt = GETDATE(),
            UpdatedBy = @UpdatedBy
        WHERE TaskId = @TaskId
            AND IsDeleted = 0;
        
        IF @@ROWCOUNT > 0
            SELECT 1 AS Success, 'Task deleted successfully' AS Message;
        ELSE
            SELECT 0 AS Success, 'Task not found' AS Message;
    END TRY
    BEGIN CATCH
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- =============================================
-- ACTION POINTS CUD PROCEDURES
-- =============================================

-- =============================================
-- 12. usp_CreateActionPoint
-- =============================================
IF OBJECT_ID('dbo.usp_CreateActionPoint', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_CreateActionPoint;
GO

CREATE PROCEDURE dbo.usp_CreateActionPoint
    @ActionPointId NVARCHAR(50),
    @NoteId UNIQUEIDENTIFIER,
    @MeetingId UNIQUEIDENTIFIER = NULL,
    @Description NVARCHAR(MAX),
    @Priority NVARCHAR(50) = 'Medium',
    @AssignedTo NVARCHAR(100) = NULL,
    @AssignedToName NVARCHAR(100) = NULL,
    @DueDate DATETIME = NULL,
    @IsAIExtracted BIT = 0,
    @CreatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        DECLARE @NewId UNIQUEIDENTIFIER = NEWID();
        DECLARE @ExtractedAt DATETIME = CASE WHEN @IsAIExtracted = 1 THEN GETDATE() ELSE NULL END;
        
        INSERT INTO ActionPoints (
            Id, ActionPointId, NoteId, MeetingId, Description, Status, Priority,
            AssignedTo, AssignedToName, DueDate,
            IsAIExtracted, ExtractedAt,
            CreatedAt, UpdatedAt, CreatedBy, UpdatedBy, IsDeleted
        )
        VALUES (
            @NewId, @ActionPointId, @NoteId, @MeetingId, @Description, 'Open', @Priority,
            @AssignedTo, @AssignedToName, @DueDate,
            @IsAIExtracted, @ExtractedAt,
            GETDATE(), GETDATE(), @CreatedBy, @CreatedBy, 0
        );
        
        SELECT 
            1 AS Success,
            'Action point created successfully' AS Message,
            @ActionPointId AS ActionPointId,
            @NewId AS Id;
    END TRY
    BEGIN CATCH
        SELECT 
            0 AS Success,
            ERROR_MESSAGE() AS Message,
            NULL AS ActionPointId,
            NULL AS Id;
    END CATCH
END
GO

-- =============================================
-- 13. usp_UpdateActionPoint
-- =============================================
IF OBJECT_ID('dbo.usp_UpdateActionPoint', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_UpdateActionPoint;
GO

CREATE PROCEDURE dbo.usp_UpdateActionPoint
    @ActionPointId NVARCHAR(50),
    @Description NVARCHAR(MAX) = NULL,
    @Status NVARCHAR(50) = NULL,
    @Priority NVARCHAR(50) = NULL,
    @AssignedTo NVARCHAR(100) = NULL,
    @AssignedToName NVARCHAR(100) = NULL,
    @DueDate DATETIME = NULL,
    @CompletedAt DATETIME = NULL,
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        UPDATE ActionPoints
        SET
            Description = ISNULL(@Description, Description),
            Status = ISNULL(@Status, Status),
            Priority = ISNULL(@Priority, Priority),
            AssignedTo = CASE WHEN @AssignedTo IS NOT NULL THEN @AssignedTo ELSE AssignedTo END,
            AssignedToName = CASE WHEN @AssignedToName IS NOT NULL THEN @AssignedToName ELSE AssignedToName END,
            DueDate = CASE WHEN @DueDate IS NOT NULL THEN @DueDate ELSE DueDate END,
            CompletedAt = CASE WHEN @CompletedAt IS NOT NULL THEN @CompletedAt ELSE CompletedAt END,
            UpdatedAt = GETDATE(),
            UpdatedBy = @UpdatedBy
        WHERE ActionPointId = @ActionPointId
            AND IsDeleted = 0;
        
        IF @@ROWCOUNT > 0
            SELECT 1 AS Success, 'Action point updated successfully' AS Message;
        ELSE
            SELECT 0 AS Success, 'Action point not found' AS Message;
    END TRY
    BEGIN CATCH
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- =============================================
-- 14. usp_DeleteActionPoint
-- =============================================
IF OBJECT_ID('dbo.usp_DeleteActionPoint', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_DeleteActionPoint;
GO

CREATE PROCEDURE dbo.usp_DeleteActionPoint
    @ActionPointId NVARCHAR(50),
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        -- Soft delete
        UPDATE ActionPoints
        SET
            IsDeleted = 1,
            UpdatedAt = GETDATE(),
            UpdatedBy = @UpdatedBy
        WHERE ActionPointId = @ActionPointId
            AND IsDeleted = 0;
        
        IF @@ROWCOUNT > 0
            SELECT 1 AS Success, 'Action point deleted successfully' AS Message;
        ELSE
            SELECT 0 AS Success, 'Action point not found' AS Message;
    END TRY
    BEGIN CATCH
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- =============================================
-- 15. usp_ConvertActionPointToTask
-- =============================================
IF OBJECT_ID('dbo.usp_ConvertActionPointToTask', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_ConvertActionPointToTask;
GO

CREATE PROCEDURE dbo.usp_ConvertActionPointToTask
    @ActionPointId NVARCHAR(50),
    @TaskId NVARCHAR(50),
    @TaskTitle NVARCHAR(255) = NULL,
    @TaskDescription NVARCHAR(MAX) = NULL,
    @CreatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        DECLARE @NoteId UNIQUEIDENTIFIER;
        DECLARE @MeetingId UNIQUEIDENTIFIER;
        DECLARE @Description NVARCHAR(MAX);
        DECLARE @Priority NVARCHAR(50);
        DECLARE @AssignedTo NVARCHAR(100);
        DECLARE @AssignedToName NVARCHAR(100);
        DECLARE @DueDate DATETIME;
        DECLARE @NewTaskId UNIQUEIDENTIFIER = NEWID();
        
        -- Get action point details
        SELECT 
            @NoteId = NoteId,
            @MeetingId = MeetingId,
            @Description = Description,
            @Priority = Priority,
            @AssignedTo = AssignedTo,
            @AssignedToName = AssignedToName,
            @DueDate = DueDate
        FROM ActionPoints
        WHERE ActionPointId = @ActionPointId
            AND IsDeleted = 0;
        
        IF @NoteId IS NULL
        BEGIN
            SELECT 0 AS Success, 'Action point not found' AS Message, NULL AS TaskId;
            RETURN;
        END
        
        -- Create task
        INSERT INTO Tasks (
            Id, TaskId, NoteId, MeetingId,
            Title, Description, Status, Priority,
            DueDate, AssignedTo, AssignedToName,
            CreatedAt, UpdatedAt, CreatedBy, UpdatedBy, IsDeleted
        )
        VALUES (
            @NewTaskId, @TaskId, @NoteId, @MeetingId,
            ISNULL(@TaskTitle, LEFT(@Description, 255)), 
            ISNULL(@TaskDescription, @Description),
            'NotStarted', @Priority,
            @DueDate, @AssignedTo, @AssignedToName,
            GETDATE(), GETDATE(), @CreatedBy, @CreatedBy, 0
        );
        
        -- Link action point to task
        UPDATE ActionPoints
        SET
            LinkedTaskId = @NewTaskId,
            Status = 'Completed',
            CompletedAt = GETDATE(),
            UpdatedAt = GETDATE(),
            UpdatedBy = @CreatedBy
        WHERE ActionPointId = @ActionPointId;
        
        SELECT 
            1 AS Success,
            'Action point converted to task successfully' AS Message,
            @TaskId AS TaskId;
    END TRY
    BEGIN CATCH
        SELECT 
            0 AS Success,
            ERROR_MESSAGE() AS Message,
            NULL AS TaskId;
    END CATCH
END
GO

-- =============================================
-- Grant Permissions
-- =============================================
IF EXISTS (SELECT 1 FROM sys.database_principals WHERE name = 'BIPulseAppUser')
BEGIN
    GRANT EXECUTE ON dbo.usp_CreateMeeting TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_UpdateMeeting TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_DeleteMeeting TO [BIPulseAppUser];
    
    GRANT EXECUTE ON dbo.usp_CreateNote TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_UpdateNote TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_UpdateNoteAI TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_DeleteNote TO [BIPulseAppUser];
    
    GRANT EXECUTE ON dbo.usp_CreateTask TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_UpdateTask TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_UpdateTaskStatus TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_DeleteTask TO [BIPulseAppUser];
    
    GRANT EXECUTE ON dbo.usp_CreateActionPoint TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_UpdateActionPoint TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_DeleteActionPoint TO [BIPulseAppUser];
    GRANT EXECUTE ON dbo.usp_ConvertActionPointToTask TO [BIPulseAppUser];
    
    PRINT 'Permissions granted to BIPulseAppUser';
END
GO

PRINT '';
PRINT '========================================';
PRINT 'ALL CUD STORED PROCEDURES CREATED';
PRINT '========================================';
PRINT 'Total: 15 procedures';
PRINT '  - 3 Meetings CUD';
PRINT '  - 4 Notes CUD (including AI)';
PRINT '  - 4 Tasks CUD';
PRINT '  - 4 ActionPoints CUD (including convert)';
PRINT '';
GO
