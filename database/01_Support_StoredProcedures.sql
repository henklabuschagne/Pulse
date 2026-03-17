-- =============================================
-- SUPPORT DASHBOARD STORED PROCEDURES
-- =============================================
-- Version: 1.0
-- Created: 2026-02-05
-- Description: Stored procedures for Support Dashboard operations
-- =============================================

USE [BIPulseDashboard]
GO

-- =============================================
-- 1. usp_GetSupportMetrics
-- Description: Gets aggregated support metrics
-- =============================================
IF OBJECT_ID('dbo.usp_GetSupportMetrics', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetSupportMetrics;
GO

CREATE PROCEDURE dbo.usp_GetSupportMetrics
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        -- Ticket counts by status
        SUM(CASE WHEN Status = 'Open' THEN 1 ELSE 0 END) AS OpenTickets,
        SUM(CASE WHEN Status = 'InProgress' THEN 1 ELSE 0 END) AS InProgressTickets,
        SUM(CASE WHEN Status = 'Resolved' THEN 1 ELSE 0 END) AS ResolvedTickets,
        SUM(CASE WHEN Status = 'Closed' THEN 1 ELSE 0 END) AS ClosedTickets,
        
        -- Average response and resolution times (in minutes)
        AVG(CASE 
            WHEN ResponseTime IS NOT NULL AND ResponseTime > 0 
            THEN ResponseTime 
            ELSE NULL 
        END) AS AvgResponseTime,
        
        AVG(CASE 
            WHEN ResolutionTime IS NOT NULL AND ResolutionTime > 0 
            THEN ResolutionTime 
            ELSE NULL 
        END) AS AvgResolutionTime,
        
        -- Customer satisfaction (average of satisfaction scores)
        AVG(CASE 
            WHEN SatisfactionScore IS NOT NULL AND SatisfactionScore > 0 
            THEN SatisfactionScore 
            ELSE NULL 
        END) AS CustomerSatisfaction,
        
        -- SLA Compliance (percentage of tickets resolved within SLA)
        CAST(
            (SUM(CASE WHEN IsSLAMet = 1 THEN 1.0 ELSE 0.0 END) / 
            NULLIF(COUNT(*), 0)) * 100 
            AS DECIMAL(5,2)
        ) AS SlaCompliance
        
    FROM SupportTickets
    WHERE IsDeleted = 0;
END
GO

-- =============================================
-- 2. usp_GetSupportTickets
-- Description: Gets paginated list of support tickets
-- =============================================
IF OBJECT_ID('dbo.usp_GetSupportTickets', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetSupportTickets;
GO

CREATE PROCEDURE dbo.usp_GetSupportTickets
    @PageNumber INT = 1,
    @PageSize INT = 10,
    @Status NVARCHAR(50) = NULL,
    @Priority NVARCHAR(50) = NULL,
    @SearchTerm NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;
    
    -- Get total count
    DECLARE @TotalCount INT;
    
    SELECT @TotalCount = COUNT(*)
    FROM SupportTickets
    WHERE IsDeleted = 0
        AND (@Status IS NULL OR Status = @Status)
        AND (@Priority IS NULL OR Priority = @Priority)
        AND (
            @SearchTerm IS NULL 
            OR Title LIKE '%' + @SearchTerm + '%'
            OR Description LIKE '%' + @SearchTerm + '%'
            OR TicketId LIKE '%' + @SearchTerm + '%'
        );
    
    -- Get paginated results
    SELECT 
        Id,
        TicketId,
        Title,
        Description,
        Status,
        Priority,
        AssigneeId,
        AssigneeName,
        CustomerId,
        CustomerName,
        ResponseTime,
        ResolutionTime,
        SatisfactionScore,
        IsSLAMet,
        CreatedAt,
        UpdatedAt,
        @TotalCount AS TotalCount,
        @PageNumber AS PageNumber,
        @PageSize AS PageSize
    FROM SupportTickets
    WHERE IsDeleted = 0
        AND (@Status IS NULL OR Status = @Status)
        AND (@Priority IS NULL OR Priority = @Priority)
        AND (
            @SearchTerm IS NULL 
            OR Title LIKE '%' + @SearchTerm + '%'
            OR Description LIKE '%' + @SearchTerm + '%'
            OR TicketId LIKE '%' + @SearchTerm + '%'
        )
    ORDER BY CreatedAt DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- =============================================
-- 3. usp_GetSupportTrends
-- Description: Gets support ticket trends over time
-- =============================================
IF OBJECT_ID('dbo.usp_GetSupportTrends', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetSupportTrends;
GO

CREATE PROCEDURE dbo.usp_GetSupportTrends
    @Days INT = 14
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @StartDate DATE = DATEADD(DAY, -@Days, GETDATE());
    
    -- Generate date series and join with aggregated ticket data
    WITH DateSeries AS (
        SELECT CAST(DATEADD(DAY, number, @StartDate) AS DATE) AS Date
        FROM master..spt_values
        WHERE type = 'P' 
            AND number BETWEEN 0 AND @Days - 1
    ),
    TicketStats AS (
        SELECT 
            CAST(CreatedAt AS DATE) AS Date,
            COUNT(*) AS TicketsCreated,
            SUM(CASE WHEN Status IN ('Resolved', 'Closed') THEN 1 ELSE 0 END) AS TicketsResolved,
            SUM(CASE WHEN Status = 'Closed' THEN 1 ELSE 0 END) AS TicketsClosed,
            AVG(CASE WHEN ResponseTime IS NOT NULL THEN ResponseTime ELSE NULL END) AS AvgResponseTime
        FROM SupportTickets
        WHERE IsDeleted = 0
            AND CreatedAt >= @StartDate
        GROUP BY CAST(CreatedAt AS DATE)
    )
    SELECT 
        ds.Date,
        ISNULL(ts.TicketsCreated, 0) AS TicketsCreated,
        ISNULL(ts.TicketsResolved, 0) AS TicketsResolved,
        ISNULL(ts.TicketsClosed, 0) AS TicketsClosed,
        ISNULL(ts.AvgResponseTime, 0) AS AvgResponseTime
    FROM DateSeries ds
    LEFT JOIN TicketStats ts ON ds.Date = ts.Date
    ORDER BY ds.Date;
END
GO

-- =============================================
-- Grant execute permissions
-- =============================================
GRANT EXECUTE ON dbo.usp_GetSupportMetrics TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetSupportTickets TO [BIPulseAppUser];
GRANT EXECUTE ON dbo.usp_GetSupportTrends TO [BIPulseAppUser];
GO

PRINT 'Support Dashboard stored procedures created successfully!';
GO
