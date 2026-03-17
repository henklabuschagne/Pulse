-- =============================================
-- IMPLEMENTATION DASHBOARD STORED PROCEDURES
-- =============================================
-- Version: 1.0
-- Created: 2026-02-05
-- Description: Stored procedures for Implementation Dashboard operations
-- =============================================

USE [BIPulseDashboard]
GO

-- =============================================
-- 1. usp_GetImplementationMetrics
-- Description: Gets aggregated implementation metrics
-- =============================================
IF OBJECT_ID('dbo.usp_GetImplementationMetrics', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetImplementationMetrics;
GO

CREATE PROCEDURE dbo.usp_GetImplementationMetrics
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        -- Project counts by status
        SUM(CASE WHEN Status = 'InProgress' THEN 1 ELSE 0 END) AS ActiveProjects,
        SUM(CASE WHEN Status = 'Completed' THEN 1 ELSE 0 END) AS CompletedProjects,
        SUM(CASE WHEN Status = 'OnHold' THEN 1 ELSE 0 END) AS OnHoldProjects,
        
        -- Budget metrics
        SUM(ISNULL(Budget, 0)) AS TotalBudget,
        SUM(ISNULL(Spent, 0)) AS TotalSpent,
        
        -- Average progress
        AVG(ISNULL(Progress, 0)) AS AvgProgress,
        
        -- Timeline metrics
        SUM(CASE 
            WHEN Status != 'Completed' 
                AND Deadline >= GETDATE() 
                AND DATEDIFF(DAY, GETDATE(), Deadline) > 7 
            THEN 1 
            WHEN Status = 'Completed' AND CompletedAt <= Deadline 
            THEN 1
            ELSE 0 
        END) AS OnTimeProjects,
        
        SUM(CASE 
            WHEN Status != 'Completed' 
                AND Deadline < GETDATE() 
            THEN 1
            WHEN Status = 'Completed' AND CompletedAt > Deadline
            THEN 1
            ELSE 0 
        END) AS DelayedProjects,
        
        -- Budget utilization percentage
        CAST(
            (SUM(ISNULL(Spent, 0)) / NULLIF(SUM(ISNULL(Budget, 0)), 0)) * 100 
            AS DECIMAL(5,2)
        ) AS BudgetUtilization
        
    FROM Projects
    WHERE IsDeleted = 0;
END
GO

-- =============================================
-- 2. usp_GetProjects
-- Description: Gets paginated list of projects
-- =============================================
IF OBJECT_ID('dbo.usp_GetProjects', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetProjects;
GO

CREATE PROCEDURE dbo.usp_GetProjects
    @PageNumber INT = 1,
    @PageSize INT = 10,
    @Status NVARCHAR(50) = NULL,
    @ClientId NVARCHAR(50) = NULL,
    @SearchTerm NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;
    
    -- Get total count
    DECLARE @TotalCount INT;
    
    SELECT @TotalCount = COUNT(*)
    FROM Projects p
    WHERE p.IsDeleted = 0
        AND (@Status IS NULL OR p.Status = @Status)
        AND (@ClientId IS NULL OR p.ClientId = @ClientId)
        AND (
            @SearchTerm IS NULL 
            OR p.Name LIKE '%' + @SearchTerm + '%'
            OR p.ProjectId LIKE '%' + @SearchTerm + '%'
            OR p.Description LIKE '%' + @SearchTerm + '%'
        );
    
    -- Get paginated results with client info
    SELECT 
        p.Id,
        p.ProjectId,
        p.Name,
        p.Description,
        p.ClientId,
        ISNULL(c.Name, 'Unknown Client') AS ClientName,
        p.Status,
        p.Progress,
        p.Budget,
        p.Spent,
        p.StartDate,
        p.Deadline,
        p.CompletedAt,
        p.ManagerId,
        p.ManagerName,
        p.CreatedAt,
        p.UpdatedAt,
        @TotalCount AS TotalCount,
        @PageNumber AS PageNumber,
        @PageSize AS PageSize
    FROM Projects p
    LEFT JOIN Clients c ON p.ClientId = c.ClientId AND c.IsDeleted = 0
    WHERE p.IsDeleted = 0
        AND (@Status IS NULL OR p.Status = @Status)
        AND (@ClientId IS NULL OR p.ClientId = @ClientId)
        AND (
            @SearchTerm IS NULL 
            OR p.Name LIKE '%' + @SearchTerm + '%'
            OR p.ProjectId LIKE '%' + @SearchTerm + '%'
            OR p.Description LIKE '%' + @SearchTerm + '%'
        )
    ORDER BY p.CreatedAt DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- =============================================
-- 3. usp_GetBudgetUtilization
-- Description: Gets budget utilization breakdown by project
-- =============================================
IF OBJECT_ID('dbo.usp_GetBudgetUtilization', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetBudgetUtilization;
GO

CREATE PROCEDURE dbo.usp_GetBudgetUtilization
    @TopN INT = 10
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT TOP (@TopN)
        ProjectId,
        Name AS ProjectName,
        Budget,
        Spent,
        Budget - Spent AS Remaining,
        CAST((Spent / NULLIF(Budget, 0)) * 100 AS DECIMAL(5,2)) AS UtilizationPercentage,
        Status,
        Progress
    FROM Projects
    WHERE IsDeleted = 0
        AND Budget > 0
    ORDER BY UtilizationPercentage DESC;
END
GO

-- =============================================
-- 4. usp_GetProjectTimeline
-- Description: Gets project timeline and milestone data
-- =============================================
IF OBJECT_ID('dbo.usp_GetProjectTimeline', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetProjectTimeline;
GO

CREATE PROCEDURE dbo.usp_GetProjectTimeline
    @ProjectId NVARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        p.ProjectId,
        p.Name AS ProjectName,
        p.StartDate,
        p.Deadline,
        p.CompletedAt,
        p.Progress,
        p.Status,
        DATEDIFF(DAY, p.StartDate, ISNULL(p.CompletedAt, GETDATE())) AS DaysElapsed,
        DATEDIFF(DAY, p.StartDate, p.Deadline) AS TotalDays,
        CASE 
            WHEN p.Status = 'Completed' AND p.CompletedAt <= p.Deadline THEN 'On Time'
            WHEN p.Status = 'Completed' AND p.CompletedAt > p.Deadline THEN 'Delayed'
            WHEN p.Status != 'Completed' AND GETDATE() > p.Deadline THEN 'Overdue'
            WHEN p.Status != 'Completed' AND DATEDIFF(DAY, GETDATE(), p.Deadline) <= 7 THEN 'At Risk'
            ELSE 'On Track'
        END AS TimelineStatus
    FROM Projects p
    WHERE p.IsDeleted = 0
        AND (@ProjectId IS NULL OR p.ProjectId = @ProjectId)
    ORDER BY p.Deadline;
END
GO

-- =============================================
-- Grant execute permissions
-- =============================================
GRANT EXECUTE ON dbo.usp_GetImplementationMetrics TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetProjects TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetBudgetUtilization TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetProjectTimeline TO [BIPulseAppUser];
GO

PRINT 'Implementation Dashboard stored procedures created successfully!';
GO
