package com.chatbot.dto;

public class ChatResponse {
    private String response;
    private Long conversationId;

    // Constructors
    public ChatResponse() {}

    public ChatResponse(String response, Long conversationId) {
        this.response = response;
        this.conversationId = conversationId;
    }

    // Getters and Setters
    public String getResponse() { return response; }
    public void setResponse(String response) { this.response = response; }

    public Long getConversationId() { return conversationId; }
    public void setConversationId(Long conversationId) { this.conversationId = conversationId; }
}
