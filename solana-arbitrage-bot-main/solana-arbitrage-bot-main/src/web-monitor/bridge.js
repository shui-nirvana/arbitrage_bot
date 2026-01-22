const http = require('http');

class WebMonitorBridge {
  constructor(serverUrl = 'http://localhost:3001') {
    this.serverUrl = serverUrl;
    this.enabled = false;
    this.checkConnection();
  }
  
  // 检查Web监控服务器是否运行
  async checkConnection() {
    try {
      const response = await this.makeRequest('/api/monitor/status');
      this.enabled = true;
      console.log('Web监控已连接');
    } catch (error) {
      this.enabled = false;
      // 静默失败，不影响命令行模式
    }
  }
  
  // 发送HTTP请求到监控服务器
  async makeRequest(endpoint, data = null) {
    if (!this.enabled) return;
    
    return new Promise((resolve, reject) => {
      const url = new URL(endpoint, this.serverUrl);
      const options = {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method: data ? 'POST' : 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      };
      
      const req = http.request(options, (res) => {
        let responseData = '';
        res.on('data', (chunk) => {
          responseData += chunk;
        });
        res.on('end', () => {
          resolve(JSON.parse(responseData));
        });
      });
      
      req.on('error', (error) => {
        this.enabled = false;
        reject(error);
      });
      
      if (data) {
        req.write(JSON.stringify(data));
      }
      
      req.end();
    });
  }
  
  // 数据推送方法（静默失败）
  async updateBalance(balance) {
    try {
      if (this.enabled) {
        await this.makeRequest('/api/internal/balance', balance);
      }
    } catch (error) {
      // 静默失败
    }
  }
  
  async addProfit(profit) {
    try {
      if (this.enabled) {
        await this.makeRequest('/api/internal/profit', profit);
      }
    } catch (error) {
      // 静默失败
    }
  }
  
  async addTrade(trade) {
    try {
      if (this.enabled) {
        await this.makeRequest('/api/internal/trade', trade);
      }
    } catch (error) {
      // 静默失败
    }
  }
  
  async updatePerformance(performance) {
    try {
      if (this.enabled) {
        await this.makeRequest('/api/internal/performance', performance);
      }
    } catch (error) {
      // 静默失败
    }
  }
  
  async addLog(log) {
    try {
      if (this.enabled) {
        await this.makeRequest('/api/internal/log', log);
      }
    } catch (error) {
      // 静默失败
    }
  }
}

module.exports = WebMonitorBridge;