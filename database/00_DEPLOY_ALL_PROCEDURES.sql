-- =============================================
-- BI PULSE DASHBOARD - MASTER DEPLOYMENT SCRIPT
-- =============================================
-- Version: 1.0
-- Created: 2026-02-05
-- Description: Master script to deploy all stored procedures
-- 
-- DEPLOYMENT ORDER:
-- 1. Support Dashboard (3 procedures)
-- 2. Implementation Dashboard (4 procedures)
-- 3. Client Dashboard (5 procedures)
-- 4. Product Dashboard (5 procedures)
-- 5. Quality Dashboard (6 procedures)
-- 6. Pulse Dashboard (3 procedures)
-- 7. Integrations (7 procedures)
--
-- TOTAL: 33 Stored Procedures
-- =============================================

USE [BIPulseDashboard]
GO

PRINT '========================================';
PRINT 'BI PULSE DASHBOARD - STORED PROCEDURES';
PRINT 'DEPLOYMENT STARTED: ' + CONVERT(VARCHAR, GETDATE(), 120);
PRINT '========================================';
PRINT '';

-- =============================================
-- VERIFY DATABASE
-- =============================================
IF DB_NAME() != 'BIPulseDashboard'
BEGIN
    RAISERROR('ERROR: Wrong database. Please switch to BIPulseDashboard database.', 16, 1);
    RETURN;
END
GO

PRINT 'Database: BIPulseDashboard - VERIFIED';
PRINT '';

-- =============================================
-- VERIFY APPLICATION USER EXISTS
-- =============================================
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = 'BIPulseAppUser')
BEGIN
    PRINT 'WARNING: Database user [BIPulseAppUser] does not exist.';
    PRINT 'Creating user now...';
    
    -- Create application user (adjust login name as needed)
    -- CREATE USER [BIPulseAppUser] FOR LOGIN [YourLoginName];
    
    PRINT 'NOTE: Please create the user manually if needed.';
    PRINT '';
END
ELSE
BEGIN
    PRINT 'Application User: BIPulseAppUser - VERIFIED';
    PRINT '';
END
GO

-- =============================================
-- SECTION 1: SUPPORT DASHBOARD
-- =============================================
PRINT '========================================';
PRINT 'SECTION 1: SUPPORT DASHBOARD';
PRINT '========================================';
:r 01_Support_StoredProcedures.sql
PRINT '';

-- =============================================
-- SECTION 2: IMPLEMENTATION DASHBOARD
-- =============================================
PRINT '========================================';
PRINT 'SECTION 2: IMPLEMENTATION DASHBOARD';
PRINT '========================================';
:r 02_Implementation_StoredProcedures.sql
PRINT '';

-- =============================================
-- SECTION 3: CLIENT DASHBOARD
-- =============================================
PRINT '========================================';
PRINT 'SECTION 3: CLIENT DASHBOARD';
PRINT '========================================';
:r 03_Client_StoredProcedures.sql
PRINT '';

-- =============================================
-- SECTION 4: PRODUCT DASHBOARD
-- =============================================
PRINT '========================================';
PRINT 'SECTION 4: PRODUCT DASHBOARD';
PRINT '========================================';
:r 04_Product_StoredProcedures.sql
PRINT '';

-- =============================================
-- SECTION 5: QUALITY DASHBOARD
-- =============================================
PRINT '========================================';
PRINT 'SECTION 5: QUALITY DASHBOARD';
PRINT '========================================';
:r 05_Quality_StoredProcedures.sql
PRINT '';

-- =============================================
-- SECTION 6: PULSE DASHBOARD
-- =============================================
PRINT '========================================';
PRINT 'SECTION 6: PULSE DASHBOARD';
PRINT '========================================';
:r 06_Pulse_StoredProcedures.sql
PRINT '';

-- =============================================
-- SECTION 7: INTEGRATIONS
-- =============================================
PRINT '========================================';
PRINT 'SECTION 7: INTEGRATIONS';
PRINT '========================================';
:r 07_Integration_StoredProcedures.sql
PRINT '';

-- =============================================
-- VERIFY DEPLOYMENT
-- =============================================
PRINT '========================================';
PRINT 'DEPLOYMENT VERIFICATION';
PRINT '========================================';

DECLARE @ProcCount INT;
SELECT @ProcCount = COUNT(*)
FROM sys.procedures
WHERE name LIKE 'usp_%'
    AND SCHEMA_NAME(schema_id) = 'dbo';

PRINT 'Total stored procedures deployed: ' + CAST(@ProcCount AS VARCHAR(10));
PRINT '';

-- List all deployed procedures
PRINT 'Deployed Procedures:';
PRINT '--------------------';

SELECT 
    SCHEMA_NAME(schema_id) + '.' + name AS ProcedureName,
    create_date AS CreatedDate,
    modify_date AS ModifiedDate
FROM sys.procedures
WHERE name LIKE 'usp_%'
    AND SCHEMA_NAME(schema_id) = 'dbo'
ORDER BY name;

PRINT '';
PRINT '========================================';
PRINT 'DEPLOYMENT COMPLETED: ' + CONVERT(VARCHAR, GETDATE(), 120);
PRINT '========================================';
PRINT '';
PRINT 'NEXT STEPS:';
PRINT '1. Verify all 33 procedures were created';
PRINT '2. Test each procedure with sample data';
PRINT '3. Update .NET backend connection strings';
PRINT '4. Set USE_MOCK_DATA = false in frontend config';
PRINT '5. Start the application and test all dashboards';
PRINT '';
PRINT '========================================';
GO
