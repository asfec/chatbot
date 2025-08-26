package com.chatbot.service;

import com.chatbot.entity.Conversation;
import com.chatbot.entity.Message;
import com.chatbot.entity.User;
import com.chatbot.repository.ConversationRepository;
import com.chatbot.repository.MessageRepository;
import com.chatbot.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ChatService {
    
    @Autowired
    private ConversationRepository conversationRepository;
    
    @Autowired
    private MessageRepository messageRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private GeminiService geminiService;
    
    public String processMessage(String username, String messageContent, Long conversationId) {
        // Get user
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("User not found");
        }
        User user = userOpt.get();
        
        // Get or create conversation
        Conversation conversation;
        if (conversationId != null) {
            Optional<Conversation> convOpt = conversationRepository.findById(conversationId);
            if (convOpt.isEmpty() || !convOpt.get().getUser().getId().equals(user.getId())) {
                throw new RuntimeException("Conversation not found or access denied");
            }
            conversation = convOpt.get();
        } else {
            // Create new conversation
            String title = messageContent.length() > 50 ? messageContent.substring(0, 50) + "..." : messageContent;
            conversation = new Conversation(title, user);
            conversation = conversationRepository.save(conversation);
        }
        
        // Save user message
        Message userMessage = new Message(messageContent, Message.MessageType.USER, conversation);
        messageRepository.save(userMessage);
        
        // Generate AI response
        String aiResponse = geminiService.generateResponse(messageContent);
        
        // Save AI response
        Message botMessage = new Message(aiResponse, Message.MessageType.BOT, conversation);
        messageRepository.save(botMessage);
        
        return aiResponse;
    }
    
    public List<Conversation> getUserConversations(String username) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("User not found");
        }
        
        return conversationRepository.findByUserOrderByUpdatedAtDesc(userOpt.get());
    }
    
    public List<Message> getConversationMessages(String username, Long conversationId) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("User not found");
        }
        
        Optional<Conversation> convOpt = conversationRepository.findById(conversationId);
        if (convOpt.isEmpty() || !convOpt.get().getUser().getId().equals(userOpt.get().getId())) {
            throw new RuntimeException("Conversation not found or access denied");
        }
        
        return messageRepository.findByConversationOrderByCreatedAtAsc(convOpt.get());
    }
}
