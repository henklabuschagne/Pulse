-- =============================================
-- CLIENT DASHBOARD STORED PROCEDURES
-- =============================================
-- Version: 1.0
-- Created: 2026-02-05
-- Description: Stored procedures for Client Dashboard operations
-- =============================================

USE [BIPulseDashboard]
GO

-- =============================================
-- 1. usp_GetClientMetrics
-- Description: Gets aggregated client metrics
-- =============================================
IF OBJECT_ID('dbo.usp_GetClientMetrics', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetClientMetrics;
GO

CREATE PROCEDURE dbo.usp_GetClientMetrics
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        -- Client counts by status
        SUM(CASE WHEN Status = 'Active' THEN 1 ELSE 0 END) AS ActiveClients,
        SUM(CASE WHEN Status = 'Inactive' THEN 1 ELSE 0 END) AS InactiveClients,
        SUM(CASE WHEN Status = 'Prospect' THEN 1 ELSE 0 END) AS ProspectClients,
        
        -- Total client value (LTV or contract value)
        SUM(ISNULL(Value, 0)) AS TotalValue,
        
        -- Average satisfaction score
        AVG(CASE 
            WHEN SatisfactionScore IS NOT NULL AND SatisfactionScore > 0 
            THEN SatisfactionScore 
            ELSE NULL 
        END) AS AvgSatisfaction,
        
        -- New clients this month
        SUM(CASE 
            WHEN CreatedAt >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()), 0)
            THEN 1 
            ELSE 0 
        END) AS NewClientsThisMonth,
        
        -- Churn rate (clients marked inactive this month / total active last month)
        CAST(
            (SUM(CASE 
                WHEN Status = 'Inactive' 
                    AND UpdatedAt >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()), 0)
                THEN 1.0 
                ELSE 0 
            END) / 
            NULLIF(SUM(CASE WHEN Status IN ('Active', 'Inactive') THEN 1.0 ELSE 0 END), 0)) * 100
            AS DECIMAL(5,2)
        ) AS ChurnRate,
        
        -- Retention rate (100 - churn rate)
        100 - CAST(
            (SUM(CASE 
                WHEN Status = 'Inactive' 
                    AND UpdatedAt >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()), 0)
                THEN 1.0 
                ELSE 0 
            END) / 
            NULLIF(SUM(CASE WHEN Status IN ('Active', 'Inactive') THEN 1.0 ELSE 0 END), 0)) * 100
            AS DECIMAL(5,2)
        ) AS RetentionRate
        
    FROM Clients
    WHERE IsDeleted = 0;
END
GO

