-- =============================================
-- Support Dashboard Stored Procedures
-- =============================================

USE [BIPulseDashboard]
GO

-- =============================================
-- Procedure: sp_GetSupportMetrics
-- Description: Get aggregated support metrics
-- =============================================
CREATE OR ALTER PROCEDURE [dbo].[sp_GetSupportMetrics]
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        SUM(CASE WHEN [Status] = 'Open' THEN 1 ELSE 0 END) AS OpenTickets,
        SUM(CASE WHEN [Status] = 'InProgress' THEN 1 ELSE 0 END) AS InProgressTickets,
        SUM(CASE WHEN [Status] = 'Resolved' THEN 1 ELSE 0 END) AS ResolvedTickets,
        SUM(CASE WHEN [Status] = 'Closed' THEN 1 ELSE 0 END) AS ClosedTickets,
        AVG(ISNULL([ResponseTime], 0)) AS AvgResponseTime,
        AVG(ISNULL([ResolutionTime], 0)) AS AvgResolutionTime,
        (SELECT COUNT(*) * 100.0 / NULLIF(COUNT(*), 0) 
         FROM [SupportTickets] 
         WHERE [ResponseTime] <= 60) AS SlaCompliance
    FROM [dbo].[SupportTickets]
    WHERE [CreatedAt] >= DATEADD(MONTH, -1, GETUTCDATE());
END
GO

-- =============================================
-- Procedure: sp_GetSupportTickets
-- Description: Get support tickets with pagination and filtering
-- =============================================
CREATE OR ALTER PROCEDURE [dbo].[sp_GetSupportTickets]
    @PageNumber INT = 1,
    @PageSize INT = 10,
    @Status NVARCHAR(50) = NULL,
    @Priority NVARCHAR(50) = NULL,
    @AssigneeName NVARCHAR(255) = NULL,
    @SearchTerm NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;

    SELECT 
        [Id],
        [ExternalTicketId] AS TicketId,
        [Title],
        [Description],
        [Status],
        [Priority],
        [AssigneeName],
        [CustomerName],
        [CustomerEmail],
        [ResponseTime],
        [ResolutionTime],
        [Category],
        [SubCategory],
        [CreatedAt],
        [UpdatedAt],
        [ResolvedAt],
        [ClosedAt]
    FROM [dbo].[SupportTickets]
    WHERE 
        (@Status IS NULL OR [Status] = @Status)
        AND (@Priority IS NULL OR [Priority] = @Priority)
        AND (@AssigneeName IS NULL OR [AssigneeName] LIKE '%' + @AssigneeName + '%')
        AND (@SearchTerm IS NULL OR [Title] LIKE '%' + @SearchTerm + '%' OR [Description] LIKE '%' + @SearchTerm + '%')
    ORDER BY [CreatedAt] DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;

    -- Get total count
    SELECT COUNT(*) AS TotalCount
    FROM [dbo].[SupportTickets]
    WHERE 
        (@Status IS NULL OR [Status] = @Status)
        AND (@Priority IS NULL OR [Priority] = @Priority)
        AND (@AssigneeName IS NULL OR [AssigneeName] LIKE '%' + @AssigneeName + '%')
        AND (@SearchTerm IS NULL OR [Title] LIKE '%' + @SearchTerm + '%' OR [Description] LIKE '%' + @SearchTerm + '%');
END
GO

-- =============================================
-- Procedure: sp_GetSupportTrends
-- Description: Get support ticket trends over time
-- =============================================
CREATE OR ALTER PROCEDURE [dbo].[sp_GetSupportTrends]
    @Days INT = 14
