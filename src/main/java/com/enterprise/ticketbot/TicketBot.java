package com.enterprise.ticketbot;

import com.enterprise.ticketbot.core.BotManager;
import com.enterprise.ticketbot.utils.Logger;

public class TicketBot {
    public static void main(String[] args) {
        Logger.info("Starting Enterprise Discord Ticket Bot...");
        
        BotManager botManager = new BotManager();
        
        try {
            botManager.start();
            
            // Shutdown hook
            Runtime.getRuntime().addShutdownHook(new Thread(() -> {
                Logger.info("Shutdown signal received...");
                botManager.shutdown();
            }));
            
        } catch (Exception e) {
            Logger.error("Failed to start bot", e);
            System.exit(1);
        }
    }
}