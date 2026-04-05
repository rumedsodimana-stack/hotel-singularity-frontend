
import { GoogleGenAI } from "@google/genai";
import { OracleContext, OracleAnalysisResponse, SystemConfigurationMap } from "../types";
import { botEngine } from "./systemBridge";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'mock-key' });

// Mock System Configuration Map (The "State" of the OS)
const SYSTEM_MAP: SystemConfigurationMap = {
  modules: {
    'Connect': {
      name: 'Communication Hub',
      config: {
        taskPriorities: ['Low', 'Medium', 'High', 'Critical'],
        autoAssignEnabled: true,
        departments: ['Housekeeping', 'Kitchen', 'General']
      },
      dependencies: ['Housekeeping', 'POS']
    },
    'Housekeeping': {
      name: 'Housekeeping PMS',
      config: {
        cleanTimeStandard: 30, // mins
        inspectionRequired: true,
        statusFlow: ['Dirty', 'In Progress', 'Clean'],
        priorityRules: ['VIP', 'Departure', 'Early Arrival']
      },
      dependencies: ['FrontDesk', 'Connect']
    },
    'FrontDesk': {
      name: 'Front Desk Operations',
      config: {
        checkInTime: '14:00',
        vipAlerts: true,
        overbookingAllowed: false
      },
      dependencies: ['Connect', 'Housekeeping']
    },
    'POS': {
      name: 'Point of Sale & KDS',
      config: {
        kitchenDisplayMode: 'Stream',
        autoFireOrders: false,
        tipsEnabled: true
      },
      dependencies: ['Finance', 'Procurement']
    },
    'HR': {
      name: 'Human Resources',
      config: {
        maxOvertimeHours: 10,
        minRestPeriod: 12,
        aiPerformanceTracking: true
      },
      dependencies: ['Finance']
    },
    'Procurement': {
      name: 'Procurement & Inventory',
      config: {
        autoReorder: true,
        approvalThreshold: 500,
        preferredSuppliersOnly: false
      },
      dependencies: ['Finance', 'POS']
    }
  },
  flows: {
    'hk_autotask': {
      source: 'FrontDesk',
      trigger: 'CheckOut',
      target: 'Housekeeping',
      action: 'Create Clean Task'
    },
    'pos_inventory_sync': {
      source: 'POS',
      trigger: 'OrderServed',
      target: 'Procurement',
      action: 'Deduct Ingredient Stock'
    },
    'hr_overtime_alert': {
      source: 'HR',
      trigger: 'ShiftEnd',
      target: 'Finance',
      action: 'Calculate Labor Cost'
    }
  }
};

class OracleService {
  
  public async analyzePrompt(context: OracleContext, userPrompt: string): Promise<OracleAnalysisResponse> {
    if (!process.env.API_KEY) {
      // Offline fallback for demo purposes
      return {
        analysis: "Oracle AI is running in offline simulation mode. Configuration change identified.",
        proposedChanges: [
          { target: `${context.moduleId}.${context.fieldId || 'config'}`, action: 'UPDATE', value: 'Simulated Value' }
        ],
        affectedModules: context.dependencies || [],
        riskLevel: 'Low',
        diagnostics: "Simulation: Checks passed."
      };
    }

    try {
      const model = "gemini-3-flash-preview"; 
      
      const systemContext = JSON.stringify(SYSTEM_MAP);
      const requestContext = JSON.stringify(context);

      const systemPrompt = `
        You are Oracle AI, the Backend System Architect for the Hotel Singularity OS.
        Your role is to reconfigure the system based on natural language prompts from administrators.
        
        CURRENT SYSTEM MAP: ${systemContext}
        ACTIVE CONTEXT: ${requestContext}
        
        Task:
        1. Analyze the user's prompt to understand what system configuration needs to change.
        2. Identify dependencies. If a change in Module A affects Module B, note it.
        3. Determine the specific JSON patches/updates required.
        4. Assess risk (Low/Medium/High). High risk involves financial logic or security.
        
        Output JSON Format:
        {
          "analysis": "Brief explanation of what will be changed and why.",
          "proposedChanges": [{ "target": "string", "action": "UPDATE|CREATE|DELETE", "value": any }],
          "affectedModules": ["string"],
          "riskLevel": "Low|Medium|High",
          "diagnostics": "Mock diagnostic result (e.g., 'Flow verified')."
        }
      `;

      const result = await ai.models.generateContent({
        model: model,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json"
        }
      });

      const responseData = JSON.parse(result.text || '{}') as OracleAnalysisResponse;
      
      // Log to System Terminal via Bridge
      botEngine.logActivity(
          'KERNEL', 
          'Oracle_Analysis', 
          `Prompt: "${userPrompt}" -> ${responseData.proposedChanges.length} changes generated.`, 
          'Oracle_AI'
      );

      return responseData;

    } catch (error) {
      console.error("Oracle AI Error:", error);
      return {
        analysis: "Error connecting to Singularity Core. Please check API Key.",
        proposedChanges: [],
        affectedModules: [],
        riskLevel: 'High'
      };
    }
  }

  public applyChanges(changes: any[]) {
      // In a real app, this would patch the database/state.
      // Here, we log the success to the system bridge to simulate the backend update.
      changes.forEach(change => {
          botEngine.logActivity(
              'KERNEL',
              'Config_Patch_Applied',
              `Target: ${change.target} | Action: ${change.action}`,
              'Oracle_AI',
              'SUCCESS'
          );
      });
  }
}

export const oracleService = new OracleService();
