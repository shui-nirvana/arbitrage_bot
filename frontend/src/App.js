import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "react-query";
import { ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN";

import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Configuration from "./pages/Configuration";
import Trading from "./pages/Trading";
import Analytics from "./pages/Analytics";
import { SocketProvider } from "./hooks/useSocket";

import "./App.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <QueryClientProvider client={queryClient}>
        <SocketProvider>
          <Router>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/config" element={<Configuration />} />
                <Route path="/trading" element={<Trading />} />
                <Route path="/analytics" element={<Analytics />} />
              </Routes>
            </Layout>
          </Router>
        </SocketProvider>
      </QueryClientProvider>
    </ConfigProvider>
  );
}

export default App;
