-- =============================================
-- INTEGRATION STORED PROCEDURES
-- =============================================
-- Version: 1.0
-- Created: 2026-02-05
-- Description: Stored procedures for Integration management
-- =============================================

USE [BIPulseDashboard]
GO

-- =============================================
-- 1. usp_GetIntegrations
-- Description: Gets all integrations with their current status
-- =============================================
IF OBJECT_ID('dbo.usp_GetIntegrations', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetIntegrations;
GO

CREATE PROCEDURE dbo.usp_GetIntegrations
    @Type NVARCHAR(50) = NULL,
    @Status NVARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        Id,
        IntegrationId,
        Name,
        Type,
        Status,
        LastSync,
        SyncFrequency,
        Configuration,
        ErrorMessage,
        CreatedAt,
        UpdatedAt
    FROM Integrations
    WHERE IsDeleted = 0
        AND (@Type IS NULL OR Type = @Type)
        AND (@Status IS NULL OR Status = @Status)
    ORDER BY Name;
END
GO

-- =============================================
-- 2. usp_GetIntegrationById
-- Description: Gets a specific integration by ID
-- =============================================
IF OBJECT_ID('dbo.usp_GetIntegrationById', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetIntegrationById;
GO

CREATE PROCEDURE dbo.usp_GetIntegrationById
    @IntegrationId NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        Id,
        IntegrationId,
        Name,
        Type,
        Status,
        LastSync,
        SyncFrequency,
        Configuration,
        ErrorMessage,
        CreatedAt,
        UpdatedAt
    FROM Integrations
    WHERE IsDeleted = 0
        AND IntegrationId = @IntegrationId;
END
GO

-- =============================================
-- 3. usp_GetIntegrationSyncHistory
-- Description: Gets sync history for integrations
-- =============================================
IF OBJECT_ID('dbo.usp_GetIntegrationSyncHistory', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetIntegrationSyncHistory;
GO

CREATE PROCEDURE dbo.usp_GetIntegrationSyncHistory
    @IntegrationId NVARCHAR(50) = NULL,
    @Days INT = 30
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @StartDate DATETIME = DATEADD(DAY, -@Days, GETDATE());
    
    SELECT 
        Id,
        IntegrationId,
        SyncStartTime,
        SyncEndTime,
        Status,
        RecordsSynced,
        RecordsCreated,
        RecordsUpdated,
        RecordsFailed,
        ErrorMessage,
        CreatedAt
    FROM IntegrationSyncHistory
    WHERE IsDeleted = 0
        AND SyncStartTime >= @StartDate
        AND (@IntegrationId IS NULL OR IntegrationId = @IntegrationId)
    ORDER BY SyncStartTime DESC;
END
GO

-- =============================================
-- 4. usp_GetIntegrationHealthStatus
-- Description: Gets health status for all integrations
-- =============================================
IF OBJECT_ID('dbo.usp_GetIntegrationHealthStatus', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetIntegrationHealthStatus;
GO

CREATE PROCEDURE dbo.usp_GetIntegrationHealthStatus
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        i.IntegrationId,
        i.Name,
        i.Type,
        i.Status,
        i.LastSync,
        
        -- Health status based on last sync and errors
        CASE 
            WHEN i.Status = 'Connected' AND i.LastSync >= DATEADD(HOUR, -24, GETDATE()) THEN 'Healthy'
            WHEN i.Status = 'Connected' AND i.LastSync >= DATEADD(DAY, -7, GETDATE()) THEN 'Warning'
            WHEN i.Status = 'Connected' THEN 'Stale'
            WHEN i.Status = 'Error' THEN 'Error'
            ELSE 'Disconnected'
        END AS HealthStatus,
        
        -- Recent sync stats
        (SELECT COUNT(*) 
         FROM IntegrationSyncHistory 
         WHERE IntegrationId = i.IntegrationId 
             AND IsDeleted = 0
             AND SyncStartTime >= DATEADD(DAY, -7, GETDATE())) AS SyncsLast7Days,
        
        (SELECT SUM(RecordsSynced) 
         FROM IntegrationSyncHistory 
         WHERE IntegrationId = i.IntegrationId 
             AND IsDeleted = 0
             AND SyncStartTime >= DATEADD(DAY, -7, GETDATE())) AS RecordsSyncedLast7Days,
        
        (SELECT COUNT(*) 
         FROM IntegrationSyncHistory 
         WHERE IntegrationId = i.IntegrationId 
             AND IsDeleted = 0
             AND Status = 'Failed'
             AND SyncStartTime >= DATEADD(DAY, -7, GETDATE())) AS FailedSyncsLast7Days,
        
        i.ErrorMessage AS LastError
        
    FROM Integrations i
    WHERE i.IsDeleted = 0
    ORDER BY 
        CASE 
            WHEN i.Status = 'Error' THEN 1
            WHEN i.Status = 'Disconnected' THEN 2
            WHEN i.Status = 'Connected' AND i.LastSync < DATEADD(DAY, -7, GETDATE()) THEN 3
            WHEN i.Status = 'Connected' AND i.LastSync < DATEADD(HOUR, -24, GETDATE()) THEN 4
            ELSE 5
        END,
        i.Name;
END
GO

-- =============================================
-- 5. usp_UpdateIntegrationStatus
-- Description: Updates integration status and last sync time
-- =============================================
IF OBJECT_ID('dbo.usp_UpdateIntegrationStatus', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_UpdateIntegrationStatus;
GO

CREATE PROCEDURE dbo.usp_UpdateIntegrationStatus
    @IntegrationId NVARCHAR(50),
    @Status NVARCHAR(50),
    @LastSync DATETIME = NULL,
    @ErrorMessage NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        UPDATE Integrations
        SET 
            Status = @Status,
            LastSync = ISNULL(@LastSync, LastSync),
            ErrorMessage = @ErrorMessage,
            UpdatedAt = GETDATE()
        WHERE IntegrationId = @IntegrationId
            AND IsDeleted = 0;
        
        IF @@ROWCOUNT > 0
            SELECT 1 AS Success, 'Integration status updated successfully' AS Message;
        ELSE
            SELECT 0 AS Success, 'Integration not found' AS Message;
    END TRY
    BEGIN CATCH
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- =============================================
-- 6. usp_LogIntegrationSync
-- Description: Logs an integration sync event
-- =============================================
IF OBJECT_ID('dbo.usp_LogIntegrationSync', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_LogIntegrationSync;
GO

CREATE PROCEDURE dbo.usp_LogIntegrationSync
    @IntegrationId NVARCHAR(50),
    @SyncStartTime DATETIME,
    @SyncEndTime DATETIME,
    @Status NVARCHAR(50),
    @RecordsSynced INT = 0,
    @RecordsCreated INT = 0,
    @RecordsUpdated INT = 0,
    @RecordsFailed INT = 0,
    @ErrorMessage NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        INSERT INTO IntegrationSyncHistory (
            IntegrationId,
            SyncStartTime,
            SyncEndTime,
            Status,
            RecordsSynced,
            RecordsCreated,
            RecordsUpdated,
            RecordsFailed,
            ErrorMessage,
            CreatedAt,
            IsDeleted
        )
        VALUES (
            @IntegrationId,
            @SyncStartTime,
            @SyncEndTime,
            @Status,
            @RecordsSynced,
            @RecordsCreated,
            @RecordsUpdated,
            @RecordsFailed,
            @ErrorMessage,
            GETDATE(),
            0
        );
        
        -- Update the integration's last sync time
        UPDATE Integrations
        SET 
            LastSync = @SyncEndTime,
            Status = CASE 
                WHEN @Status = 'Success' THEN 'Connected'
                WHEN @Status = 'Failed' THEN 'Error'
                ELSE Status
            END,
            ErrorMessage = @ErrorMessage,
            UpdatedAt = GETDATE()
        WHERE IntegrationId = @IntegrationId
            AND IsDeleted = 0;
        
        SELECT 1 AS Success, 'Sync logged successfully' AS Message;
    END TRY
    BEGIN CATCH
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- =============================================
-- 7. usp_GetIntegrationMetrics
-- Description: Gets aggregated metrics for integrations
-- =============================================
IF OBJECT_ID('dbo.usp_GetIntegrationMetrics', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetIntegrationMetrics;
GO

CREATE PROCEDURE dbo.usp_GetIntegrationMetrics
    @Days INT = 30
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @StartDate DATETIME = DATEADD(DAY, -@Days, GETDATE());
    
    SELECT 
        -- Integration counts
        (SELECT COUNT(*) FROM Integrations WHERE IsDeleted = 0) AS TotalIntegrations,
        (SELECT COUNT(*) FROM Integrations WHERE IsDeleted = 0 AND Status = 'Connected') AS ConnectedIntegrations,
        (SELECT COUNT(*) FROM Integrations WHERE IsDeleted = 0 AND Status = 'Disconnected') AS DisconnectedIntegrations,
        (SELECT COUNT(*) FROM Integrations WHERE IsDeleted = 0 AND Status = 'Error') AS ErrorIntegrations,
        
        -- Sync statistics
        (SELECT COUNT(*) FROM IntegrationSyncHistory WHERE IsDeleted = 0 AND SyncStartTime >= @StartDate) AS TotalSyncs,
        (SELECT COUNT(*) FROM IntegrationSyncHistory WHERE IsDeleted = 0 AND Status = 'Success' AND SyncStartTime >= @StartDate) AS SuccessfulSyncs,
        (SELECT COUNT(*) FROM IntegrationSyncHistory WHERE IsDeleted = 0 AND Status = 'Failed' AND SyncStartTime >= @StartDate) AS FailedSyncs,
        
        -- Record statistics
        (SELECT SUM(RecordsSynced) FROM IntegrationSyncHistory WHERE IsDeleted = 0 AND SyncStartTime >= @StartDate) AS TotalRecordsSynced,
        (SELECT SUM(RecordsCreated) FROM IntegrationSyncHistory WHERE IsDeleted = 0 AND SyncStartTime >= @StartDate) AS TotalRecordsCreated,
        (SELECT SUM(RecordsUpdated) FROM IntegrationSyncHistory WHERE IsDeleted = 0 AND SyncStartTime >= @StartDate) AS TotalRecordsUpdated,
        (SELECT SUM(RecordsFailed) FROM IntegrationSyncHistory WHERE IsDeleted = 0 AND SyncStartTime >= @StartDate) AS TotalRecordsFailed,
        
        -- Health percentage
        CAST(
            (SELECT COUNT(*) * 100.0 FROM Integrations WHERE IsDeleted = 0 AND Status = 'Connected') /
            NULLIF((SELECT COUNT(*) FROM Integrations WHERE IsDeleted = 0), 0)
            AS DECIMAL(5,2)
        ) AS HealthPercentage;
END
GO

-- =============================================
-- Grant execute permissions
-- =============================================
GRANT EXECUTE ON dbo.usp_GetIntegrations TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetIntegrationById TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetIntegrationSyncHistory TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetIntegrationHealthStatus TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_UpdateIntegrationStatus TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_LogIntegrationSync TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetIntegrationMetrics TO [BIPulseAppUser];
GO

PRINT 'Integration stored procedures created successfully!';
GO
