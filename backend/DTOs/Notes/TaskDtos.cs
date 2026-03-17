// =============================================
// TASK & ACTION POINT DTOs
// =============================================
// Version: 1.0
// Created: 2026-02-05
// Description: Data Transfer Objects for Tasks and Action Points
// =============================================

using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace PulseDashboard.API.DTOs.Notes
{
    // ===== TASK DTOs =====
    
    public class TaskDto
    {
        public Guid Id { get; set; }
        public string TaskId { get; set; }
        public Guid? NoteId { get; set; }
        public string NoteTitle { get; set; }
        public Guid? MeetingId { get; set; }
        public string MeetingTitle { get; set; }
        public DateTime? MeetingDate { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public string Status { get; set; } // NotStarted, InProgress, Completed, Blocked, Cancelled
        public string Priority { get; set; } // Low, Medium, High, Critical
        public DateTime? DueDate { get; set; }
        public DateTime? CompletedAt { get; set; }
        public string AssignedTo { get; set; }
        public string AssignedToName { get; set; }
        public decimal? EstimatedHours { get; set; }
        public decimal? ActualHours { get; set; }
        public string Tags { get; set; }
        public string Category { get; set; }
        public Guid? ParentTaskId { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public string CreatedBy { get; set; }
        public string UpdatedBy { get; set; }
        
        // Calculated field
        public bool? IsOverdue { get; set; }
    }
    
    public class CreateTaskRequestDto
    {
        public string NoteId { get; set; }
        public string MeetingId { get; set; }
        
        [Required]
        [StringLength(255)]
        public string Title { get; set; }
        
        public string Description { get; set; }
        
        [RegularExpression("Low|Medium|High|Critical")]
        public string Priority { get; set; } = "Medium";
        
        public DateTime? DueDate { get; set; }
        public string AssignedTo { get; set; }
        public string AssignedToName { get; set; }
        public decimal? EstimatedHours { get; set; }
        public List<string> Tags { get; set; }
        public string Category { get; set; }
        public string ParentTaskId { get; set; }
    }
    
    public class UpdateTaskRequestDto
    {
        [Required]
        public string Id { get; set; }
        
        public string NoteId { get; set; }
        public string MeetingId { get; set; }
        
        [StringLength(255)]
        public string Title { get; set; }
        
        public string Description { get; set; }
        
        [RegularExpression("NotStarted|InProgress|Completed|Blocked|Cancelled")]
        public string Status { get; set; }
        
        [RegularExpression("Low|Medium|High|Critical")]
        public string Priority { get; set; }
        
        public DateTime? DueDate { get; set; }
        public DateTime? CompletedAt { get; set; }
        public string AssignedTo { get; set; }
        public string AssignedToName { get; set; }
        public decimal? EstimatedHours { get; set; }
        public decimal? ActualHours { get; set; }
        public List<string> Tags { get; set; }
        public string Category { get; set; }
    }
    
    public class UpdateTaskStatusRequestDto
    {
        [Required]
        public string Id { get; set; }
        
        [Required]
        [RegularExpression("NotStarted|InProgress|Completed|Blocked|Cancelled")]
        public string Status { get; set; }
        
        public DateTime? CompletedAt { get; set; }
    }
    
    public class GetTasksRequestDto
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 20;
        public string Status { get; set; }
        public string Priority { get; set; }
        public string AssignedTo { get; set; }
        public string MeetingId { get; set; }
        public DateTime? DueDateFrom { get; set; }
        public DateTime? DueDateTo { get; set; }
        public string SearchTerm { get; set; }
    }
    
    public class GetTasksResponseDto
    {
        public List<TaskDto> Tasks { get; set; }
        public int TotalCount { get; set; }
        public int PageNumber { get; set; }
        public int PageSize { get; set; }
    }
    
    public class CreateTaskResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string TaskId { get; set; }
    }
    
    public class UpdateTaskResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
    }
    
    public class DeleteTaskResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
    }
    
    // ===== ACTION POINT DTOs =====
    
    public class ActionPointDto
    {
        public Guid Id { get; set; }
        public string ActionPointId { get; set; }
        public Guid NoteId { get; set; }
        public string NoteTitle { get; set; }
        public Guid? MeetingId { get; set; }
        public string MeetingTitle { get; set; }
        public DateTime? MeetingDate { get; set; }
        public string Description { get; set; }
        public string Status { get; set; } // Open, InProgress, Completed, Deferred
        public string Priority { get; set; } // Low, Medium, High
        public string AssignedTo { get; set; }
        public string AssignedToName { get; set; }
        public DateTime? DueDate { get; set; }
        public DateTime? CompletedAt { get; set; }
        public Guid? LinkedTaskId { get; set; }
        public bool IsAIExtracted { get; set; }
        public DateTime? ExtractedAt { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public string CreatedBy { get; set; }
        public string UpdatedBy { get; set; }
    }
    
    public class CreateActionPointRequestDto
    {
        [Required]
        public string NoteId { get; set; }
        
        public string MeetingId { get; set; }
        
        [Required]
        public string Description { get; set; }
        
        [RegularExpression("Low|Medium|High")]
        public string Priority { get; set; } = "Medium";
        
        public string AssignedTo { get; set; }
        public string AssignedToName { get; set; }
        public DateTime? DueDate { get; set; }
        public bool IsAIExtracted { get; set; } = false;
    }
    
    public class UpdateActionPointRequestDto
    {
        [Required]
        public string Id { get; set; }
        
        public string Description { get; set; }
        
        [RegularExpression("Open|InProgress|Completed|Deferred")]
        public string Status { get; set; }
        
        [RegularExpression("Low|Medium|High")]
        public string Priority { get; set; }
        
        public string AssignedTo { get; set; }
        public string AssignedToName { get; set; }
        public DateTime? DueDate { get; set; }
        public DateTime? CompletedAt { get; set; }
    }
    
    public class GetActionPointsRequestDto
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 50;
        public string NoteId { get; set; }
        public string MeetingId { get; set; }
        public string Status { get; set; }
        public string AssignedTo { get; set; }
    }
    
    public class GetActionPointsResponseDto
    {
        public List<ActionPointDto> ActionPoints { get; set; }
        public int TotalCount { get; set; }
        public int PageNumber { get; set; }
        public int PageSize { get; set; }
    }
    
    public class CreateActionPointResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string ActionPointId { get; set; }
    }
    
    public class UpdateActionPointResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
    }
    
    public class DeleteActionPointResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
    }
    
    public class ConvertActionPointToTaskRequestDto
    {
        [Required]
        public string ActionPointId { get; set; }
        
        public string TaskTitle { get; set; }
        public string TaskDescription { get; set; }
    }
    
    public class ConvertActionPointToTaskResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string TaskId { get; set; }
    }
}
