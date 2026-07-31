package com.finrec.frontend_resolver.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import java.util.HashMap;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class ConfigController {

    @Value("${app.gateway.url}")
    private String gatewayUrl;
    
    @Value("${spring.application.name}")
    private String appName;

    @GetMapping("/config.json")
    public Map<String, Object> getConfig() {
        Map<String, Object> config = new HashMap<>();
        
        // API endpoints
        Map<String, String> endpoints = new HashMap<>();
        endpoints.put("login", gatewayUrl + "/api/v1/auth/login");
        endpoints.put("entityMaster", gatewayUrl + "/api/v1/masters/entity-master");
        endpoints.put("accountMaster", gatewayUrl + "/api/v1/masters/account-master");
        endpoints.put("manualRecon", gatewayUrl + "/api/v1/operations/manual-recon");
        
        config.put("apiGateway", gatewayUrl);
        config.put("endpoints", endpoints);
        config.put("appName", appName);
        config.put("environment", System.getProperty("spring.profiles.active", "development"));
        
        return config;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        Map<String, String> health = new HashMap<>();
        health.put("status", "UP");
        health.put("service", "frontend-resolver");
        return health;
    }
}