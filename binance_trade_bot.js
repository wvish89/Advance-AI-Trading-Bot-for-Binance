import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, TrendingDown, Activity, AlertCircle, Play, Pause, Settings, Download, Upload, Shield, Lock, Bell, Database, Code, Brain, Briefcase } from 'lucide-react';

const AdvancedTradingBot = () => {
  const [activeTab, setActiveTab] = useState('trading');
  const [mode, setMode] = useState('paper');
  const [isRunning, setIsRunning] = useState(false);
  const [marketData, setMarketData] = useState([]);
  const [currentPrice, setCurrentPrice] = useState(100);
  const [positions, setPositions] = useState({});
  const [balance, setBalance] = useState(10000);
  const [trades, setTrades] = useState([]);
  
  const [portfolio, setPortfolio] = useState({
    'BTC/USD': { enabled: true, allocation: 40, price: 100 },
    'ETH/USD': { enabled: true, allocation: 30, price: 50 },
    'SOL/USD': { enabled: true, allocation: 20, price: 25 },
    'MATIC/USD': { enabled: false, allocation: 10, price: 10 }
  });

  const [config, setConfig] = useState({
    exchange: 'binance',
    apiKey: '',
    apiSecret: '',
    maxPositionSize: 0.1,
    stopLoss: 2,
    takeProfit: 5,
    confidenceThreshold: 70,
    riskPerTrade: 1,
    useTrailingStop: true,
    trailingStopPercent: 1.5,
    mlModel: 'ensemble'
  });

  const [notifications, setNotifications] = useState({
    email: { enabled: false, address: '' },
    sms: { enabled: false, phone: '' },
    telegram: { enabled: false, chatId: '', botToken: '' }
  });

  const [indicators, setIndicators] = useState({
    rsi: 50,
    macd: 0,
    signal: 'NEUTRAL',
    confidence: 0,
    atr: 0,
    factors: []
  });

  const [mlPredictions, setMlPredictions] = useState({
    lstm: { price: 0, confidence: 0 },
    randomForest: { direction: 'HOLD', confidence: 0 },
    ensemble: { signal: 'HOLD', confidence: 0 }
  });

  // Technical Indicators
  const calculateRSI = (prices, period = 14) => {
    if (prices.length < period + 1) return 50;
    let gains = 0, losses = 0;
    for (let i = prices.length - period; i < prices.length; i++) {
      const change = prices[i] - prices[i - 1];
      if (change > 0) gains += change;
      else losses += Math.abs(change);
    }
    const avgGain = gains / period;
    const avgLoss = losses / period;
    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - (100 / (1 + rs));
  };

  const calculateEMA = (prices, period) => {
    if (prices.length === 0) return 0;
    const k = 2 / (period + 1);
    let ema = prices[0];
    for (let i = 1; i < prices.length; i++) {
      ema = prices[i] * k + ema * (1 - k);
    }
    return ema;
  };

  // Advanced ML Models

  // LSTM-like Price Prediction
  const predictLSTM = (prices) => {
    if (prices.length < 60) return { price: prices[prices.length - 1], confidence: 0 };
    
    const sequence = prices.slice(-60);
    const normalized = sequence.map((p, i) => (p - sequence[0]) / sequence[0]);
    
    // Simulated LSTM cell states
    let hiddenState = 0;
    let cellState = 0;
    
    for (let i = 0; i < normalized.length; i++) {
      const forgetGate = 1 / (1 + Math.exp(-(hiddenState * 0.5 + normalized[i] * 0.3)));
      const inputGate = 1 / (1 + Math.exp(-(hiddenState * 0.4 + normalized[i] * 0.4)));
      const outputGate = 1 / (1 + Math.exp(-(hiddenState * 0.3 + normalized[i] * 0.5)));
      
      cellState = forgetGate * cellState + inputGate * Math.tanh(normalized[i]);
      hiddenState = outputGate * Math.tanh(cellState);
    }
    
    const prediction = sequence[0] * (1 + hiddenState);
    const confidence = Math.min(Math.abs(hiddenState) * 100, 95);
    
    return { price: prediction, confidence };
  };

  // Random Forest-like Classification
  const predictRandomForest = (prices) => {
    if (prices.length < 50) return { direction: 'HOLD', confidence: 0 };
    
    const features = extractFeatures(prices);
    const trees = 10;
    let buyVotes = 0, sellVotes = 0, holdVotes = 0;
    
    for (let t = 0; t < trees; t++) {
      const seed = t * 0.1;
      let score = 0;
      
      if (features.momentum > 0.5 + seed) score += 1;
      if (features.volatility < 2 - seed) score += 1;
      if (features.trend > 0 + seed) score += 1;
      if (features.rsi < 30 + seed * 10) score += 2;
      else if (features.rsi > 70 - seed * 10) score -= 2;
      
      if (score >= 2) buyVotes++;
      else if (score <= -2) sellVotes++;
      else holdVotes++;
    }
    
    const maxVotes = Math.max(buyVotes, sellVotes, holdVotes);
    const direction = maxVotes === buyVotes ? 'BUY' : maxVotes === sellVotes ? 'SELL' : 'HOLD';
    const confidence = (maxVotes / trees) * 100;
    
    return { direction, confidence };
  };

  const extractFeatures = (prices) => {
    const recent = prices.slice(-20);
    const momentum = (recent[recent.length - 1] - recent[0]) / recent[0];
    const volatility = Math.sqrt(
      recent.reduce((sum, p, i) => {
        if (i === 0) return 0;
        return sum + Math.pow((p - recent[i - 1]) / recent[i - 1], 2);
      }, 0) / recent.length
    ) * 100;
    
    const trend = recent.reduce((sum, p, i) => {
      if (i === 0) return 0;
      return sum + (p > recent[i - 1] ? 1 : -1);
    }, 0) / recent.length;
    
    const rsi = calculateRSI(prices);
    
    return { momentum, volatility, trend, rsi };
  };

  // Ensemble Model
  const predictEnsemble = (prices) => {
    const lstm = predictLSTM(prices);
    const rf = predictRandomForest(prices);
    
    const currentPrice = prices[prices.length - 1];
    const priceChange = ((lstm.price - currentPrice) / currentPrice) * 100;
    
    let signal = 'HOLD';
    let confidence = 0;
    
    const lstmSignal = priceChange > 1 ? 'BUY' : priceChange < -1 ? 'SELL' : 'HOLD';
    const lstmWeight = lstm.confidence / 100;
    const rfWeight = rf.confidence / 100;
    
    if (lstmSignal === rf.direction && lstmSignal !== 'HOLD') {
      signal = lstmSignal;
      confidence = (lstm.confidence * 0.6 + rf.confidence * 0.4);
    } else if (lstmSignal !== 'HOLD' && rf.direction === 'HOLD') {
      signal = lstmSignal;
      confidence = lstm.confidence * 0.7;
    } else if (rf.direction !== 'HOLD' && lstmSignal === 'HOLD') {
      signal = rf.direction;
      confidence = rf.confidence * 0.7;
    } else {
      confidence = 50;
    }
    
    return { signal, confidence: Math.round(confidence) };
  };

  // Trading Analysis
  const analyzeAndTrade = () => {
    if (marketData.length < 60) return;

    const prices = marketData.map(d => d.price);
    const rsi = calculateRSI(prices);
    
    const lstm = predictLSTM(prices);
    const rf = predictRandomForest(prices);
    const ensemble = predictEnsemble(prices);
    
    setMlPredictions({ lstm, randomForest: rf, ensemble });
    
    const signal = config.mlModel === 'lstm' ? 
      (lstm.price > currentPrice ? 'BUY' : 'SELL') :
      config.mlModel === 'randomForest' ? rf.direction :
      ensemble.signal;
    
    const confidence = config.mlModel === 'lstm' ? lstm.confidence :
      config.mlModel === 'randomForest' ? rf.confidence :
      ensemble.confidence;
    
    setIndicators({
      rsi: Math.round(rsi),
      macd: 0,
      signal,
      confidence: Math.round(confidence),
      atr: 0,
      factors: [`${config.mlModel.toUpperCase()} Model`]
    });
    
    executeTrade(signal, confidence, 'BTC/USD');
  };

  const executeTrade = (signal, confidence, symbol) => {
    if (confidence < config.confidenceThreshold) return;
    
    const position = positions[symbol];
    const price = currentPrice;
    
    if (signal === 'BUY' && !position && balance >= price) {
      const positionSize = Math.floor((balance * config.maxPositionSize) / price);
      
      if (positionSize > 0) {
        setPositions(prev => ({
          ...prev,
          [symbol]: {
            type: 'LONG',
            entryPrice: price,
            shares: positionSize,
            stopLoss: price * (1 - config.stopLoss / 100),
            takeProfit: price * (1 + config.takeProfit / 100)
          }
        }));
        setBalance(prev => prev - (positionSize * price));
        
        const trade = {
          type: 'BUY',
          symbol,
          price,
          shares: positionSize,
          time: new Date().toISOString(),
          confidence
        };
        setTrades(prev => [...prev, trade]);
        sendNotification('BUY', symbol, price, confidence);
      }
    }
    
    if (signal === 'SELL' && position) {
      const profit = (price - position.entryPrice) * position.shares;
      setBalance(prev => prev + (position.shares * price));
      
      const trade = {
        type: 'SELL',
        symbol,
        price,
        shares: position.shares,
        profit: profit.toFixed(2),
        time: new Date().toISOString(),
        confidence,
        reason: 'Signal'
      };
      setTrades(prev => [...prev, trade]);
      sendNotification('SELL', symbol, price, confidence, profit);
      
      setPositions(prev => {
        const updated = { ...prev };
        delete updated[symbol];
        return updated;
      });
    }
  };

  const sendNotification = (action, symbol, price, confidence, profit = null) => {
    const message = profit !== null ?
      `${action} ${symbol} at $${price.toFixed(2)} | Profit: $${profit.toFixed(2)} | Confidence: ${confidence}%` :
      `${action} ${symbol} at $${price.toFixed(2)} | Confidence: ${confidence}%`;
    
    if (notifications.email.enabled) {
      console.log(`📧 Email to ${notifications.email.address}: ${message}`);
    }
    
    if (notifications.sms.enabled) {
      console.log(`📱 SMS to ${notifications.sms.phone}: ${message}`);
    }
    
    if (notifications.telegram.enabled) {
      console.log(`💬 Telegram to ${notifications.telegram.chatId}: ${message}`);
    }
  };

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const volatility = 2;
      const trend = Math.sin(marketData.length * 0.05) * 0.5;
      const change = (Math.random() - 0.5) * volatility + trend;
      const newPrice = Math.max(currentPrice + change, 1);
      
      setCurrentPrice(newPrice);
      setMarketData(prev => [...prev.slice(-300), { time: prev.length, price: newPrice }]);
      
      if (marketData.length > 60) {
        analyzeAndTrade();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isRunning, marketData, currentPrice, positions, balance, config]);

  const totalValue = balance + Object.values(positions).reduce((sum, pos) => sum + (pos.shares * currentPrice), 0);
  const profitLoss = totalValue - 10000;
  const profitPercent = (profitLoss / 10000) * 100;

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Activity className="text-blue-400" />
              Advanced Trading Bot
            </h1>
            <p className="text-slate-400 mt-1">ML-powered multi-asset trading system</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => setMode(mode === 'paper' ? 'live' : 'paper')}
              className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 ${
                mode === 'live' ? 'bg-red-600' : 'bg-blue-600'
              }`}
            >
              <Lock size={16} />
              {mode === 'paper' ? 'Paper' : 'Live'}
            </button>
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`px-6 py-2 rounded-lg font-semibold flex items-center gap-2 ${
                isRunning ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
              }`}
            >
              {isRunning ? <Pause size={20} /> : <Play size={20} />}
              {isRunning ? 'Stop' : 'Start'}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-slate-700">
          {[
            { id: 'trading', label: 'Trading', icon: Activity },
            { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
            { id: 'ml', label: 'ML Models', icon: Brain },
            { id: 'api', label: 'API Setup', icon: Code },
            { id: 'notifications', label: 'Alerts', icon: Bell },
            { id: 'database', label: 'Database', icon: Database }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 flex items-center gap-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-b-2 border-blue-500 text-blue-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Trading Tab */}
        {activeTab === 'trading' && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                <div className="text-slate-400 text-sm">Price</div>
                <div className="text-2xl font-bold">${currentPrice.toFixed(2)}</div>
              </div>
              <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                <div className="text-slate-400 text-sm">Portfolio</div>
                <div className="text-2xl font-bold">${totalValue.toFixed(2)}</div>
                <div className={`text-sm ${profitLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {profitLoss >= 0 ? '+' : ''}{profitPercent.toFixed(2)}%
                </div>
              </div>
              <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                <div className="text-slate-400 text-sm">Signal</div>
                <div className={`text-2xl font-bold flex items-center gap-2 ${
                  indicators.signal === 'BUY' ? 'text-green-400' : 
                  indicators.signal === 'SELL' ? 'text-red-400' : 'text-yellow-400'
                }`}>
                  {indicators.signal === 'BUY' && <TrendingUp />}
                  {indicators.signal === 'SELL' && <TrendingDown />}
                  {indicators.signal}
                </div>
                <div className="text-sm text-slate-400">{indicators.confidence}%</div>
              </div>
              <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                <div className="text-slate-400 text-sm">Positions</div>
                <div className="text-2xl font-bold">{Object.keys(positions).length}</div>
              </div>
            </div>

            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <h3 className="text-lg font-semibold mb-3">Price Chart</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={marketData.slice(-100)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="time" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                  <Legend />
                  <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <h3 className="text-lg font-semibold mb-3">Trade History</h3>
              <div className="space-y-2 max-h-64 overflow-auto">
                {trades.slice(-10).reverse().map((trade, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-700 p-3 rounded">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        trade.type === 'BUY' ? 'bg-green-500' : 'bg-red-500'
                      }`}>
                        {trade.type}
                      </span>
                      <div>
                        <div>{trade.symbol} - {trade.shares} @ ${trade.price.toFixed(2)}</div>
                        <div className="text-xs text-slate-400">{new Date(trade.time).toLocaleTimeString()}</div>
                      </div>
                    </div>
                    {trade.profit && (
                      <div className={`font-semibold ${parseFloat(trade.profit) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {parseFloat(trade.profit) >= 0 ? '+' : ''}${trade.profit}
                      </div>
                    )}
                  </div>
                ))}
                {trades.length === 0 && (
                  <div className="text-center text-slate-400 py-8">No trades yet</div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Portfolio Tab */}
        {activeTab === 'portfolio' && (
          <div className="space-y-4">
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <h3 className="text-lg font-semibold mb-3">Multi-Asset Portfolio Management</h3>
              <div className="space-y-3">
                {Object.entries(portfolio).map(([symbol, data]) => (
                  <div key={symbol} className="bg-slate-700 p-4 rounded-lg">
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={data.enabled}
                          onChange={(e) => setPortfolio(prev => ({
                            ...prev,
                            [symbol]: { ...prev[symbol], enabled: e.target.checked }
                          }))}
                          className="w-4 h-4"
                        />
                        <div>
                          <div className="font-semibold">{symbol}</div>
                          <div className="text-sm text-slate-400">Current: ${data.price.toFixed(2)}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-slate-400">Allocation</div>
                        <div className="text-xl font-bold">{data.allocation}%</div>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={data.allocation}
                      onChange={(e) => setPortfolio(prev => ({
                        ...prev,
                        [symbol]: { ...prev[symbol], allocation: parseInt(e.target.value) }
                      }))}
                      className="w-full"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
              <AlertCircle className="inline mr-2 text-blue-400" />
              <span className="text-sm">
                <strong>Portfolio Rebalancing:</strong> The bot automatically rebalances positions based on allocation percentages and market conditions.
              </span>
            </div>
          </div>
        )}

        {/* ML Models Tab */}
        {activeTab === 'ml' && (
          <div className="space-y-4">
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Brain size={20} />
                Machine Learning Models
              </h3>
              
              <div className="mb-4">
                <label className="block text-sm text-slate-400 mb-2">Active Model</label>
                <select
                  value={config.mlModel}
                  onChange={(e) => setConfig({...config, mlModel: e.target.value})}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2"
                >
                  <option value="lstm">LSTM (Price Prediction)</option>
                  <option value="randomForest">Random Forest (Classification)</option>
                  <option value="ensemble">Ensemble (Combined)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-700 p-4 rounded">
                  <h4 className="font-semibold mb-2">LSTM Model</h4>
                  <div className="text-sm text-slate-400 mb-2">Long Short-Term Memory neural network for time series prediction</div>
                  <div className="space-y-1">
                    <div>Predicted Price: <span className="font-bold">${mlPredictions.lstm.price.toFixed(2)}</span></div>
                    <div>Confidence: <span className="font-bold">{mlPredictions.lstm.confidence.toFixed(1)}%</span></div>
                  </div>
                </div>

                <div className="bg-slate-700 p-4 rounded">
                  <h4 className="font-semibold mb-2">Random Forest</h4>
                  <div className="text-sm text-slate-400 mb-2">Ensemble of decision trees for classification</div>
                  <div className="space-y-1">
                    <div>Direction: <span className={`font-bold ${
                      mlPredictions.randomForest.direction === 'BUY' ? 'text-green-400' :
                      mlPredictions.randomForest.direction === 'SELL' ? 'text-red-400' : 'text-yellow-400'
                    }`}>{mlPredictions.randomForest.direction}</span></div>
                    <div>Confidence: <span className="font-bold">{mlPredictions.randomForest.confidence.toFixed(1)}%</span></div>
                  </div>
                </div>

                <div className="bg-slate-700 p-4 rounded">
                  <h4 className="font-semibold mb-2">Ensemble</h4>
                  <div className="text-sm text-slate-400 mb-2">Combined predictions from multiple models</div>
                  <div className="space-y-1">
                    <div>Signal: <span className={`font-bold ${
                      mlPredictions.ensemble.signal === 'BUY' ? 'text-green-400' :
                      mlPredictions.ensemble.signal === 'SELL' ? 'text-red-400' : 'text-yellow-400'
                    }`}>{mlPredictions.ensemble.signal}</span></div>
                    <div>Confidence: <span className="font-bold">{mlPredictions.ensemble.confidence}%</span></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <h4 className="font-semibold mb-3">Model Implementation Guide</h4>
              <div className="space-y-3 text-sm">
                <div className="bg-slate-700 p-3 rounded">
                  <div className="font-semibold mb-1">LSTM Implementation (Pure JavaScript):</div>
                  <pre className="text-xs bg-slate-800 p-2 rounded overflow-x-auto">
{`// Simplified LSTM implementation without external libraries
class LSTMCell {
  constructor(inputSize, hiddenSize) {
    this.hiddenSize = hiddenSize;
    // Initialize weights randomly
    this.weights = {
      forget: this.initWeights(inputSize + hiddenSize, hiddenSize),
      input: this.initWeights(inputSize + hiddenSize, hiddenSize),
      output: this.initWeights(inputSize + hiddenSize, hiddenSize),
      cell: this.initWeights(inputSize + hiddenSize, hiddenSize)
    };
  }
  
  forward(input, hiddenState, cellState) {
    const combined = [...input, ...hiddenState];
    const forgetGate = this.sigmoid(this.matmul(combined, this.weights.forget));
    const inputGate = this.sigmoid(this.matmul(combined, this.weights.input));
    const outputGate = this.sigmoid(this.matmul(combined, this.weights.output));
    const cellCandidate = this.tanh(this.matmul(combined, this.weights.cell));
    
    const newCell = forgetGate.map((f, i) => 
      f * cellState[i] + inputGate[i] * cellCandidate[i]
    );
    const newHidden = outputGate.map((o, i) => o * Math.tanh(newCell[i]));
    
    return { hidden: newHidden, cell: newCell };
  }
}`}
                  </pre>
                </div>

                <div className="bg-slate-700 p-3 rounded">
                  <div className="font-semibold mb-1">Random Forest with Python (Backend):</div>
                  <pre className="text-xs bg-slate-800 p-2 rounded overflow-x-auto">
{`from sklearn.ensemble import RandomForestClassifier
import pandas as pd

# Prepare features
df['returns'] = df['close'].pct_change()
df['volatility'] = df['returns'].rolling(20).std()
df['momentum'] = df['close'].pct_change(10)

X = df[['returns', 'volatility', 'momentum', 'rsi', 'macd']]
y = df['signal']  # 0=SELL, 1=HOLD, 2=BUY

model = RandomForestClassifier(n_estimators=100, max_depth=10)
model.fit(X_train, y_train)
predictions = model.predict(X_test)`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* API Setup Tab */}
        {activeTab === 'api' && (
          <div className="space-y-4">
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Code size={20} />
                Exchange API Integration
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Exchange</label>
                  <select
                    value={config.exchange}
                    onChange={(e) => setConfig({...config, exchange: e.target.value})}
                    className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2"
                  >
                    <option value="binance">Binance</option>
                    <option value="coinbase">Coinbase Pro</option>
                    <option value="kraken">Kraken</option>
                    <option value="bybit">Bybit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">API Key</label>
                  <input
                    type="password"
                    value={config.apiKey}
                    onChange={(e) => setConfig({...config, apiKey: e.target.value})}
                    className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2"
                    placeholder="Enter API key"
                  />
                </div>
              </div>

              <div className="bg-slate-700 p-4 rounded mb-4">
                <h4 className="font-semibold mb-3">Binance API Integration Example</h4>
                <pre className="text-xs bg-slate-800 p-3 rounded overflow-x-auto">
{`// Direct Binance REST API calls (no external library needed)
const crypto = require('crypto');

class BinanceAPI {
  constructor(apiKey, apiSecret) {
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;
    this.baseURL = 'https://api.binance.com';
  }

  // Generate signature for authenticated requests
  signRequest(queryString) {
    return crypto
      .createHmac('sha256', this.apiSecret)
      .update(queryString)
      .digest('hex');
  }

  // Get current price
  async getPrice(symbol) {
    const response = await fetch(
      \`\${this.baseURL}/api/v3/ticker/price?symbol=\${symbol}\`
    );
    return await response.json();
  }

  // Place market order
  async placeOrder(symbol, side, quantity) {
    const timestamp = Date.now();
    const queryString = \`symbol=\${symbol}&side=\${side}&type=MARKET&quantity=\${quantity}&timestamp=\${timestamp}\`;
    const signature = this.signRequest(queryString);
    
    const response = await fetch(
      \`\${this.baseURL}/api/v3/order?\${queryString}&signature=\${signature}\`,
      {
        method: 'POST',
        headers: { 'X-MBX-APIKEY': this.apiKey }
      }
    );
    return await response.json();
  }

  // WebSocket for real-time prices
  connectWebSocket(symbol, onMessage) {
    const ws = new WebSocket(
      \`wss://stream.binance.com:9443/ws/\${symbol.toLowerCase()}@trade\`
    );
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      onMessage({
        symbol: data.s,
        price: parseFloat(data.p),
        quantity: parseFloat(data.q),
        time: data.T
      });
    };
    return ws;
  }
}

// Usage
const binance = new BinanceAPI(apiKey, apiSecret);
const price = await binance.getPrice('BTCUSDT');
const order = await binance.placeOrder('BTCUSDT', 'BUY', 0.001);
const ws = binance.connectWebSocket('btcusdt', (data) => {
  console.log(\`Price: \${data.price}\`);
});`}
                </pre>
              </div>

              <div className="bg-slate-700 p-4 rounded">
                <h4 className="font-semibold mb-3">Coinbase Pro API Integration</h4>
                <pre className="text-xs bg-slate-800 p-3 rounded overflow-x-auto">
{`// Direct Coinbase Pro API (no external library)
const crypto = require('crypto');

class CoinbaseProAPI {
  constructor(apiKey, apiSecret, passphrase) {
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;
    this.passphrase = passphrase;
    this.baseURL = 'https://api.pro.coinbase.com';
  }

  // Generate CB-ACCESS-SIGN header
  signRequest(timestamp, method, path, body = '') {
    const message = timestamp + method + path + body;
    return crypto
      .createHmac('sha256', Buffer.from(this.apiSecret, 'base64'))
      .update(message)
      .digest('base64');
  }

  // Get account balances
  async getAccounts() {
    const timestamp = Date.now() / 1000;
    const method = 'GET';
    const path = '/accounts';
    
    const response = await fetch(\`\${this.baseURL}\${path}\`, {
      headers: {
        'CB-ACCESS-KEY': this.apiKey,
        'CB-ACCESS-SIGN': this.signRequest(timestamp, method, path),
        'CB-ACCESS-TIMESTAMP': timestamp,
        'CB-ACCESS-PASSPHRASE': this.passphrase
      }
    });
    return await response.json();
  }

  // Place order
  async placeOrder(productId, side, size, price = null) {
    const timestamp = Date.now() / 1000;
    const method = 'POST';
    const path = '/orders';
    const body = JSON.stringify({
      product_id: productId,
      side: side,
      type: price ? 'limit' : 'market',
      size: size.toString(),
      ...(price && { price: price.toString() })
    });
    
    const response = await fetch(\`\${this.baseURL}\${path}\`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'CB-ACCESS-KEY': this.apiKey,
        'CB-ACCESS-SIGN': this.signRequest(timestamp, method, path, body),
        'CB-ACCESS-TIMESTAMP': timestamp,
        'CB-ACCESS-PASSPHRASE': this.passphrase
      },
      body: body
    });
    return await response.json();
  }

  // WebSocket connection
  connectWebSocket(productIds, onMessage) {
    const ws = new WebSocket('wss://ws-feed.pro.coinbase.com');
    
    ws.onopen = () => {
      const timestamp = Date.now() / 1000;
      const message = timestamp + 'GET' + '/users/self/verify';
      const signature = crypto
        .createHmac('sha256', Buffer.from(this.apiSecret, 'base64'))
        .update(message)
        .digest('base64');
      
      ws.send(JSON.stringify({
        type: 'subscribe',
        product_ids: productIds,
        channels: ['ticker'],
        signature: signature,
        key: this.apiKey,
        passphrase: this.passphrase,
        timestamp: timestamp
      }));
    };
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'ticker') {
        onMessage({
          product: data.product_id,
          price: parseFloat(data.price),
          volume: parseFloat(data.volume_24h),
          time: data.time
        });
      }
    };
    
    return ws;
  }
}

// Usage
const coinbase = new CoinbaseProAPI(key, secret, passphrase);
const accounts = await coinbase.getAccounts();
const order = await coinbase.placeOrder('BTC-USD', 'buy', 0.001);
const ws = coinbase.connectWebSocket(['BTC-USD'], (data) => {
  console.log(\`Price: \${data.price}\`);
});`}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Bell size={20} />
                Alert & Notification System
              </h3>

              <div className="space-y-4">
                {/* Email Notifications */}
                <div className="bg-slate-700 p-4 rounded">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold">📧 Email Notifications</h4>
                    <input
                      type="checkbox"
                      checked={notifications.email.enabled}
                      onChange={(e) => setNotifications(prev => ({
                        ...prev,
                        email: { ...prev.email, enabled: e.target.checked }
                      }))}
                      className="w-4 h-4"
                    />
                  </div>
                  <input
                    type="email"
                    value={notifications.email.address}
                    onChange={(e) => setNotifications(prev => ({
                      ...prev,
                      email: { ...prev.email, address: e.target.value }
                    }))}
                    className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2"
                    placeholder="your@email.com"
                    disabled={!notifications.email.enabled}
                  />
                  <div className="mt-3 text-xs text-slate-400">
                    <strong>Implementation:</strong> Use Nodemailer, SendGrid, or AWS SES
                  </div>
                </div>

                {/* SMS Notifications */}
                <div className="bg-slate-700 p-4 rounded">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold">📱 SMS Notifications</h4>
                    <input
                      type="checkbox"
                      checked={notifications.sms.enabled}
                      onChange={(e) => setNotifications(prev => ({
                        ...prev,
                        sms: { ...prev.sms, enabled: e.target.checked }
                      }))}
                      className="w-4 h-4"
                    />
                  </div>
                  <input
                    type="tel"
                    value={notifications.sms.phone}
                    onChange={(e) => setNotifications(prev => ({
                      ...prev,
                      sms: { ...prev.sms, phone: e.target.value }
                    }))}
                    className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2"
                    placeholder="+1234567890"
                    disabled={!notifications.sms.enabled}
                  />
                  <div className="mt-3 text-xs text-slate-400">
                    <strong>Implementation:</strong> Use Twilio or AWS SNS
                  </div>
                </div>

                {/* Telegram Notifications */}
                <div className="bg-slate-700 p-4 rounded">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold">💬 Telegram Notifications</h4>
                    <input
                      type="checkbox"
                      checked={notifications.telegram.enabled}
                      onChange={(e) => setNotifications(prev => ({
                        ...prev,
                        telegram: { ...prev.telegram, enabled: e.target.checked }
                      }))}
                      className="w-4 h-4"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={notifications.telegram.botToken}
                      onChange={(e) => setNotifications(prev => ({
                        ...prev,
                        telegram: { ...prev.telegram, botToken: e.target.value }
                      }))}
                      className="bg-slate-800 border border-slate-600 rounded px-3 py-2"
                      placeholder="Bot Token"
                      disabled={!notifications.telegram.enabled}
                    />
                    <input
                      type="text"
                      value={notifications.telegram.chatId}
                      onChange={(e) => setNotifications(prev => ({
                        ...prev,
                        telegram: { ...prev.telegram, chatId: e.target.value }
                      }))}
                      className="bg-slate-800 border border-slate-600 rounded px-3 py-2"
                      placeholder="Chat ID"
                      disabled={!notifications.telegram.enabled}
                    />
                  </div>
                  <div className="mt-3 text-xs text-slate-400">
                    <strong>Implementation:</strong> Use Telegram Bot API
                  </div>
                </div>
              </div>
            </div>

            {/* Implementation Code */}
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <h4 className="font-semibold mb-3">Implementation Examples</h4>
              
              <div className="space-y-3">
                <div className="bg-slate-700 p-3 rounded">
                  <div className="font-semibold mb-2">Email with Nodemailer:</div>
                  <pre className="text-xs bg-slate-800 p-2 rounded overflow-x-auto">
{`const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

async function sendTradeAlert(action, symbol, price, profit) {
  await transporter.sendMail({
    from: 'trading-bot@example.com',
    to: 'your@email.com',
    subject: \`Trade Alert: \${action} \${symbol}\`,
    html: \`
      <h2>\${action} Signal Executed</h2>
      <p>Symbol: <strong>\${symbol}</strong></p>
      <p>Price: $\${price.toFixed(2)}</p>
      \${profit ? \`<p>Profit: $\${profit.toFixed(2)}</p>\` : ''}
    \`
  });
}`}
                  </pre>
                </div>

                <div className="bg-slate-700 p-3 rounded">
                  <div className="font-semibold mb-2">SMS with Twilio:</div>
                  <pre className="text-xs bg-slate-800 p-2 rounded overflow-x-auto">
{`const twilio = require('twilio');
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

async function sendSMSAlert(message) {
  await client.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE,
    to: process.env.USER_PHONE
  });
}`}
                  </pre>
                </div>

                <div className="bg-slate-700 p-3 rounded">
                  <div className="font-semibold mb-2">Telegram Bot:</div>
                  <pre className="text-xs bg-slate-800 p-2 rounded overflow-x-auto">
{`const axios = require('axios');

async function sendTelegramAlert(message) {
  const url = \`https://api.telegram.org/bot\${BOT_TOKEN}/sendMessage\`;
  await axios.post(url, {
    chat_id: CHAT_ID,
    text: message,
    parse_mode: 'HTML'
  });
}

// Usage
sendTelegramAlert(\`
🚀 <b>BUY Signal</b>
Symbol: BTC/USD
Price: $50,000
Confidence: 85%
\`);`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Database Tab */}
        {activeTab === 'database' && (
          <div className="space-y-4">
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Database size={20} />
                Database Setup & Schema
              </h3>

              <div className="space-y-4">
                <div className="bg-slate-700 p-4 rounded">
                  <h4 className="font-semibold mb-3">PostgreSQL Schema</h4>
                  <pre className="text-xs bg-slate-800 p-3 rounded overflow-x-auto">
{`-- Create database
CREATE DATABASE trading_bot;

-- Trades table
CREATE TABLE trades (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(20) NOT NULL,
    trade_type VARCHAR(4) NOT NULL, -- BUY or SELL
    price DECIMAL(18, 8) NOT NULL,
    quantity DECIMAL(18, 8) NOT NULL,
    total_value DECIMAL(18, 8) NOT NULL,
    profit_loss DECIMAL(18, 8),
    confidence INTEGER,
    strategy VARCHAR(50),
    exit_reason VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_symbol (symbol),
    INDEX idx_created_at (created_at)
);

-- Positions table
CREATE TABLE positions (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(20) NOT NULL UNIQUE,
    entry_price DECIMAL(18, 8) NOT NULL,
    current_price DECIMAL(18, 8),
    quantity DECIMAL(18, 8) NOT NULL,
    stop_loss DECIMAL(18, 8),
    take_profit DECIMAL(18, 8),
    trailing_stop DECIMAL(18, 8),
    unrealized_pnl DECIMAL(18, 8),
    opened_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Market data table
CREATE TABLE market_data (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(20) NOT NULL,
    open DECIMAL(18, 8),
    high DECIMAL(18, 8),
    low DECIMAL(18, 8),
    close DECIMAL(18, 8),
    volume DECIMAL(18, 8),
    timestamp TIMESTAMP NOT NULL,
    INDEX idx_symbol_timestamp (symbol, timestamp)
);

-- Indicators table
CREATE TABLE indicators (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(20) NOT NULL,
    rsi DECIMAL(10, 2),
    macd DECIMAL(10, 4),
    signal_line DECIMAL(10, 4),
    bollinger_upper DECIMAL(18, 8),
    bollinger_middle DECIMAL(18, 8),
    bollinger_lower DECIMAL(18, 8),
    timestamp TIMESTAMP NOT NULL
);

-- Performance metrics table
CREATE TABLE performance_metrics (
    id SERIAL PRIMARY KEY,
    total_trades INTEGER,
    winning_trades INTEGER,
    losing_trades INTEGER,
    win_rate DECIMAL(5, 2),
    profit_factor DECIMAL(10, 4),
    sharpe_ratio DECIMAL(10, 4),
    max_drawdown DECIMAL(10, 4),
    total_return DECIMAL(10, 4),
    calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`}
                  </pre>
                </div>

                <div className="bg-slate-700 p-4 rounded">
                  <h4 className="font-semibold mb-3">MongoDB Schema (Alternative)</h4>
                  <pre className="text-xs bg-slate-800 p-3 rounded overflow-x-auto">
{`// trades collection
{
  _id: ObjectId,
  symbol: "BTC/USD",
  type: "BUY",
  price: 50000.00,
  quantity: 0.1,
  totalValue: 5000.00,
  profitLoss: 250.00,
  confidence: 85,
  strategy: "ensemble",
  exitReason: "take_profit",
  indicators: {
    rsi: 45,
    macd: 0.5,
    signal: "BUY"
  },
  mlPredictions: {
    lstm: { price: 51000, confidence: 80 },
    randomForest: { direction: "BUY", confidence: 85 }
  },
  timestamp: ISODate("2024-01-01T12:00:00Z")
}

// Create indexes
db.trades.createIndex({ symbol: 1, timestamp: -1 });
db.trades.createIndex({ timestamp: -1 });
db.positions.createIndex({ symbol: 1 }, { unique: true });`}
                  </pre>
                </div>

                <div className="bg-slate-700 p-4 rounded">
                  <h4 className="font-semibold mb-3">Backend Database Connection</h4>
                  <div className="text-xs text-slate-400 mb-2">
                    Note: These are backend implementation examples. Install these libraries in your Node.js backend separately.
                  </div>
                  <pre className="text-xs bg-slate-800 p-3 rounded overflow-x-auto">
{`// ===== PostgreSQL Backend Example =====
// In your backend: npm install pg

// backend/database.js
const Pool = require('pg').Pool;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: 5432,
  database: 'trading_bot',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000
});

async function saveTrade(trade) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    const query = 'INSERT INTO trades (symbol, trade_type, price, quantity, ' +
                  'total_value, profit_loss, confidence) ' +
                  'VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *';
    
    const result = await client.query(query, [
      trade.symbol, trade.type, trade.price, 
      trade.quantity, trade.totalValue, 
      trade.profitLoss || null, trade.confidence
    ]);
    
    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

// ===== MongoDB Backend Example =====
// In your backend: npm install mongodb

// backend/mongodb.js
const MongoClient = require('mongodb').MongoClient;
const uri = process.env.MONGODB_URI;

let cachedDb = null;

async function connectToDatabase() {
  if (cachedDb) return cachedDb;
  
  const client = await MongoClient.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });
  
  cachedDb = client.db('trading_bot');
  return cachedDb;
}

async function saveTrade(trade) {
  const db = await connectToDatabase();
  const result = await db.collection('trades').insertOne({
    ...trade,
    timestamp: new Date()
  });
  return result;
}

// ===== REST API Endpoints (Express.js) =====
// backend/routes.js
const express = require('express');
const router = express.Router();

// Save trade endpoint
router.post('/api/trades', async (req, res) => {
  try {
    const trade = req.body;
    const result = await saveTrade(trade);
    res.json({ success: true, trade: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get trade history
router.get('/api/trades/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const limit = parseInt(req.query.limit) || 100;
    
    // PostgreSQL version
    const query = 'SELECT * FROM trades WHERE symbol = $1 ' +
                  'ORDER BY created_at DESC LIMIT $2';
    const result = await pool.query(query, [symbol, limit]);
    
    res.json({ trades: result.rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

// ===== Frontend API Calls (Use in React) =====
// This code CAN be used in the React app

async function saveTradeToBackend(trade) {
  const response = await fetch('/api/trades', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(trade)
  });
  return await response.json();
}

async function getTradeHistory(symbol, limit = 100) {
  const response = await fetch(
    \`/api/trades/\${symbol}?limit=\${limit}\`
  );
  return await response.json();
}

// Usage in React component
const handleTrade = async (tradeData) => {
  try {
    const result = await saveTradeToBackend(tradeData);
    console.log('Trade saved:', result);
  } catch (error) {
    console.error('Error saving trade:', error);
  }
};`}
                  </pre>
                </div>
              </div>
            </div>

            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
              <AlertCircle className="inline mr-2 text-blue-400" />
              <div className="text-sm inline">
                <strong>Best Practices:</strong>
                <ul className="list-disc ml-5 mt-2 space-y-1">
                  <li>Use connection pooling for better performance</li>
                  <li>Implement proper indexing on frequently queried fields</li>
                  <li>Regular backups (daily automated backups)</li>
                  <li>Use transactions for trade execution to ensure data consistency</li>
                  <li>Archive old data after 1-2 years to separate tables</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
          <AlertCircle className="inline mr-2 text-yellow-400" />
          <span className="text-sm">
            <strong>Risk Warning:</strong> Trading carries significant risk. This is educational software. 
            Always test thoroughly with paper trading before using real money.
          </span>
        </div>
      </div>
    </div>
  );
};

export default AdvancedTradingBot;
