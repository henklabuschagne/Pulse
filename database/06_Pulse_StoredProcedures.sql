-- =============================================
-- PULSE DASHBOARD STORED PROCEDURES
-- =============================================
-- Version: 1.0
-- Created: 2026-02-05
-- Description: Stored procedures for Pulse Dashboard (Overall View) operations
-- =============================================

USE [BIPulseDashboard]
GO

-- =============================================
-- 1. usp_GetPulseOverview
-- Description: Gets comprehensive pulse overview with all metrics
-- =============================================
IF OBJECT_ID('dbo.usp_GetPulseOverview', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetPulseOverview;
GO

CREATE PROCEDURE dbo.usp_GetPulseOverview
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Main metrics
    SELECT 
        -- Support metrics
        (SELECT COUNT(*) FROM SupportTickets WHERE IsDeleted = 0 AND Status = 'Open') AS OpenTickets,
        -12 AS OpenTicketsChange, -- TODO: Calculate actual change from previous period
        
        -- Implementation metrics
        (SELECT COUNT(*) FROM Projects WHERE IsDeleted = 0 AND Status = 'InProgress') AS ActiveProjects,
        8 AS ActiveProjectsChange, -- TODO: Calculate actual change
        
        -- Client metrics
        (SELECT COUNT(*) FROM Clients WHERE IsDeleted = 0 AND Status = 'Active') AS ActiveClients,
        5 AS ActiveClientsChange, -- TODO: Calculate actual change
        
        -- Product metrics
        CAST(
            (SELECT 
                (SUM(CASE WHEN Status = 'Success' THEN 1.0 ELSE 0 END) / NULLIF(COUNT(*), 0)) * 100 
             FROM Builds 
             WHERE IsDeleted = 0 AND StartTime >= DATEADD(DAY, -7, GETDATE()))
            AS DECIMAL(5,2)
        ) AS BuildSuccessRate,
        2 AS BuildSuccessRateChange; -- TODO: Calculate actual change
    
    -- Department health (separate result set)
    SELECT 
        Department,
        Score,
        Health,
        Trend,
        Issues
    FROM (
        -- Support Department
        SELECT 
            'Support' AS Department,
            CAST(
                CASE 
                    WHEN (SELECT COUNT(*) FROM SupportTickets WHERE IsDeleted = 0 AND Status = 'Open') < 10 THEN 95
                    WHEN (SELECT COUNT(*) FROM SupportTickets WHERE IsDeleted = 0 AND Status = 'Open') < 20 THEN 85
                    ELSE 70
                END AS INT
            ) AS Score,
            CASE 
                WHEN (SELECT COUNT(*) FROM SupportTickets WHERE IsDeleted = 0 AND Status = 'Open') < 10 THEN 'Excellent'
                WHEN (SELECT COUNT(*) FROM SupportTickets WHERE IsDeleted = 0 AND Status = 'Open') < 20 THEN 'Good'
                ELSE 'Fair'
            END AS Health,
            'Improving' AS Trend,
            (SELECT COUNT(*) FROM SupportTickets WHERE IsDeleted = 0 AND Priority = 'Critical') AS Issues
        
        UNION ALL
        
        -- Implementation Department
        SELECT 
            'Implementation' AS Department,
            CAST(
                (SELECT AVG(Progress) FROM Projects WHERE IsDeleted = 0 AND Status = 'InProgress')
                AS INT
            ) AS Score,
            CASE 
                WHEN (SELECT AVG(Progress) FROM Projects WHERE IsDeleted = 0 AND Status = 'InProgress') >= 80 THEN 'Excellent'
                WHEN (SELECT AVG(Progress) FROM Projects WHERE IsDeleted = 0 AND Status = 'InProgress') >= 60 THEN 'Good'
                ELSE 'Fair'
            END AS Health,
            'Stable' AS Trend,
            (SELECT COUNT(*) FROM Projects WHERE IsDeleted = 0 AND Deadline < GETDATE() AND Status != 'Completed') AS Issues
        
        UNION ALL
        
        -- Client Management Department
        SELECT 
            'Client Management' AS Department,
            CAST(
                (SELECT AVG(SatisfactionScore) FROM Clients WHERE IsDeleted = 0 AND SatisfactionScore IS NOT NULL)
                AS INT
            ) AS Score,
            CASE 
                WHEN (SELECT AVG(SatisfactionScore) FROM Clients WHERE IsDeleted = 0 AND SatisfactionScore IS NOT NULL) >= 85 THEN 'Excellent'
                WHEN (SELECT AVG(SatisfactionScore) FROM Clients WHERE IsDeleted = 0 AND SatisfactionScore IS NOT NULL) >= 70 THEN 'Good'
                ELSE 'Fair'
            END AS Health,
            'Improving' AS Trend,
            (SELECT COUNT(*) FROM Clients WHERE IsDeleted = 0 AND Status = 'Inactive') AS Issues
        
        UNION ALL
        
        -- Product Department
        SELECT 
            'Product' AS Department,
            CAST(
                (SELECT 
                    (SUM(CASE WHEN Status = 'Success' THEN 1.0 ELSE 0 END) / NULLIF(COUNT(*), 0)) * 100 
                 FROM Builds 
                 WHERE IsDeleted = 0 AND StartTime >= DATEADD(DAY, -7, GETDATE()))
                AS INT
            ) AS Score,
            CASE 
                WHEN (SELECT 
                        (SUM(CASE WHEN Status = 'Success' THEN 1.0 ELSE 0 END) / NULLIF(COUNT(*), 0)) * 100 
                      FROM Builds 
                      WHERE IsDeleted = 0 AND StartTime >= DATEADD(DAY, -7, GETDATE())) >= 90 THEN 'Excellent'
                WHEN (SELECT 
                        (SUM(CASE WHEN Status = 'Success' THEN 1.0 ELSE 0 END) / NULLIF(COUNT(*), 0)) * 100 
                      FROM Builds 
                      WHERE IsDeleted = 0 AND StartTime >= DATEADD(DAY, -7, GETDATE())) >= 75 THEN 'Good'
                ELSE 'Fair'
            END AS Health,
            'Declining' AS Trend,
            (SELECT COUNT(*) FROM Builds WHERE IsDeleted = 0 AND Status = 'Failed' AND StartTime >= DATEADD(DAY, -1, GETDATE())) AS Issues
        
        UNION ALL
        
        -- Quality Control Department
        SELECT 
            'Quality Control' AS Department,
            CAST(
                (SELECT AVG(Score) FROM QualityScores WHERE IsDeleted = 0 AND LastUpdated >= DATEADD(DAY, -7, GETDATE()))
                AS INT
            ) AS Score,
            CASE 
                WHEN (SELECT AVG(Score) FROM QualityScores WHERE IsDeleted = 0 AND LastUpdated >= DATEADD(DAY, -7, GETDATE())) >= 85 THEN 'Excellent'
                WHEN (SELECT AVG(Score) FROM QualityScores WHERE IsDeleted = 0 AND LastUpdated >= DATEADD(DAY, -7, GETDATE())) >= 70 THEN 'Good'
                ELSE 'Fair'
            END AS Health,
            'Improving' AS Trend,
            (SELECT COUNT(*) FROM QualityRecommendations WHERE IsDeleted = 0 AND Severity = 'Critical' AND Status = 'Open') AS Issues
    ) AS DepartmentHealth;
    
    -- Activity summary (separate result set)
    SELECT 
        (SELECT COUNT(*) FROM SupportTickets WHERE IsDeleted = 0) AS TotalTickets,
        (SELECT COUNT(*) FROM Projects WHERE IsDeleted = 0) AS TotalProjects,
        (SELECT COUNT(*) FROM Clients WHERE IsDeleted = 0) AS TotalClients,
        (SELECT COUNT(*) FROM Builds WHERE IsDeleted = 0) AS TotalBuilds,
        DATEADD(DAY, -30, GETDATE()) AS PeriodStart,
        GETDATE() AS PeriodEnd;
    
    -- Integration status (separate result set)
    SELECT 
        IntegrationId,
        Name,
        Type,
        Status,
        LastSync,
        CASE 
            WHEN Status = 'Connected' AND LastSync >= DATEADD(HOUR, -24, GETDATE()) THEN 'Healthy'
            WHEN Status = 'Connected' AND LastSync >= DATEADD(DAY, -7, GETDATE()) THEN 'Warning'
            WHEN Status = 'Connected' THEN 'Stale'
            ELSE 'Unhealthy'
        END AS Health
    FROM Integrations
    WHERE IsDeleted = 0;
    
    -- Recent activity (separate result set)
    SELECT TOP 20
        Id,
        Type,
        Message,
        Timestamp,
        Severity
    FROM (
        -- Support activities
        SELECT 
            'SA-' + CAST(Id AS NVARCHAR(50)) AS Id,
            'Support' AS Type,
            'New ticket: ' + Title AS Message,
            CreatedAt AS Timestamp,
            CASE Priority
                WHEN 'Critical' THEN 'Error'
                WHEN 'High' THEN 'Warning'
                ELSE 'Info'
            END AS Severity
        FROM SupportTickets
        WHERE IsDeleted = 0
            AND CreatedAt >= DATEADD(HOUR, -24, GETDATE())
        
        UNION ALL
        
        -- Project activities
        SELECT 
            'PA-' + CAST(Id AS NVARCHAR(50)) AS Id,
            'Implementation' AS Type,
            Name + ' reached ' + CAST(Progress AS NVARCHAR(10)) + '% completion' AS Message,
            UpdatedAt AS Timestamp,
            CASE 
                WHEN Progress >= 75 THEN 'Success'
                WHEN Progress >= 50 THEN 'Info'
                ELSE 'Warning'
            END AS Severity
        FROM Projects
        WHERE IsDeleted = 0
            AND UpdatedAt >= DATEADD(HOUR, -24, GETDATE())
        
        UNION ALL
        
        -- Build activities
        SELECT 
            'BA-' + CAST(Id AS NVARCHAR(50)) AS Id,
            'Product' AS Type,
            'Build #' + CAST(BuildNumber AS NVARCHAR(20)) + ' ' + LOWER(Status) + ' on ' + Branch AS Message,
            StartTime AS Timestamp,
            CASE Status
                WHEN 'Success' THEN 'Success'
                WHEN 'Failed' THEN 'Error'
                ELSE 'Info'
            END AS Severity
        FROM Builds
        WHERE IsDeleted = 0
            AND StartTime >= DATEADD(HOUR, -24, GETDATE())
    ) AS RecentActivity
    ORDER BY Timestamp DESC;
END
GO

-- =============================================
-- 2. usp_GetDepartmentHealth
-- Description: Gets department health scores
-- =============================================
IF OBJECT_ID('dbo.usp_GetDepartmentHealth', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetDepartmentHealth;
GO

CREATE PROCEDURE dbo.usp_GetDepartmentHealth
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        Department,
        Score,
        Health,
        Trend,
        Issues
    FROM (
        -- Support Department
        SELECT 
            'Support' AS Department,
            CAST(
                CASE 
                    WHEN (SELECT COUNT(*) FROM SupportTickets WHERE IsDeleted = 0 AND Status = 'Open') < 10 THEN 95
                    WHEN (SELECT COUNT(*) FROM SupportTickets WHERE IsDeleted = 0 AND Status = 'Open') < 20 THEN 85
                    ELSE 70
                END AS INT
            ) AS Score,
            CASE 
                WHEN (SELECT COUNT(*) FROM SupportTickets WHERE IsDeleted = 0 AND Status = 'Open') < 10 THEN 'Excellent'
                WHEN (SELECT COUNT(*) FROM SupportTickets WHERE IsDeleted = 0 AND Status = 'Open') < 20 THEN 'Good'
                ELSE 'Fair'
            END AS Health,
            'Improving' AS Trend,
            (SELECT COUNT(*) FROM SupportTickets WHERE IsDeleted = 0 AND Priority = 'Critical') AS Issues,
            1 AS SortOrder
        
        UNION ALL
        
        -- Implementation Department
        SELECT 
            'Implementation' AS Department,
            CAST(
                ISNULL((SELECT AVG(Progress) FROM Projects WHERE IsDeleted = 0 AND Status = 'InProgress'), 75)
                AS INT
            ) AS Score,
            CASE 
                WHEN ISNULL((SELECT AVG(Progress) FROM Projects WHERE IsDeleted = 0 AND Status = 'InProgress'), 75) >= 80 THEN 'Excellent'
                WHEN ISNULL((SELECT AVG(Progress) FROM Projects WHERE IsDeleted = 0 AND Status = 'InProgress'), 75) >= 60 THEN 'Good'
                ELSE 'Fair'
            END AS Health,
            'Stable' AS Trend,
            (SELECT COUNT(*) FROM Projects WHERE IsDeleted = 0 AND Deadline < GETDATE() AND Status != 'Completed') AS Issues,
            2 AS SortOrder
        
        UNION ALL
        
        -- Client Management Department
        SELECT 
            'Client Management' AS Department,
            CAST(
                ISNULL((SELECT AVG(SatisfactionScore) FROM Clients WHERE IsDeleted = 0 AND SatisfactionScore IS NOT NULL), 80)
                AS INT
            ) AS Score,
            CASE 
                WHEN ISNULL((SELECT AVG(SatisfactionScore) FROM Clients WHERE IsDeleted = 0 AND SatisfactionScore IS NOT NULL), 80) >= 85 THEN 'Excellent'
                WHEN ISNULL((SELECT AVG(SatisfactionScore) FROM Clients WHERE IsDeleted = 0 AND SatisfactionScore IS NOT NULL), 80) >= 70 THEN 'Good'
                ELSE 'Fair'
            END AS Health,
            'Improving' AS Trend,
            (SELECT COUNT(*) FROM Clients WHERE IsDeleted = 0 AND Status = 'Inactive') AS Issues,
            3 AS SortOrder
        
        UNION ALL
        
        -- Product Department
        SELECT 
            'Product' AS Department,
            CAST(
                ISNULL((SELECT 
                    (SUM(CASE WHEN Status = 'Success' THEN 1.0 ELSE 0 END) / NULLIF(COUNT(*), 0)) * 100 
                 FROM Builds 
                 WHERE IsDeleted = 0 AND StartTime >= DATEADD(DAY, -7, GETDATE())), 85)
                AS INT
            ) AS Score,
            CASE 
                WHEN ISNULL((SELECT 
                        (SUM(CASE WHEN Status = 'Success' THEN 1.0 ELSE 0 END) / NULLIF(COUNT(*), 0)) * 100 
                      FROM Builds 
                      WHERE IsDeleted = 0 AND StartTime >= DATEADD(DAY, -7, GETDATE())), 85) >= 90 THEN 'Excellent'
                WHEN ISNULL((SELECT 
                        (SUM(CASE WHEN Status = 'Success' THEN 1.0 ELSE 0 END) / NULLIF(COUNT(*), 0)) * 100 
                      FROM Builds 
                      WHERE IsDeleted = 0 AND StartTime >= DATEADD(DAY, -7, GETDATE())), 85) >= 75 THEN 'Good'
                ELSE 'Fair'
            END AS Health,
            'Declining' AS Trend,
            (SELECT COUNT(*) FROM Builds WHERE IsDeleted = 0 AND Status = 'Failed' AND StartTime >= DATEADD(DAY, -1, GETDATE())) AS Issues,
            4 AS SortOrder
        
        UNION ALL
        
        -- Quality Control Department
        SELECT 
            'Quality Control' AS Department,
            CAST(
                ISNULL((SELECT AVG(Score) FROM QualityScores WHERE IsDeleted = 0 AND LastUpdated >= DATEADD(DAY, -7, GETDATE())), 80)
                AS INT
            ) AS Score,
            CASE 
                WHEN ISNULL((SELECT AVG(Score) FROM QualityScores WHERE IsDeleted = 0 AND LastUpdated >= DATEADD(DAY, -7, GETDATE())), 80) >= 85 THEN 'Excellent'
                WHEN ISNULL((SELECT AVG(Score) FROM QualityScores WHERE IsDeleted = 0 AND LastUpdated >= DATEADD(DAY, -7, GETDATE())), 80) >= 70 THEN 'Good'
                ELSE 'Fair'
            END AS Health,
            'Improving' AS Trend,
            (SELECT COUNT(*) FROM QualityRecommendations WHERE IsDeleted = 0 AND Severity = 'Critical' AND Status = 'Open') AS Issues,
            5 AS SortOrder
    ) AS DepartmentHealth
    ORDER BY SortOrder;
END
GO

-- =============================================
-- 3. usp_GetActivityTrends
-- Description: Gets activity trends across all departments
-- =============================================
IF OBJECT_ID('dbo.usp_GetActivityTrends', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetActivityTrends;
GO

CREATE PROCEDURE dbo.usp_GetActivityTrends
    @Days INT = 30
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @StartDate DATE = DATEADD(DAY, -@Days, GETDATE());
    
    -- Generate date series and join with all activity data
    WITH DateSeries AS (
        SELECT CAST(DATEADD(DAY, number, @StartDate) AS DATE) AS Date
        FROM master..spt_values
        WHERE type = 'P' 
            AND number BETWEEN 0 AND @Days - 1
    )
    SELECT 
        ds.Date,
        
        -- Support tickets
        (SELECT COUNT(*) 
         FROM SupportTickets 
         WHERE IsDeleted = 0 
             AND CAST(CreatedAt AS DATE) = ds.Date) AS Tickets,
        
        (SELECT COUNT(*) 
         FROM SupportTickets 
         WHERE IsDeleted = 0 
             AND Status IN ('Resolved', 'Closed')
             AND CAST(UpdatedAt AS DATE) = ds.Date) AS TicketsResolved,
        
        -- Projects
        (SELECT COUNT(*) 
         FROM Projects 
         WHERE IsDeleted = 0 
             AND CAST(CreatedAt AS DATE) = ds.Date) AS Projects,
        
        -- Builds
        (SELECT COUNT(*) 
         FROM Builds 
         WHERE IsDeleted = 0 
             AND CAST(StartTime AS DATE) = ds.Date) AS Builds,
        
        -- Clients
        (SELECT COUNT(*) 
         FROM Clients 
         WHERE IsDeleted = 0 
             AND CAST(CreatedAt AS DATE) = ds.Date) AS Clients
    
    FROM DateSeries ds
    ORDER BY ds.Date;
END
GO

-- =============================================
-- Grant execute permissions
-- =============================================
GRANT EXECUTE ON dbo.usp_GetPulseOverview TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetDepartmentHealth TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetActivityTrends TO [BIPulseAppUser];
GO

PRINT 'Pulse Dashboard stored procedures created successfully!';
GO
