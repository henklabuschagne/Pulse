// =============================================
// MEETING SERVICE INTERFACE
// =============================================

using System;
using System.Threading.Tasks;
using PulseDashboard.API.DTOs.Notes;

namespace PulseDashboard.API.Services.Interfaces
{
    public interface IMeetingService
    {
        Task<GetMeetingsResponseDto> GetMeetingsAsync(GetMeetingsRequestDto request);
        Task<MeetingDto> GetMeetingByIdAsync(string meetingId);
        Task<CreateMeetingResponseDto> CreateMeetingAsync(CreateMeetingRequestDto request, string userId);
        Task<UpdateMeetingResponseDto> UpdateMeetingAsync(UpdateMeetingRequestDto request, string userId);
        Task<DeleteMeetingResponseDto> DeleteMeetingAsync(string meetingId, string userId);
        Task<GetCalendarEventsResponseDto> GetCalendarEventsAsync(GetCalendarEventsRequestDto request);
        Task<MeetingMetricsDto> GetMetricsAsync();
    }
}
