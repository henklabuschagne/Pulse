// =============================================
// COPILOT SERVICE (Azure OpenAI)
// =============================================
// Version: 1.0
// Created: 2026-02-05
// Description: AI service using Azure OpenAI for note enhancement and action extraction
// =============================================

using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using PulseDashboard.API.DTOs.Notes;

namespace PulseDashboard.API.Services
{
    public interface ICopilotService
    {
        Task<AIEnhanceNoteResponseDto> EnhanceNoteAsync(string content, string enhancementType);
        Task<AIExtractActionsResponseDto> ExtractActionPointsAsync(string content);
        Task<string> SummarizeTextAsync(string text);
        Task<List<string>> ExtractKeyPointsAsync(string text);
    }
    
    public class CopilotService : ICopilotService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;
        private readonly ILogger<CopilotService> _logger;
        private readonly string _apiKey;
        private readonly string _endpoint;
        private readonly string _deployment;
        
        public CopilotService(
            HttpClient httpClient,
            IConfiguration configuration,
            ILogger<CopilotService> logger)
        {
            _httpClient = httpClient;
            _configuration = configuration;
            _logger = logger;
            
            // Get Azure OpenAI configuration
            _apiKey = _configuration["AzureOpenAI:ApiKey"];
            _endpoint = _configuration["AzureOpenAI:Endpoint"];
            _deployment = _configuration["AzureOpenAI:Deployment"] ?? "gpt-4";
            
            // Configure HTTP client
            if (!string.IsNullOrEmpty(_apiKey))
            {
                _httpClient.DefaultRequestHeaders.Add("api-key", _apiKey);
            }
        }
        
        public async Task<AIEnhanceNoteResponseDto> EnhanceNoteAsync(string content, string enhancementType)
        {
            try
            {
                if (string.IsNullOrEmpty(_apiKey) || string.IsNullOrEmpty(_endpoint))
                {
                    _logger.LogWarning("Azure OpenAI not configured, returning mock response");
                    return GetMockEnhancement(content, enhancementType);
                }
                
                var response = new AIEnhanceNoteResponseDto
                {
                    Success = true,
                    Message = "Note enhanced successfully"
                };
                
                switch (enhancementType.ToLower())
                {
                    case "summarize":
                        response.Summary = await SummarizeTextAsync(content);
                        break;
                        
                    case "keypoints":
                        response.KeyPoints = await ExtractKeyPointsAsync(content);
                        break;
                        
                    case "full":
                        response.Summary = await SummarizeTextAsync(content);
                        response.KeyPoints = await ExtractKeyPointsAsync(content);
                        response.ImprovedContent = await ImproveTextAsync(content);
                        break;
                        
                    default:
                        response.Success = false;
                        response.Message = "Invalid enhancement type";
                        break;
                }
                
                return response;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error enhancing note with AI");
                return new AIEnhanceNoteResponseDto
                {
                    Success = false,
                    Message = $"AI enhancement failed: {ex.Message}"
                };
            }
        }
        
