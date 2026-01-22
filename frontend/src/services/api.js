const API_BASE_URL = "http://localhost:3001/api";

class ApiClient {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("API请求失败:", error);
      throw error;
    }
  }

  get(endpoint) {
    return this.request(endpoint, { method: "GET" });
  }

  post(endpoint, data) {
    return this.request(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }
}

const apiClient = new ApiClient();

// 机器人控制API
export const botApi = {
  start: () => apiClient.post("/bot/start"),
  stop: () => apiClient.post("/bot/stop"),
  getStatus: () => apiClient.get("/bot/status"),
};

// 监控数据API
export const monitorApi = {
  getStatus: () => apiClient.get("/monitor/status"),
  getBalance: () => apiClient.get("/monitor/balance"),
  getProfits: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/monitor/profits?${query}`);
  },
  getTrades: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/monitor/trades?${query}`);
  },
  getPerformance: () => apiClient.get("/monitor/performance"),
  getLogs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/monitor/logs?${query}`);
  },
  getErrors: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/monitor/errors?${query}`);
  },
  getStatistics: () => apiClient.get("/monitor/statistics"),
};
