// =============================================
// MEETING DTOs
// =============================================
// Version: 1.0
// Created: 2026-02-05
// Description: Data Transfer Objects for Meetings
// =============================================

using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace PulseDashboard.API.DTOs.Notes
{
    // ===== MEETING DTOs =====
    
    public class MeetingDto
    {
        public Guid Id { get; set; }
        public string MeetingId { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public DateTime MeetingDate { get; set; }
        public int? Duration { get; set; }
        public string Type { get; set; } // Monthly, Weekly, AdHoc, Quarterly
        public string Status { get; set; } // Scheduled, InProgress, Completed, Cancelled
        public string Location { get; set; }
        public bool IsVirtual { get; set; }
        public string MeetingLink { get; set; }
        public string Attendees { get; set; }
        public string AttendeeNames { get; set; }
        public string Organizer { get; set; }
        public string OrganizerName { get; set; }
        public string Agenda { get; set; }
        public string RecurrenceRule { get; set; }
        public Guid? ParentMeetingId { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public string CreatedBy { get; set; }
        public string UpdatedBy { get; set; }
        
        // Calculated fields
        public int? NotesCount { get; set; }
        public int? TasksCount { get; set; }
        public int? ActionPointsCount { get; set; }
    }
    
    public class CreateMeetingRequestDto
    {
        [Required]
        [StringLength(255)]
        public string Title { get; set; }
        
        public string Description { get; set; }
        
        [Required]
        public DateTime MeetingDate { get; set; }
        
        public int? Duration { get; set; }
        
        [Required]
        [RegularExpression("Monthly|Weekly|AdHoc|Quarterly")]
        public string Type { get; set; }
        
        public string Location { get; set; }
        public bool IsVirtual { get; set; } = true;
        public string MeetingLink { get; set; }
        public List<string> Attendees { get; set; }
        public string AttendeeNames { get; set; }
        public string Agenda { get; set; }
        public string RecurrenceRule { get; set; }
    }
    
    public class UpdateMeetingRequestDto
    {
        [Required]
        public string Id { get; set; }
        
        [StringLength(255)]
        public string Title { get; set; }
        
        public string Description { get; set; }
        public DateTime? MeetingDate { get; set; }
        public int? Duration { get; set; }
        
        [RegularExpression("Monthly|Weekly|AdHoc|Quarterly")]
        public string Type { get; set; }
        
        [RegularExpression("Scheduled|InProgress|Completed|Cancelled")]
        public string Status { get; set; }
        
        public string Location { get; set; }
        public bool? IsVirtual { get; set; }
        public string MeetingLink { get; set; }
        public List<string> Attendees { get; set; }
        public string AttendeeNames { get; set; }
        public string Agenda { get; set; }
    }
    
    public class GetMeetingsRequestDto
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 20;
        public string Status { get; set; }
        public string Type { get; set; }
        public string Organizer { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
        public string SearchTerm { get; set; }
    }
    
    public class GetMeetingsResponseDto
    {
        public List<MeetingDto> Meetings { get; set; }
        public int TotalCount { get; set; }
        public int PageNumber { get; set; }
        public int PageSize { get; set; }
    }
    
    public class CreateMeetingResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string MeetingId { get; set; }
    }
    
    public class UpdateMeetingResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
    }
    
    public class DeleteMeetingResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
    }
    
    // ===== CALENDAR DTOs =====
    
    public class CalendarEventDto
    {
        public string EventType { get; set; } // meeting, task
        public string EventId { get; set; }
        public string Title { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string Description { get; set; }
        public string Status { get; set; }
        public string Location { get; set; }
        public bool? IsVirtual { get; set; }
        public string Category { get; set; }
        public string Owner { get; set; }
    }
    
    public class GetCalendarEventsRequestDto
    {
        [Required]
        [Range(2020, 2100)]
        public int Year { get; set; }
        
        [Required]
        [Range(1, 12)]
        public int Month { get; set; }
        
        public string UserId { get; set; }
    }
    
    public class GetCalendarEventsResponseDto
    {
        public List<CalendarEventDto> Events { get; set; }
        public int Year { get; set; }
        public int Month { get; set; }
    }
    
    // ===== METRICS DTOs =====
    
    public class MeetingMetricsDto
    {
        public int TotalMeetings { get; set; }
        public int ScheduledMeetings { get; set; }
        public int CompletedMeetings { get; set; }
        public int TotalNotes { get; set; }
        public int TotalTasks { get; set; }
        public int TotalActionPoints { get; set; }
        public int UpcomingMeetingsThisWeek { get; set; }
        public int UpcomingMeetingsThisMonth { get; set; }
    }
}
