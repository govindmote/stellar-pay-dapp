// src/App.js
import { useState, useEffect, useCallback } from 'react';
import {
  isFreighterInstalled,
  connectWallet,
  fetchBalance,
  sendPayment,
  fundWithFriendbot,
  fetchPayments,
} from './components/freighter';
import './App.css';

const shortKey = (k) => (k ? `${k.slice(0, 6)}…${k.slice(-6)}` : '');

export default function App() {
  const [freighterReady, setFreighterReady] = useState(null);
  const [connected, setConnected] = useState(false);
  const [publicKey, setPublicKey] = useState('');
  const [balance, setBalance] = useState(null);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('send');
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [sending, setSending] = useState(false);
  const [txResult, setTxResult] = useState(null);
  const [funding, setFunding] = useState(false);
  const [fundResult, setFundResult] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const check = async () => {
      // Wait for extension to inject into page
      await new Promise(r => setTimeout(r, 2000));
      const installed = await isFreighterInstalled();
      setFreighterReady(installed);
    };
    check();
  }, []);

  const refreshBalance = useCallback(async (key) => {
    setBalanceLoading(true);
    try {
      const bal = await fetchBalance(key);
      setBalance(bal);
    } catch {
      setBalance(null);
    } finally {
      setBalanceLoading(false);
    }
  }, []);

  const refreshHistory = useCallback(async (key) => {
    try {
      const txs = await fetchPayments(key);
      setTransactions(txs);
    } catch {
      setTransactions([]);
    }
  }, []);

  const handleConnect = async () => {
    try {
      const key = await connectWallet();
      setPublicKey(key);
      setConnected(true);
      await refreshBalance(key);
      await refreshHistory(key);
    } catch (e) {
      alert('Connection failed: ' + e.message);
    }
  };

  const handleDisconnect = () => {
    setConnected(false);
    setPublicKey('');
    setBalance(null);
    setTransactions([]);
    setTxResult(null);
    setFundResult(null);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(publicKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = async () => {
    if (!toAddress || !amount) return;
    setSending(true);
    setTxResult(null);
    try {
      const hash = await sendPayment(publicKey, toAddress, amount);
      setTxResult({ success: true, hash });
      setToAddress('');
      setAmount('');
      await refreshBalance(publicKey);
      await refreshHistory(publicKey);
    } catch (e) {
      setTxResult({ success: false, error: e.message });
    } finally {
      setSending(false);
    }
  };

  const handleFund = async () => {
    setFunding(true);
    setFundResult(null);
    try {
      await fundWithFriendbot(publicKey);
      setFundResult({ success: true });
      await refreshBalance(publicKey);
    } catch (e) {
      setFundResult({ success: false, error: e.message });
    } finally {
      setFunding(false);
    }
  };

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    if (tab === 'history') refreshHistory(publicKey);
  };

  return (
    <div className="app">
      <div className="container">

        <header className="header">
          <div className="logo">
            <div className="logo-icon">★</div>
            <span className="logo-text">Stellar<span>Pay</span></span>
          </div>
          <span className="badge">TESTNET</span>
        </header>

        {freighterReady === null && (
          <div className="card connect-card">
            <div className="hero-icon">⏳</div>
            <h2>Checking Wallet…</h2>
            <p>Please wait while we detect your Freighter extension.</p>
          </div>
        )}

        {freighterReady === false && (
          <div className="card connect-card card--glow">
            <div className="hero-icon">🦊</div>
            <h2>Install Freighter</h2>
            <p>StellarPay requires the Freighter browser extension to connect your wallet and sign transactions.</p>
            <a
              href="https://www.freighter.app/"
              target="_blank"
              rel="noreferrer"
              className="btn btn--primary btn-full"
            >
              Get Freighter Wallet ↗
            </a>
          </div>
        )}

        {freighterReady === true && !connected && (
          <div className="card connect-card card--glow">
            <div className="hero-icon">⭐</div>
            <h2>Connect Wallet</h2>
            <p>Link your Freighter wallet to send XLM, check balances, and explore the Stellar testnet.</p>
            <ul className="feature-list">
              <li>Instant wallet connection via Freighter</li>
              <li>Real-time XLM balance display</li>
              <li>Send XLM with one click</li>
              <li>View recent transaction history</li>
            </ul>
            <button className="btn btn--primary btn-full" onClick={handleConnect}>
              🔗 Connect Freighter
            </button>
          </div>
        )}

        {connected && (
          <>
            <div className="card card--glow">
              <div className="wallet-row">
                <div className="wallet-avatar">🌟</div>
                <div className="wallet-info">
                  <div className="wallet-label">Connected Wallet</div>
                  <div className="wallet-key">{shortKey(publicKey)}</div>
                </div>
                <button className="btn btn--ghost" onClick={handleCopy}>
                  {copied ? '✓ Copied' : '📋 Copy'}
                </button>
                <button className="btn btn--danger" onClick={handleDisconnect}>
                  Disconnect
                </button>
              </div>

              <div className="balance-block">
                <div className="balance-label">XLM Balance</div>
                {balanceLoading ? (
                  <div className="balance-amount pulse" style={{ color: 'var(--text3)', fontSize: 24 }}>
                    Loading…
                  </div>
                ) : balance !== null ? (
                  <div className="balance-amount">
                    {balance}
                    <span className="balance-unit">XLM</span>
                  </div>
                ) : (
                  <div style={{ fontSize: 14, color: 'var(--error)', marginTop: 8 }}>
                    Account not found — use the Faucet tab to fund it first
                  </div>
                )}
                <div className="balance-actions">
                  <button className="btn btn--secondary" onClick={() => refreshBalance(publicKey)} disabled={balanceLoading}>
                    ↻ Refresh
                  </button>
                  <button className="btn btn--secondary" onClick={() => handleTabSwitch('fund')}>
                    💧 Get Testnet XLM
                  </button>
                </div>
              </div>
            </div>

            <div className="tabs">
              {['send', 'history', 'fund'].map(tab => (
                <button
                  key={tab}
                  className={`tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => handleTabSwitch(tab)}
                >
                  {{ send: 'Send XLM', history: 'History', fund: 'Faucet' }[tab]}
                </button>
              ))}
            </div>

            {activeTab === 'send' && (
              <div className="card">
                <div className="field">
                  <label>Recipient Address</label>
                  <input
                    className="input"
                    type="text"
                    placeholder="G…"
                    value={toAddress}
                    onChange={e => setToAddress(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Amount</label>
                  <div className="input-group">
                    <input
                      className="input"
                      type="number"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      style={{ paddingRight: 48 }}
                    />
                    <span className="input-suffix">XLM</span>
                  </div>
                </div>
                <button
                  className="btn btn--primary btn-full"
                  onClick={handleSend}
                  disabled={sending || !toAddress || !amount}
                >
                  {sending ? <><span className="spinner" /> Sending…</> : '➤ Send XLM'}
                </button>

                {txResult && (
                  <div className={`tx-result ${txResult.success ? 'success' : 'error'}`}>
                    <div className="tx-result-header">
                      {txResult.success ? '✓ Transaction Successful' : '✕ Transaction Failed'}
                    </div>
                    {txResult.success ? (
                      <div className="tx-hash">
                        Hash: {txResult.hash}
                        <br />
                        <a
                          href={`https://stellar.expert/explorer/testnet/tx/${txResult.hash}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View on Stellar Expert ↗
                        </a>
                      </div>
                    ) : (
                      <div className="tx-hash" style={{ color: 'var(--error)' }}>
                        {txResult.error}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="card">
                <div className="flex-between">
                  <div style={{ fontWeight: 700, fontSize: 15 }}>Recent Payments</div>
                  <button className="btn btn--ghost" onClick={() => refreshHistory(publicKey)}>
                    ↻ Refresh
                  </button>
                </div>
                {transactions.length === 0 ? (
                  <div className="empty-state">No transactions yet</div>
                ) : (
                  transactions.map((tx, i) => {
                    const isSent = tx.from === publicKey;
                    const counterparty = isSent ? tx.to : tx.from;
                    const date = new Date(tx.created_at).toLocaleDateString(undefined, {
                      month: 'short', day: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    });
                    return (
                      <div className="tx-item" key={tx.id || i}>
                        <div className={`tx-type-icon ${isSent ? 'sent' : 'received'}`}>
                          {isSent ? '↑' : '↓'}
                        </div>
                        <div className="tx-details">
                          <div className="tx-counterparty">
                            {isSent ? 'To: ' : 'From: '}{shortKey(counterparty)}
                          </div>
                          <div className="tx-date">{date}</div>
                        </div>
                        <div className={`tx-amount ${isSent ? 'sent' : 'received'}`}>
                          {isSent ? '-' : '+'}{parseFloat(tx.amount || 0).toFixed(2)} XLM
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 'fund' && (
              <div className="card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>💧</div>
                <div style={{ fontWeight: 800, fontSize: 20, marginBottom: 8 }}>Testnet Faucet</div>
                <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>
                  Request 10,000 testnet XLM from the Stellar Friendbot.
                </p>
                <div className="faucet-key">{publicKey}</div>
                <button
                  className="btn btn--primary btn-full"
                  onClick={handleFund}
                  disabled={funding}
                >
                  {funding ? <><span className="spinner" /> Requesting…</> : 'Request Testnet XLM'}
                </button>
                {fundResult && (
                  <div className={`tx-result ${fundResult.success ? 'success' : 'error'}`} style={{ textAlign: 'left', marginTop: 16 }}>
                    <div className="tx-result-header">
                      {fundResult.success ? '✓ Funded Successfully!' : '✕ Failed'}
                    </div>
                    <div className="tx-hash" style={fundResult.success ? {} : { color: 'var(--error)' }}>
                      {fundResult.success ? 'Your account has been funded with testnet XLM.' : fundResult.error}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        <footer className="footer">
          Built on{' '}
          <a href="https://stellar.org" target="_blank" rel="noreferrer">Stellar</a>
          {' '}Testnet · Powered by{' '}
          <a href="https://www.freighter.app/" target="_blank" rel="noreferrer">Freighter</a>
        </footer>
      </div>
    </div>
  );
}