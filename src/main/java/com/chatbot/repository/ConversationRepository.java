package com.chatbot.repository;

import com.chatbot.entity.Conversation;
import com.chatbot.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    List<Conversation> findByUserOrderByUpdatedAtDesc(User user);
    List<Conversation> findByUserIdOrderByUpdatedAtDesc(Long userId);
}