AS
BEGIN
    SET NOCOUNT ON;

    WITH DateRange AS (
        SELECT CAST(DATEADD(DAY, -@Days + 1, GETUTCDATE()) AS DATE) AS StartDate,
               CAST(GETUTCDATE() AS DATE) AS EndDate
    ),
    Dates AS (
        SELECT CAST(DATEADD(DAY, Number, StartDate) AS DATE) AS [Date]
        FROM DateRange
        CROSS JOIN master.dbo.spt_values
        WHERE Type = 'P' 
        AND Number <= DATEDIFF(DAY, StartDate, EndDate)
    )
    SELECT 
        d.[Date],
        ISNULL(created.TicketsCreated, 0) AS TicketsCreated,
        ISNULL(resolved.TicketsResolved, 0) AS TicketsResolved,
        ISNULL(closed.TicketsClosed, 0) AS TicketsClosed,
        ISNULL(avgResp.AvgResponseTime, 0) AS AvgResponseTime
    FROM Dates d
    LEFT JOIN (
        SELECT CAST([CreatedAt] AS DATE) AS [Date], COUNT(*) AS TicketsCreated
        FROM [dbo].[SupportTickets]
        GROUP BY CAST([CreatedAt] AS DATE)
    ) created ON d.[Date] = created.[Date]
    LEFT JOIN (
        SELECT CAST([ResolvedAt] AS DATE) AS [Date], COUNT(*) AS TicketsResolved
        FROM [dbo].[SupportTickets]
        WHERE [ResolvedAt] IS NOT NULL
        GROUP BY CAST([ResolvedAt] AS DATE)
    ) resolved ON d.[Date] = resolved.[Date]
    LEFT JOIN (
        SELECT CAST([ClosedAt] AS DATE) AS [Date], COUNT(*) AS TicketsClosed
        FROM [dbo].[SupportTickets]
        WHERE [ClosedAt] IS NOT NULL
        GROUP BY CAST([ClosedAt] AS DATE)
    ) closed ON d.[Date] = closed.[Date]
    LEFT JOIN (
        SELECT CAST([CreatedAt] AS DATE) AS [Date], AVG([ResponseTime]) AS AvgResponseTime
        FROM [dbo].[SupportTickets]
        WHERE [ResponseTime] IS NOT NULL
        GROUP BY CAST([CreatedAt] AS DATE)
    ) avgResp ON d.[Date] = avgResp.[Date]
    ORDER BY d.[Date];
END
GO

-- =============================================
-- Procedure: sp_UpsertSupportTicket
-- Description: Insert or update a support ticket
-- =============================================
CREATE OR ALTER PROCEDURE [dbo].[sp_UpsertSupportTicket]
    @ExternalTicketId NVARCHAR(100),
    @Title NVARCHAR(500),
    @Description NVARCHAR(MAX) = NULL,
    @Status NVARCHAR(50),
    @Priority NVARCHAR(50),
    @AssigneeName NVARCHAR(255) = NULL,
    @CustomerName NVARCHAR(255) = NULL,
    @CustomerEmail NVARCHAR(255) = NULL,
    @ResponseTime INT = NULL,
    @Category NVARCHAR(100) = NULL,
    @SubCategory NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    MERGE [dbo].[SupportTickets] AS target
    USING (SELECT @ExternalTicketId AS ExternalTicketId) AS source
    ON target.[ExternalTicketId] = source.ExternalTicketId
    WHEN MATCHED THEN
        UPDATE SET
            [Title] = @Title,
            [Description] = @Description,
            [Status] = @Status,
            [Priority] = @Priority,
            [AssigneeName] = @AssigneeName,
            [CustomerName] = @CustomerName,
            [CustomerEmail] = @CustomerEmail,
            [ResponseTime] = @ResponseTime,
            [Category] = @Category,
            [SubCategory] = @SubCategory,
            [UpdatedAt] = GETUTCDATE(),
            [LastSyncedAt] = GETUTCDATE(),
            [ResolvedAt] = CASE WHEN @Status = 'Resolved' AND [ResolvedAt] IS NULL THEN GETUTCDATE() ELSE [ResolvedAt] END,
            [ClosedAt] = CASE WHEN @Status = 'Closed' AND [ClosedAt] IS NULL THEN GETUTCDATE() ELSE [ClosedAt] END
    WHEN NOT MATCHED THEN
        INSERT ([Id], [ExternalTicketId], [Title], [Description], [Status], [Priority], [AssigneeName], 
                [CustomerName], [CustomerEmail], [ResponseTime], [Category], [SubCategory], [CreatedAt], [LastSyncedAt])
        VALUES (NEWID(), @ExternalTicketId, @Title, @Description, @Status, @Priority, @AssigneeName,
                @CustomerName, @CustomerEmail, @ResponseTime, @Category, @SubCategory, GETUTCDATE(), GETUTCDATE());
END
GO

PRINT 'Support stored procedures created successfully';
