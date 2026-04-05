import Text "mo:base/Text";
import HashMap "mo:base/HashMap";
import Array "mo:base/Array";
import Debug "mo:base/Debug";
import Nat "mo:base/Nat";
import Result "mo:base/Result";
import Iter "mo:base/Iter";
import Char "mo:base/Char";

persistent actor HotelAIBackend {
    
    // ========== TYPES ==========
    public type GuestContext = {
        guestId : Text;
        roomNumber : Text;
        stayDuration : Nat;
        preferences : [Text];
    };
    
    public type AIRequest = {
        userMessage : Text;
        guestContext : GuestContext;
    };
    
    public type AIResponse = {
        text : Text;
        valence : Nat; // 0-10 scale
    };
    
    public type ApiResponse = Result.Result<AIResponse, Text>;
    
    // ========== STATE ==========
    private transient var requestCount : Nat = 0;
    private transient var requestLog = HashMap.HashMap<Text, [AIRequest]>(0, Text.equal, Text.hash);
    
    // ========== PUBLIC METHODS ==========
    
    // Main AI concierge method
    public shared func generateConciergeResponse(request : AIRequest) : async ApiResponse {
        
        requestCount += 1;
        
        // Log the request
        logRequest(request.guestContext.guestId, request);
        
        // Generate smart mock response
        let mockResponse = generateMockResponse(request);
        return #ok(mockResponse);
    };
    
    // Get usage statistics
    public query func getStats() : async {
        totalRequests : Nat;
        uniqueGuests : Nat;
    } {
        return {
            totalRequests = requestCount;
            uniqueGuests = requestLog.size();
        };
    };
    
    // ========== PRIVATE METHODS ==========
    
    private func logRequest(guestId : Text, request : AIRequest) : () {
        switch (requestLog.get(guestId)) {
            case (?existingRequests) {
                let newRequests = Array.append(existingRequests, [request]);
                requestLog.put(guestId, newRequests);
            };
            case null {
                requestLog.put(guestId, [request]);
            };
        };
    };
    
    private func generateMockResponse(request : AIRequest) : AIResponse {
        // Convert to lowercase manually
        let lowerMessage = Text.map(request.userMessage, 
            func (c : Char) : Char {
                if (c >= 'A' and c <= 'Z') {
                    Char.fromNat32(Char.toNat32(c) + 32) // Convert to lowercase
                } else {
                    c
                }
            }
        );
        
        var responseText = "";
        var valence = 5;
        
        if (Text.contains(lowerMessage, #text "food") or 
            Text.contains(lowerMessage, #text "eat") or 
            Text.contains(lowerMessage, #text "restaurant")) {
            responseText := "I'd recommend our signature restaurant 'Al Dana' which serves exquisite Halal cuisine.";
            valence := 8;
        } else if (Text.contains(lowerMessage, #text "room") or 
                   Text.contains(lowerMessage, #text "clean")) {
            responseText := "Housekeeping can service your room immediately.";
            valence := 7;
        } else if (Text.contains(lowerMessage, #text "spa") or 
                   Text.contains(lowerMessage, #text "massage")) {
            responseText := "Our spa has availability today. I recommend the Arabian Rose treatment.";
            valence := 9;
        } else if (Text.contains(lowerMessage, #text "wifi") or 
                   Text.contains(lowerMessage, #text "internet")) {
            responseText := "The wifi password for your room is 'Singularity2024'.";
            valence := 6;
        } else if (Text.contains(lowerMessage, #text "checkout") or 
                   Text.contains(lowerMessage, #text "check out")) {
            responseText := "Check-out time is 12 PM. Would you like to arrange a late check-out?";
            valence := 7;
        } else {
            responseText := "Welcome to Hotel Singularity. How may I assist you today?";
            valence := 5;
        };
        
        return {
            text = responseText;
            valence = valence;
        };
    };
    
    // ========== ADMIN METHODS ==========
    
    public shared ({ caller }) func clearLogs() : async () {
        requestCount := 0;
        requestLog := HashMap.HashMap(0, Text.equal, Text.hash);
    };
    
    // ========== DEBUG METHODS ==========
    
    public query func debugGetRequestCount() : async Nat {
        requestCount;
    };
}
