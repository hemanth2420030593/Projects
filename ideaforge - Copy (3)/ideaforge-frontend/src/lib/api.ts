export const API_BASE_URL = "http://localhost:8000";

export interface StartRequest {
  prompt: string;
}

export interface ExplainerPackage {
  status: string;
  data: any; // The complex nested structure from the python backend
}

export interface VideoResponse {
  status: string;
  video_path: string;
}

export const api = {
  /**
   * Starts the explanation generation process (Idea -> Visuals -> Script -> Audio Plan)
   */
  startExplainer: async (prompt: string, language: string = "English"): Promise<ExplainerPackage> => {
    const response = await fetch(`${API_BASE_URL}/api/explain`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt, language }),
    });

    if (!response.ok) {
      throw new Error(`Failed to start explainer: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Triggers the production of the final video assets and assembly
   */
  produceExplainer: async (data: any): Promise<VideoResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/produce_explainer`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Failed to produce explainer: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Checks the status of a project (Optional, if we switch to async/polling)
   */
  getStatus: async (projectId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/${projectId}/status`);
    if (!response.ok) {
      throw new Error(`Failed to get status: ${response.statusText}`);
    }
    return response.json();
  },

  getProjectProgress: async (projectId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/progress/${projectId}`);
    if (!response.ok) {
      // Don't throw if 404, just return 0
      return { progress: 0 };
    }
    return response.json();
  }
};
