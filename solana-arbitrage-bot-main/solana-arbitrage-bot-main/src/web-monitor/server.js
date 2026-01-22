const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

class WebMonitorServer {
  constructor() {
    this.app = express();
    this.server = http.createServer(this.app);
    this.io = socketIo(this.server, {
      cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
      }
    });
    
    this.data = {
      balance: { tokenA: 0, tokenB: 0, initialA: 0, initialB: 0 },
      profits: [],
      trades: [],
      performance: {
        iterationsPerMinute: 0,
        currentIteration: 0,
        routeComputeTime: 0
      },
      logs: [],
      errors: [],
      statistics: {
        totalTrades: 0,
        successfulTrades: 0,
        failedTrades: 0,
        totalProfit: 0,
        profitPercentage: 0,
        successRate: 0
      },
      botStatus: {
        isRunning: false,
        status: 'stopped',
        startTime: null
      }
    };
    
    this.setupMiddleware();
    this.setupRoutes();
    this.setupSocketIO();
  }
  
  setupMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.static(path.join(__dirname, '../../../frontend/build')));
  }
  
  // 在setupRoutes方法中添加内部API
  setupRoutes() {
    // 机器人状态API
    this.app.get('/api/bot/status', (req, res) => {
      res.json(this.data.botStatus);
    });
    
    // 监控数据API
    this.app.get('/api/monitor/balance', (req, res) => {
      res.json(this.data.balance);
    });
    
    this.app.get('/api/monitor/profits', (req, res) => {
      const { limit = 100, offset = 0 } = req.query;
      const profits = this.data.profits
        .slice(parseInt(offset), parseInt(offset) + parseInt(limit));
      
      res.json({
        data: profits,
        total: this.data.profits.length
      });
    });
    
    this.app.get('/api/monitor/trades', (req, res) => {
      const { limit = 50, offset = 0 } = req.query;
      const trades = this.data.trades
        .slice(parseInt(offset), parseInt(offset) + parseInt(limit));
      
      res.json({
        data: trades,
        total: this.data.trades.length
      });
    });
    
    this.app.get('/api/monitor/performance', (req, res) => {
      res.json(this.data.performance);
    });
    
    this.app.get('/api/monitor/logs', (req, res) => {
      const { limit = 100, offset = 0, level } = req.query;
      let logs = this.data.logs;
      
      if (level) {
        logs = logs.filter(log => log.level === level);
      }
      
      const result = logs.slice(parseInt(offset), parseInt(offset) + parseInt(limit));
      
      res.json({
        data: result,
        total: logs.length
      });
    });
    
    this.app.get('/api/monitor/statistics', (req, res) => {
      res.json(this.data.statistics);
    });
    
    // 系统状态
    this.app.get('/api/monitor/status', (req, res) => {
      const os = require('os');
      const memUsage = process.memoryUsage();
      
      res.json({
        system: {
          platform: os.platform(),
          arch: os.arch(),
          uptime: os.uptime(),
          totalmem: os.totalmem(),
          freemem: os.freemem()
        },
        process: {
          memory: {
            used: memUsage.heapUsed,
            total: memUsage.heapTotal,
            rss: memUsage.rss
          },
          uptime: process.uptime()
        }
      });
    });
    
    // 内部数据接收API
    this.app.post('/api/internal/balance', (req, res) => {
      this.updateBalance(req.body);
      res.json({ success: true });
    });
    
    this.app.post('/api/internal/profit', (req, res) => {
      this.addProfit(req.body);
      res.json({ success: true });
    });
    
    this.app.post('/api/internal/trade', (req, res) => {
      this.addTrade(req.body);
      res.json({ success: true });
    });
    
    this.app.post('/api/internal/performance', (req, res) => {
      this.updatePerformance(req.body);
      res.json({ success: true });
    });
    
    this.app.post('/api/internal/log', (req, res) => {
      this.addLog(req.body);
      res.json({ success: true });
    });
  }
  
  setupSocketIO() {
    this.io.on('connection', (socket) => {
      console.log('Web客户端连接:', socket.id);
      
      // 发送初始数据
      socket.emit('initialData', this.data);
      
      socket.on('disconnect', () => {
        console.log('Web客户端断开:', socket.id);
      });
    });
  }
  
  // 数据更新方法
  updateBalance(balance) {
    this.data.balance = { ...this.data.balance, ...balance };
    this.io.emit('balanceUpdate', this.data.balance);
  }
  
  addProfit(profit) {
    const profitData = {
      ...profit,
      timestamp: Date.now(),
      id: Date.now()
    };
    
    this.data.profits.unshift(profitData);
    if (this.data.profits.length > 1000) {
      this.data.profits = this.data.profits.slice(0, 1000);
    }
    
    this.io.emit('profitUpdate', profitData);
    this.updateStatistics();
  }
  
  addTrade(trade) {
    const tradeData = {
      ...trade,
      timestamp: Date.now(),
      id: Date.now()
    };
    
    this.data.trades.unshift(tradeData);
    if (this.data.trades.length > 500) {
      this.data.trades = this.data.trades.slice(0, 500);
    }
    
    this.io.emit('tradeUpdate', tradeData);
    this.updateStatistics();
  }
  
  updatePerformance(performance) {
    this.data.performance = { ...this.data.performance, ...performance };
    this.io.emit('performanceUpdate', this.data.performance);
  }
  
  addLog(log) {
    const logData = {
      ...log,
      timestamp: Date.now(),
      id: Date.now()
    };
    
    this.data.logs.unshift(logData);
    if (this.data.logs.length > 1000) {
      this.data.logs = this.data.logs.slice(0, 1000);
    }
    
    this.io.emit('logUpdate', logData);
  }
  
  addError(error) {
    const errorData = {
      ...error,
      timestamp: Date.now(),
      id: Date.now()
    };
    
    this.data.errors.unshift(errorData);
    if (this.data.errors.length > 200) {
      this.data.errors = this.data.errors.slice(0, 200);
    }
    
    this.io.emit('errorUpdate', errorData);
  }
  
  updateBotStatus(status) {
    this.data.botStatus = { ...this.data.botStatus, ...status };
    this.io.emit('statusUpdate', this.data.botStatus);
  }
  
  updateStatistics() {
    const stats = this.data.statistics;
    const trades = this.data.trades;
    
    stats.totalTrades = trades.length;
    stats.successfulTrades = trades.filter(t => t.success).length;
    stats.failedTrades = stats.totalTrades - stats.successfulTrades;
    stats.successRate = stats.totalTrades > 0 ? (stats.successfulTrades / stats.totalTrades * 100) : 0;
    
    const profits = this.data.profits;
    stats.totalProfit = profits.reduce((sum, p) => sum + (p.value || 0), 0);
    
    if (this.data.balance.initialA > 0) {
      stats.profitPercentage = (stats.totalProfit / this.data.balance.initialA) * 100;
    }
    
    this.io.emit('statisticsUpdate', stats);
  }
  
  start(port = 3001) {
    this.server.listen(port, () => {
      console.log(`Web监控服务器运行在端口 ${port}`);
      console.log(`访问地址: http://localhost:${port}`);
    });
  }
}

// 如果直接运行此文件，启动服务器
if (require.main === module) {
  const server = new WebMonitorServer();
  server.start();
}

module.exports = WebMonitorServer;