        public async Task<AIExtractActionsResponseDto> ExtractActionPointsAsync(string content)
        {
            try
            {
                if (string.IsNullOrEmpty(_apiKey) || string.IsNullOrEmpty(_endpoint))
                {
                    _logger.LogWarning("Azure OpenAI not configured, returning mock response");
                    return GetMockActionPoints(content);
                }
                
                var prompt = $@"Extract action items from the following meeting notes. 
For each action item, provide:
1. A clear description
2. Priority level (Low, Medium, or High)
3. Suggested assignee (if mentioned)
4. Suggested due date (relative to today, if mentioned)

Meeting Notes:
{content}

Respond in JSON format with an array of action items.";
                
                var responseContent = await CallAzureOpenAIAsync(prompt);
                var actionPoints = ParseActionPoints(responseContent);
                
                return new AIExtractActionsResponseDto
                {
                    Success = true,
                    Message = $"Extracted {actionPoints.Count} action points",
                    ActionPoints = actionPoints
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error extracting action points with AI");
                return new AIExtractActionsResponseDto
                {
                    Success = false,
                    Message = $"AI extraction failed: {ex.Message}",
                    ActionPoints = new List<AIActionPointSuggestion>()
                };
            }
        }
        
        public async Task<string> SummarizeTextAsync(string text)
        {
            try
            {
                var prompt = $@"Summarize the following meeting notes in 2-3 concise sentences:

{text}";
                
                var summary = await CallAzureOpenAIAsync(prompt);
                return summary;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error summarizing text");
                return "AI-generated summary (placeholder)";
            }
        }
        
        public async Task<List<string>> ExtractKeyPointsAsync(string text)
        {
            try
            {
                var prompt = $@"Extract 3-5 key points from the following meeting notes. 
List each point on a new line.

{text}";
                
                var response = await CallAzureOpenAIAsync(prompt);
                var keyPoints = response
                    .Split(new[] { '\n', '\r' }, StringSplitOptions.RemoveEmptyEntries)
                    .Select(p => p.Trim().TrimStart('-', '*', '•', ' '))
                    .Where(p => !string.IsNullOrWhiteSpace(p))
                    .Take(5)
                    .ToList();
                
                return keyPoints;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error extracting key points");
                return new List<string> { "Key point 1 (placeholder)", "Key point 2 (placeholder)" };
            }
        }
        
        private async Task<string> ImproveTextAsync(string text)
        {
            try
            {
                var prompt = $@"Improve and format the following meeting notes for clarity and professionalism. 
Keep the same content but improve grammar, structure, and readability:

{text}";
                
                var improved = await CallAzureOpenAIAsync(prompt);
                return improved;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error improving text");
                return text; // Return original if improvement fails
            }
        }
        
        private async Task<string> CallAzureOpenAIAsync(string prompt)
        {
            try
            {
                var url = $"{_endpoint}/openai/deployments/{_deployment}/chat/completions?api-version=2024-02-15-preview";
                
                var requestBody = new
                {
                    messages = new[]
                    {
                        new { role = "system", content = "You are a helpful AI assistant for meeting notes management." },
                        new { role = "user", content = prompt }
                    },
                    max_tokens = 1000,
                    temperature = 0.7
                };
                
                var jsonContent = JsonSerializer.Serialize(requestBody);
                var httpContent = new StringContent(jsonContent, Encoding.UTF8, "application/json");
                
                var response = await _httpClient.PostAsync(url, httpContent);
                response.EnsureSuccessStatusCode();
                
                var responseJson = await response.Content.ReadAsStringAsync();
                var responseObject = JsonSerializer.Deserialize<JsonElement>(responseJson);
                
                var content = responseObject
                    .GetProperty("choices")[0]
                    .GetProperty("message")
                    .GetProperty("content")
                    .GetString();
                
                return content ?? string.Empty;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error calling Azure OpenAI API");
                throw;
            }
        }
        
        private List<AIActionPointSuggestion> ParseActionPoints(string jsonResponse)
        {
            try
            {
                // Try to parse as JSON array
                var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
                var actionPoints = JsonSerializer.Deserialize<List<AIActionPointSuggestion>>(jsonResponse, options);
                return actionPoints ?? new List<AIActionPointSuggestion>();
            }
            catch
            {
                // If parsing fails, extract from text
                return ExtractActionPointsFromText(jsonResponse);
            }
        }
        
        private List<AIActionPointSuggestion> ExtractActionPointsFromText(string text)
        {
            var actionPoints = new List<AIActionPointSuggestion>();
            var lines = text.Split(new[] { '\n', '\r' }, StringSplitOptions.RemoveEmptyEntries);
            
            foreach (var line in lines)
            {
                if (line.Trim().Length > 10) // Minimum length for an action item
                {
                    actionPoints.Add(new AIActionPointSuggestion
                    {
                        Description = line.Trim(),
                        Priority = "Medium",
                        SuggestedDueDate = DateTime.Now.AddDays(7)
                    });
                }
            }
            
            return actionPoints;
        }
        
        // Mock responses for when Azure OpenAI is not configured
        private AIEnhanceNoteResponseDto GetMockEnhancement(string content, string enhancementType)
        {
            var response = new AIEnhanceNoteResponseDto
            {
                Success = true,
                Message = "Note enhanced successfully (mock)"
            };
            
            if (enhancementType == "summarize" || enhancementType == "full")
            {
                response.Summary = "AI-generated summary of meeting notes. Key decisions were made regarding project timeline and resource allocation.";
            }
            
            if (enhancementType == "keypoints" || enhancementType == "full")
            {
                response.KeyPoints = new List<string>
                {
                    "Project timeline approved for Q1 delivery",
                    "Resource allocation reviewed and optimized",
                    "Quality metrics targets established",
                    "Follow-up meeting scheduled for next week"
                };
            }
            
            if (enhancementType == "full")
            {
                response.ImprovedContent = content + "\n\n[AI Enhancement Applied - Mock]";
            }
            
            return response;
        }
        
        private AIExtractActionsResponseDto GetMockActionPoints(string content)
        {
            return new AIExtractActionsResponseDto
            {
                Success = true,
                Message = "Action points extracted successfully (mock)",
                ActionPoints = new List<AIActionPointSuggestion>
                {
                    new AIActionPointSuggestion
                    {
                        Description = "Update project documentation with latest requirements",
                        Priority = "High",
                        SuggestedAssignee = "John Doe",
                        SuggestedDueDate = DateTime.Now.AddDays(7)
                    },
                    new AIActionPointSuggestion
                    {
                        Description = "Schedule follow-up meeting with stakeholders",
                        Priority = "Medium",
                        SuggestedDueDate = DateTime.Now.AddDays(14)
                    },
                    new AIActionPointSuggestion
                    {
                        Description = "Review and approve budget proposal",
                        Priority = "High",
                        SuggestedAssignee = "Jane Smith",
                        SuggestedDueDate = DateTime.Now.AddDays(3)
                    }
                }
            };
        }
    }
}
