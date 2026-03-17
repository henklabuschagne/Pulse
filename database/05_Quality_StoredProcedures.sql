-- =============================================
-- QUALITY CONTROL DASHBOARD STORED PROCEDURES
-- =============================================
-- Version: 1.0
-- Created: 2026-02-05
-- Description: Stored procedures for Quality Control Dashboard operations
-- =============================================

USE [BIPulseDashboard]
GO

-- =============================================
-- 1. usp_GetQualityMetrics
-- Description: Gets aggregated quality metrics
-- =============================================
IF OBJECT_ID('dbo.usp_GetQualityMetrics', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetQualityMetrics;
GO

CREATE PROCEDURE dbo.usp_GetQualityMetrics
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Get overall quality metrics
    SELECT 
        -- Overall score (average of all categories)
        AVG(ISNULL(Score, 0)) AS OverallScore,
        
        -- Total and critical issues
        SUM(ISNULL(Issues, 0)) AS TotalIssues,
        SUM(ISNULL(CriticalIssues, 0)) AS CriticalIssues,
        
        -- Trend counts
        SUM(CASE WHEN Trend = 'Improving' THEN 1 ELSE 0 END) AS ImprovingMetrics,
        SUM(CASE WHEN Trend = 'Declining' THEN 1 ELSE 0 END) AS DecliningMetrics,
        SUM(CASE WHEN Trend = 'Stable' THEN 1 ELSE 0 END) AS StableMetrics,
        
        -- Additional metrics from recommendations
        (SELECT COUNT(*) FROM QualityRecommendations WHERE IsDeleted = 0 AND Status = 'Open') AS OpenRecommendations,
        (SELECT COUNT(*) FROM QualityRecommendations WHERE IsDeleted = 0 AND Status = 'InProgress') AS InProgressRecommendations,
        (SELECT COUNT(*) FROM QualityRecommendations WHERE IsDeleted = 0 AND Severity = 'Critical') AS CriticalRecommendations
        
    FROM QualityScores
    WHERE IsDeleted = 0
        AND LastUpdated >= DATEADD(DAY, -30, GETDATE());
END
GO

-- =============================================
-- 2. usp_GetQualityScores
-- Description: Gets quality scores by category
-- =============================================
IF OBJECT_ID('dbo.usp_GetQualityScores', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetQualityScores;
GO

CREATE PROCEDURE dbo.usp_GetQualityScores
    @Category NVARCHAR(100) = NULL,
    @Department NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        Id,
        Category,
        Score,
        Target,
        Issues,
        CriticalIssues,
        Trend,
        LastUpdated,
        Department,
        Description,
        -- Radar chart fields (evaluation metrics)
        OverallScore,
        TestCoverage,
        CodeQuality,
        PerformanceScore,
        SecurityScore,
        BugDensity
    FROM QualityScores
    WHERE IsDeleted = 0
        AND (@Category IS NULL OR Category = @Category)
        AND (@Department IS NULL OR Department = @Department)
    ORDER BY LastUpdated DESC;
END
GO

-- =============================================
-- 3. usp_GetQualityTrends
-- Description: Gets quality score trends over time
-- =============================================
IF OBJECT_ID('dbo.usp_GetQualityTrends', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetQualityTrends;
GO

CREATE PROCEDURE dbo.usp_GetQualityTrends
    @Days INT = 90,
    @Category NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @StartDate DATE = DATEADD(DAY, -@Days, GETDATE());
    
    -- Get quality trends over time
    WITH DateSeries AS (
        SELECT CAST(DATEADD(DAY, number, @StartDate) AS DATE) AS Date
        FROM master..spt_values
        WHERE type = 'P' 
            AND number BETWEEN 0 AND @Days - 1
    ),
    QualityData AS (
        SELECT 
            CAST(LastUpdated AS DATE) AS Date,
            AVG(Score) AS AvgScore,
            AVG(OverallScore) AS AvgOverallScore,
            AVG(TestCoverage) AS AvgTestCoverage,
            AVG(CodeQuality) AS AvgCodeQuality,
            AVG(PerformanceScore) AS AvgPerformanceScore,
            AVG(SecurityScore) AS AvgSecurityScore,
            AVG(BugDensity) AS AvgBugDensity,
            SUM(Issues) AS TotalIssues,
            SUM(CriticalIssues) AS TotalCriticalIssues
        FROM QualityScores
        WHERE IsDeleted = 0
            AND LastUpdated >= @StartDate
            AND (@Category IS NULL OR Category = @Category)
        GROUP BY CAST(LastUpdated AS DATE)
    )
    SELECT 
        ds.Date,
        ISNULL(qd.AvgScore, 0) AS AvgScore,
        ISNULL(qd.AvgOverallScore, 0) AS AvgOverallScore,
        ISNULL(qd.AvgTestCoverage, 0) AS AvgTestCoverage,
        ISNULL(qd.AvgCodeQuality, 0) AS AvgCodeQuality,
        ISNULL(qd.AvgPerformanceScore, 0) AS AvgPerformanceScore,
        ISNULL(qd.AvgSecurityScore, 0) AS AvgSecurityScore,
        ISNULL(qd.AvgBugDensity, 0) AS AvgBugDensity,
        ISNULL(qd.TotalIssues, 0) AS TotalIssues,
        ISNULL(qd.TotalCriticalIssues, 0) AS TotalCriticalIssues
    FROM DateSeries ds
    LEFT JOIN QualityData qd ON ds.Date = qd.Date
    ORDER BY ds.Date;
END
GO

-- =============================================
-- 4. usp_GetQualityRecommendations
-- Description: Gets quality improvement recommendations
-- =============================================
IF OBJECT_ID('dbo.usp_GetQualityRecommendations', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetQualityRecommendations;
GO

CREATE PROCEDURE dbo.usp_GetQualityRecommendations
    @PageNumber INT = 1,
    @PageSize INT = 10,
    @Category NVARCHAR(100) = NULL,
    @Severity NVARCHAR(50) = NULL,
    @Status NVARCHAR(50) = NULL,
    @SearchTerm NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;
    
    -- Get total count
    DECLARE @TotalCount INT;
    
    SELECT @TotalCount = COUNT(*)
    FROM QualityRecommendations
    WHERE IsDeleted = 0
        AND (@Category IS NULL OR Category = @Category)
        AND (@Severity IS NULL OR Severity = @Severity)
        AND (@Status IS NULL OR Status = @Status)
        AND (
            @SearchTerm IS NULL 
            OR Title LIKE '%' + @SearchTerm + '%'
            OR Description LIKE '%' + @SearchTerm + '%'
        );
    
    -- Get paginated results
    SELECT 
        Id,
        Category,
        Severity,
        Title,
        Description,
        ProjectName,
        AssignedTo,
        ActionItems,
        EstimatedImpact,
        Priority,
        Status,
        CreatedAt,
        UpdatedAt,
        @TotalCount AS TotalCount,
        @PageNumber AS PageNumber,
        @PageSize AS PageSize
    FROM QualityRecommendations
    WHERE IsDeleted = 0
        AND (@Category IS NULL OR Category = @Category)
        AND (@Severity IS NULL OR Severity = @Severity)
        AND (@Status IS NULL OR Status = @Status)
        AND (
            @SearchTerm IS NULL 
            OR Title LIKE '%' + @SearchTerm + '%'
            OR Description LIKE '%' + @SearchTerm + '%'
        )
    ORDER BY 
        CASE Severity
            WHEN 'Critical' THEN 1
            WHEN 'High' THEN 2
            WHEN 'Medium' THEN 3
            WHEN 'Low' THEN 4
        END,
        Priority,
        CreatedAt DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- =============================================
-- 5. usp_GetQualityRecommendationsByProject
-- Description: Gets recommendations grouped by project
-- =============================================
IF OBJECT_ID('dbo.usp_GetQualityRecommendationsByProject', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetQualityRecommendationsByProject;
GO

CREATE PROCEDURE dbo.usp_GetQualityRecommendationsByProject
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        ISNULL(ProjectName, 'Unassigned') AS ProjectName,
        COUNT(*) AS TotalRecommendations,
        SUM(CASE WHEN Severity = 'Critical' THEN 1 ELSE 0 END) AS CriticalCount,
        SUM(CASE WHEN Severity = 'High' THEN 1 ELSE 0 END) AS HighCount,
        SUM(CASE WHEN Severity = 'Medium' THEN 1 ELSE 0 END) AS MediumCount,
        SUM(CASE WHEN Severity = 'Low' THEN 1 ELSE 0 END) AS LowCount,
        SUM(CASE WHEN Status = 'Open' THEN 1 ELSE 0 END) AS OpenCount,
        SUM(CASE WHEN Status = 'InProgress' THEN 1 ELSE 0 END) AS InProgressCount,
        SUM(CASE WHEN Status = 'Completed' THEN 1 ELSE 0 END) AS CompletedCount,
        AVG(EstimatedImpact) AS AvgEstimatedImpact
    FROM QualityRecommendations
    WHERE IsDeleted = 0
    GROUP BY ProjectName
    ORDER BY TotalRecommendations DESC;
END
GO

-- =============================================
-- 6. usp_GetQualityScoreHistory
-- Description: Gets historical quality evaluations
-- =============================================
IF OBJECT_ID('dbo.usp_GetQualityScoreHistory', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetQualityScoreHistory;
GO

CREATE PROCEDURE dbo.usp_GetQualityScoreHistory
    @Limit INT = 10
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Get the latest N quality evaluations with full radar chart data
    SELECT TOP (@Limit)
        Id,
        Category,
        Score,
        Target,
        Issues,
        CriticalIssues,
        Trend,
        LastUpdated,
        Department,
        Description,
        -- Radar chart fields
        OverallScore,
        TestCoverage,
        CodeQuality,
        PerformanceScore,
        SecurityScore,
        BugDensity
    FROM QualityScores
    WHERE IsDeleted = 0
        AND Category = 'Overall Evaluation' -- Focus on overall evaluations
    ORDER BY LastUpdated DESC;
END
GO

-- =============================================
-- Grant execute permissions
-- =============================================
GRANT EXECUTE ON dbo.usp_GetQualityMetrics TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetQualityScores TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetQualityTrends TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetQualityRecommendations TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetQualityRecommendationsByProject TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetQualityScoreHistory TO [BIPulseAppUser];
GO

PRINT 'Quality Control Dashboard stored procedures created successfully!';
GO
