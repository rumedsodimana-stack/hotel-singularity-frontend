// Backend service for communicating with ICP canisters
// Note: In a real app, you'd use dynamic imports or different builds for dev/prod

// Mock version for now - we'll implement real ICP agent later
export const initializeBackend = async () => {
  console.log("Backend service initialized (mock mode)");
  return true;
};

export const callAIConcierge = async (
  userMessage: string,
  guestContext: any
): Promise<{ text: string; valence: number }> => {
  console.log("Calling AI concierge backend for:", userMessage);
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Return mock response (will be replaced with real backend call)
  return generateMockResponse(userMessage, guestContext);
};

export const getAIStats = async () => {
  return {
    totalRequests: 42,
    uniqueGuests: 15,
    averageValence: 6.8
  };
};

// Mock response generator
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