-- =============================================
-- 2. usp_GetClients
-- Description: Gets paginated list of clients
-- =============================================
IF OBJECT_ID('dbo.usp_GetClients', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetClients;
GO

CREATE PROCEDURE dbo.usp_GetClients
    @PageNumber INT = 1,
    @PageSize INT = 10,
    @Status NVARCHAR(50) = NULL,
    @Industry NVARCHAR(100) = NULL,
    @SearchTerm NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;
    
    -- Get total count
    DECLARE @TotalCount INT;
    
    SELECT @TotalCount = COUNT(*)
    FROM Clients
    WHERE IsDeleted = 0
        AND (@Status IS NULL OR Status = @Status)
        AND (@Industry IS NULL OR Industry = @Industry)
        AND (
            @SearchTerm IS NULL 
            OR Name LIKE '%' + @SearchTerm + '%'
            OR ClientId LIKE '%' + @SearchTerm + '%'
            OR ContactEmail LIKE '%' + @SearchTerm + '%'
        );
    
    -- Get paginated results
    SELECT 
        Id,
        ClientId,
        Name,
        Industry,
        Status,
        Value,
        SatisfactionScore,
        ContactName,
        ContactEmail,
        ContactPhone,
        LastContactDate,
        AccountManagerId,
        AccountManagerName,
        Notes,
        CreatedAt,
        UpdatedAt,
        @TotalCount AS TotalCount,
        @PageNumber AS PageNumber,
        @PageSize AS PageSize
    FROM Clients
    WHERE IsDeleted = 0
        AND (@Status IS NULL OR Status = @Status)
        AND (@Industry IS NULL OR Industry = @Industry)
        AND (
            @SearchTerm IS NULL 
            OR Name LIKE '%' + @SearchTerm + '%'
            OR ClientId LIKE '%' + @SearchTerm + '%'
            OR ContactEmail LIKE '%' + @SearchTerm + '%'
        )
    ORDER BY CreatedAt DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- =============================================
-- 3. usp_GetIndustryDistribution
-- Description: Gets client distribution by industry
-- =============================================
IF OBJECT_ID('dbo.usp_GetIndustryDistribution', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetIndustryDistribution;
GO

CREATE PROCEDURE dbo.usp_GetIndustryDistribution
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @TotalClients INT;
    SELECT @TotalClients = COUNT(*) FROM Clients WHERE IsDeleted = 0;
    
    SELECT 
        ISNULL(Industry, 'Other') AS Industry,
        COUNT(*) AS Count,
        CAST((COUNT(*) * 100.0 / NULLIF(@TotalClients, 0)) AS DECIMAL(5,2)) AS Percentage
    FROM Clients
    WHERE IsDeleted = 0
    GROUP BY Industry
    ORDER BY Count DESC;
END
GO

-- =============================================
-- 4. usp_GetClientSatisfaction
-- Description: Gets client satisfaction trends
-- =============================================
IF OBJECT_ID('dbo.usp_GetClientSatisfaction', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetClientSatisfaction;
GO

CREATE PROCEDURE dbo.usp_GetClientSatisfaction
    @Days INT = 90
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @StartDate DATE = DATEADD(DAY, -@Days, GETDATE());
    
    -- Get satisfaction scores over time
    WITH DateSeries AS (
        SELECT CAST(DATEADD(DAY, number, @StartDate) AS DATE) AS Date
        FROM master..spt_values
        WHERE type = 'P' 
            AND number BETWEEN 0 AND @Days - 1
    ),
    SatisfactionData AS (
        SELECT 
            CAST(UpdatedAt AS DATE) AS Date,
            AVG(SatisfactionScore) AS AvgScore,
            COUNT(*) AS ClientCount
        FROM Clients
        WHERE IsDeleted = 0
            AND SatisfactionScore IS NOT NULL
            AND UpdatedAt >= @StartDate
        GROUP BY CAST(UpdatedAt AS DATE)
    )
    SELECT 
        ds.Date,
        ISNULL(sd.AvgScore, 0) AS AvgSatisfactionScore,
        ISNULL(sd.ClientCount, 0) AS ClientsRated
    FROM DateSeries ds
    LEFT JOIN SatisfactionData sd ON ds.Date = sd.Date
    ORDER BY ds.Date;
END
GO

-- =============================================
-- 5. usp_GetClientValueDistribution
-- Description: Gets distribution of client values
-- =============================================
IF OBJECT_ID('dbo.usp_GetClientValueDistribution', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetClientValueDistribution;
GO

CREATE PROCEDURE dbo.usp_GetClientValueDistribution
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        CASE 
            WHEN Value < 10000 THEN 'Under $10K'
            WHEN Value >= 10000 AND Value < 50000 THEN '$10K - $50K'
            WHEN Value >= 50000 AND Value < 100000 THEN '$50K - $100K'
            WHEN Value >= 100000 AND Value < 500000 THEN '$100K - $500K'
            WHEN Value >= 500000 THEN 'Over $500K'
            ELSE 'Not Set'
        END AS ValueRange,
        COUNT(*) AS ClientCount,
        SUM(Value) AS TotalValue,
        AVG(Value) AS AvgValue
    FROM Clients
    WHERE IsDeleted = 0
    GROUP BY 
        CASE 
            WHEN Value < 10000 THEN 'Under $10K'
            WHEN Value >= 10000 AND Value < 50000 THEN '$10K - $50K'
            WHEN Value >= 50000 AND Value < 100000 THEN '$50K - $100K'
            WHEN Value >= 100000 AND Value < 500000 THEN '$100K - $500K'
            WHEN Value >= 500000 THEN 'Over $500K'
            ELSE 'Not Set'
        END
    ORDER BY 
        CASE 
            WHEN Value < 10000 THEN 1
            WHEN Value >= 10000 AND Value < 50000 THEN 2
            WHEN Value >= 50000 AND Value < 100000 THEN 3
            WHEN Value >= 100000 AND Value < 500000 THEN 4
            WHEN Value >= 500000 THEN 5
            ELSE 6
        END;
END
GO

-- =============================================
-- Grant execute permissions
-- =============================================
GRANT EXECUTE ON dbo.usp_GetClientMetrics TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetClients TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetIndustryDistribution TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetClientSatisfaction TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetClientValueDistribution TO [BIPulseAppUser];
GO

PRINT 'Client Dashboard stored procedures created successfully!';
GO
