import { callAIConcierge } from './backendService';

export const generateConciergeResponse = async (
  userMessage: string,
  guestContext: any
): Promise<{ text: string; valence: number }> => {
  try {
    // Try backend canister first
    const response = await callAIConcierge(userMessage, guestContext);
    return response;
    
  } catch (error) {
    console.error("AI service error:", error);
    
    // Fallback to mock response
    return generateMockResponse(userMessage, guestContext);
  }
};

// Fallback mock response generator
function generateMockResponse(
  userMessage: string,
  guestContext: any
): { text: string; valence: number } {
  
  const message = userMessage.toLowerCase();
  let responseText = "";
  let valence = 5;
  
  if (message.includes('food') || message.includes('eat') || message.includes('restaurant')) {
    responseText = "I'd recommend our signature restaurant 'Al Dana' which serves exquisite Halal cuisine. Our chef can accommodate any dietary preferences.";
    valence = 8;
  } else if (message.includes('room') || message.includes('clean')) {
    responseText = "Housekeeping can service your room immediately. Would you prefer morning or evening service?";
    valence = 7;
  } else if (message.includes('spa') || message.includes('massage')) {
    responseText = "Our spa has availability today. I recommend the Arabian Rose treatment. Shall I book a 2 PM slot for you?";
    valence = 9;
  } else if (message.includes('wifi') || message.includes('internet')) {
    responseText = "The wifi password for your room is 'Singularity2024'. Premium high-speed access is available for business guests.";
    valence = 6;
  } else if (message.includes('checkout') || message.includes('check out')) {
    responseText = "Check-out time is 12 PM. Would you like to arrange a late check-out or schedule transportation to the airport?";
    valence = 7;
  } else if (message.includes('weather') || message.includes('temperature')) {
    responseText = "The current weather in Manama is 28°C with clear skies. Perfect for our poolside lounge or a walk along the corniche.";
    valence = 8;
  } else {
    responseText = "Welcome to Hotel Singularity. How may I assist you today? I can help with dining, spa bookings, room service, or local recommendations.";
    valence = 5;
  }
  
  return {
    text: responseText,
    valence: valence
  };
}
