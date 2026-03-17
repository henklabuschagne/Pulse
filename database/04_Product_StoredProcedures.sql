-- =============================================
-- PRODUCT DASHBOARD STORED PROCEDURES
-- =============================================
-- Version: 1.0
-- Created: 2026-02-05
-- Description: Stored procedures for Product Dashboard (DevOps/Build) operations
-- =============================================

USE [BIPulseDashboard]
GO

-- =============================================
-- 1. usp_GetProductMetrics
-- Description: Gets aggregated product/build metrics
-- =============================================
IF OBJECT_ID('dbo.usp_GetProductMetrics', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetProductMetrics;
GO

CREATE PROCEDURE dbo.usp_GetProductMetrics
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        -- Success and failure rates
        CAST(
            (SUM(CASE WHEN Status = 'Success' THEN 1.0 ELSE 0 END) / 
            NULLIF(COUNT(*), 0)) * 100 
            AS DECIMAL(5,2)
        ) AS SuccessRate,
        
        CAST(
            (SUM(CASE WHEN Status = 'Failed' THEN 1.0 ELSE 0 END) / 
            NULLIF(COUNT(*), 0)) * 100 
            AS DECIMAL(5,2)
        ) AS FailureRate,
        
        -- Average build time (in seconds)
        AVG(ISNULL(Duration, 0)) AS AvgBuildTime,
        
        -- Today's builds
        SUM(CASE 
            WHEN CAST(StartTime AS DATE) = CAST(GETDATE() AS DATE) 
            THEN 1 
            ELSE 0 
        END) AS TodayBuilds,
        
        -- Total builds
        COUNT(*) AS TotalBuilds,
        
        -- Failed builds count
        SUM(CASE WHEN Status = 'Failed' THEN 1 ELSE 0 END) AS FailedBuilds,
        
        -- Deployment frequency (builds per day in last 30 days)
        CAST(
            COUNT(*) * 1.0 / 
            NULLIF(DATEDIFF(DAY, MIN(StartTime), GETDATE()), 0)
            AS DECIMAL(10,2)
        ) AS DeploymentFrequency,
        
        -- Change failure rate (percentage of failed builds)
        CAST(
            (SUM(CASE WHEN Status = 'Failed' THEN 1.0 ELSE 0 END) / 
            NULLIF(COUNT(*), 0)) * 100 
            AS DECIMAL(5,2)
        ) AS ChangeFailureRate
        
    FROM Builds
    WHERE IsDeleted = 0
        AND StartTime >= DATEADD(DAY, -30, GETDATE());
END
GO

-- =============================================
-- 2. usp_GetBuilds
-- Description: Gets paginated list of builds
-- =============================================
IF OBJECT_ID('dbo.usp_GetBuilds', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetBuilds;
GO

CREATE PROCEDURE dbo.usp_GetBuilds
    @PageNumber INT = 1,
    @PageSize INT = 10,
    @Status NVARCHAR(50) = NULL,
    @Branch NVARCHAR(100) = NULL,
    @BuildDefinitionId NVARCHAR(50) = NULL,
    @SearchTerm NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;
    
    -- Get total count
    DECLARE @TotalCount INT;
    
    SELECT @TotalCount = COUNT(*)
    FROM Builds
    WHERE IsDeleted = 0
        AND (@Status IS NULL OR Status = @Status)
        AND (@Branch IS NULL OR Branch = @Branch)
        AND (@BuildDefinitionId IS NULL OR BuildDefinitionId = @BuildDefinitionId)
        AND (
            @SearchTerm IS NULL 
            OR BuildId LIKE '%' + @SearchTerm + '%'
            OR Commit LIKE '%' + @SearchTerm + '%'
            OR AuthorName LIKE '%' + @SearchTerm + '%'
        );
    
    -- Get paginated results
    SELECT 
        Id,
        BuildId,
        BuildNumber,
        Status,
        Branch,
        Commit,
        AuthorId,
        AuthorEmail,
        AuthorName,
        Duration,
        QueueTime,
        StartTime,
        FinishTime,
        BuildDefinitionId,
        BuildDefinitionName,
        Repository,
        CreatedAt,
        @TotalCount AS TotalCount,
        @PageNumber AS PageNumber,
        @PageSize AS PageSize
    FROM Builds
    WHERE IsDeleted = 0
        AND (@Status IS NULL OR Status = @Status)
        AND (@Branch IS NULL OR Branch = @Branch)
        AND (@BuildDefinitionId IS NULL OR BuildDefinitionId = @BuildDefinitionId)
        AND (
            @SearchTerm IS NULL 
            OR BuildId LIKE '%' + @SearchTerm + '%'
            OR Commit LIKE '%' + @SearchTerm + '%'
            OR AuthorName LIKE '%' + @SearchTerm + '%'
        )
    ORDER BY StartTime DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- =============================================
-- 3. usp_GetBuildTrends
-- Description: Gets build trends over time
-- =============================================
IF OBJECT_ID('dbo.usp_GetBuildTrends', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetBuildTrends;
GO

CREATE PROCEDURE dbo.usp_GetBuildTrends
    @Days INT = 30
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @StartDate DATE = DATEADD(DAY, -@Days, GETDATE());
    
    -- Generate date series and join with aggregated build data
    WITH DateSeries AS (
        SELECT CAST(DATEADD(DAY, number, @StartDate) AS DATE) AS Date
        FROM master..spt_values
        WHERE type = 'P' 
            AND number BETWEEN 0 AND @Days - 1
    ),
    BuildStats AS (
        SELECT 
            CAST(StartTime AS DATE) AS Date,
            COUNT(*) AS TotalBuilds,
            SUM(CASE WHEN Status = 'Success' THEN 1 ELSE 0 END) AS SuccessfulBuilds,
            SUM(CASE WHEN Status = 'Failed' THEN 1 ELSE 0 END) AS FailedBuilds,
            AVG(Duration) AS AvgDuration,
            MIN(Duration) AS MinDuration,
            MAX(Duration) AS MaxDuration
        FROM Builds
        WHERE IsDeleted = 0
            AND StartTime >= @StartDate
        GROUP BY CAST(StartTime AS DATE)
    )
    SELECT 
        ds.Date,
        ISNULL(bs.TotalBuilds, 0) AS TotalBuilds,
        ISNULL(bs.SuccessfulBuilds, 0) AS SuccessfulBuilds,
        ISNULL(bs.FailedBuilds, 0) AS FailedBuilds,
        ISNULL(bs.AvgDuration, 0) AS AvgDuration,
        ISNULL(bs.MinDuration, 0) AS MinDuration,
        ISNULL(bs.MaxDuration, 0) AS MaxDuration,
        CAST(
            (ISNULL(bs.SuccessfulBuilds, 0) * 100.0 / NULLIF(ISNULL(bs.TotalBuilds, 0), 0))
            AS DECIMAL(5,2)
        ) AS SuccessRate
    FROM DateSeries ds
    LEFT JOIN BuildStats bs ON ds.Date = bs.Date
    ORDER BY ds.Date;
END
GO

-- =============================================
-- 4. usp_GetBranchActivity
-- Description: Gets build activity by branch
-- =============================================
IF OBJECT_ID('dbo.usp_GetBranchActivity', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetBranchActivity;
GO

CREATE PROCEDURE dbo.usp_GetBranchActivity
    @Days INT = 30
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        Branch,
        COUNT(*) AS TotalBuilds,
        SUM(CASE WHEN Status = 'Success' THEN 1 ELSE 0 END) AS SuccessfulBuilds,
        SUM(CASE WHEN Status = 'Failed' THEN 1 ELSE 0 END) AS FailedBuilds,
        CAST(
            (SUM(CASE WHEN Status = 'Success' THEN 1.0 ELSE 0 END) / 
            NULLIF(COUNT(*), 0)) * 100 
            AS DECIMAL(5,2)
        ) AS SuccessRate,
        AVG(Duration) AS AvgDuration,
        MAX(StartTime) AS LastBuildTime
    FROM Builds
    WHERE IsDeleted = 0
        AND StartTime >= DATEADD(DAY, -@Days, GETDATE())
    GROUP BY Branch
    ORDER BY TotalBuilds DESC;
END
GO

-- =============================================
-- 5. usp_GetBuildDefinitionStats
-- Description: Gets statistics by build definition
-- =============================================
IF OBJECT_ID('dbo.usp_GetBuildDefinitionStats', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetBuildDefinitionStats;
GO

CREATE PROCEDURE dbo.usp_GetBuildDefinitionStats
    @Days INT = 30
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        BuildDefinitionId,
        BuildDefinitionName,
        COUNT(*) AS TotalBuilds,
        SUM(CASE WHEN Status = 'Success' THEN 1 ELSE 0 END) AS SuccessfulBuilds,
        SUM(CASE WHEN Status = 'Failed' THEN 1 ELSE 0 END) AS FailedBuilds,
        CAST(
            (SUM(CASE WHEN Status = 'Success' THEN 1.0 ELSE 0 END) / 
            NULLIF(COUNT(*), 0)) * 100 
            AS DECIMAL(5,2)
        ) AS SuccessRate,
        AVG(Duration) AS AvgDuration,
        AVG(QueueTime) AS AvgQueueTime,
        MAX(StartTime) AS LastBuildTime
    FROM Builds
    WHERE IsDeleted = 0
        AND StartTime >= DATEADD(DAY, -@Days, GETDATE())
    GROUP BY BuildDefinitionId, BuildDefinitionName
    ORDER BY TotalBuilds DESC;
END
GO

-- =============================================
-- Grant execute permissions
-- =============================================
GRANT EXECUTE ON dbo.usp_GetProductMetrics TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetBuilds TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetBuildTrends TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetBranchActivity TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetBuildDefinitionStats TO [BIPulseAppUser];
GO

PRINT 'Product Dashboard stored procedures created successfully!';
GO
