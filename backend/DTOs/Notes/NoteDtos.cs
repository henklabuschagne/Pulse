// =============================================
// NOTE DTOs
// =============================================
// Version: 1.0
// Created: 2026-02-05
// Description: Data Transfer Objects for Notes
// =============================================

using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace PulseDashboard.API.DTOs.Notes
{
    public class NoteDto
    {
        public Guid Id { get; set; }
        public string NoteId { get; set; }
        public Guid? MeetingId { get; set; }
        public string MeetingTitle { get; set; }
        public DateTime? MeetingDate { get; set; }
        public string Title { get; set; }
        public string Content { get; set; }
        public string ContentHtml { get; set; }
        public string Summary { get; set; }
        public string KeyPoints { get; set; }
        public bool IsAIEnhanced { get; set; }
        public DateTime? AIProcessedAt { get; set; }
        public string Tags { get; set; }
        public string Category { get; set; }
        public bool IsPrivate { get; set; }
        public string SharedWith { get; set; }
        public int AttachmentsCount { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public string CreatedBy { get; set; }
        public string CreatedByName { get; set; }
        public string UpdatedBy { get; set; }
        
        // Calculated fields
        public int? ActionPointsCount { get; set; }
        public int? TasksCount { get; set; }
    }
    
    public class CreateNoteRequestDto
    {
        public string MeetingId { get; set; }
        
        [Required]
        [StringLength(255)]
        public string Title { get; set; }
        
        [Required]
        public string Content { get; set; }
        
        public string ContentHtml { get; set; }
        public List<string> Tags { get; set; }
        public string Category { get; set; }
        public bool IsPrivate { get; set; } = false;
        public List<string> SharedWith { get; set; }
    }
    
    public class UpdateNoteRequestDto
    {
        [Required]
        public string Id { get; set; }
        
        public string MeetingId { get; set; }
        
        [StringLength(255)]
        public string Title { get; set; }
        
        public string Content { get; set; }
        public string ContentHtml { get; set; }
        public string Summary { get; set; }
        public List<string> KeyPoints { get; set; }
        public List<string> Tags { get; set; }
        public string Category { get; set; }
        public bool? IsPrivate { get; set; }
        public List<string> SharedWith { get; set; }
    }
    
    public class GetNotesRequestDto
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 20;
        public string MeetingId { get; set; }
        public string CreatedBy { get; set; }
        public string Category { get; set; }
        public string SearchTerm { get; set; }
    }
    
    public class GetNotesResponseDto
    {
        public List<NoteDto> Notes { get; set; }
        public int TotalCount { get; set; }
        public int PageNumber { get; set; }
        public int PageSize { get; set; }
    }
    
    public class CreateNoteResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string NoteId { get; set; }
    }
    
    public class UpdateNoteResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
    }
    
    public class DeleteNoteResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
    }
    
    // ===== AI-SPECIFIC DTOs =====
    
    public class AIEnhanceNoteRequestDto
    {
        [Required]
        public string NoteId { get; set; }
        
        [Required]
        public string Content { get; set; }
        
        [Required]
        [RegularExpression("summarize|keypoints|full")]
        public string EnhancementType { get; set; }
    }
    
    public class AIEnhanceNoteResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string Summary { get; set; }
        public List<string> KeyPoints { get; set; }
        public string ImprovedContent { get; set; }
    }
    
    public class AIExtractActionsRequestDto
    {
        [Required]
        public string NoteId { get; set; }
        
        [Required]
        public string Content { get; set; }
    }
    
    public class AIActionPointSuggestion
    {
        public string Description { get; set; }
        public string Priority { get; set; }
        public string SuggestedAssignee { get; set; }
        public DateTime? SuggestedDueDate { get; set; }
    }
    
    public class AIExtractActionsResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public List<AIActionPointSuggestion> ActionPoints { get; set; }
    }
}
