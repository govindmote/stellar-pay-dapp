// src/components/freighter.js
// Built for @stellar/freighter-api v6.x
import * as StellarSdk from '@stellar/stellar-sdk';
import freighterApi from '@stellar/freighter-api';

const HORIZON_URL = 'https://horizon-testnet.stellar.org';
const server = new StellarSdk.Horizon.Server(HORIZON_URL);

export async function isFreighterInstalled() {
  try {
    const { isConnected } = freighterApi;
    const response = await isConnected();
    // v6 returns { isConnected: boolean }
    return response?.isConnected === true;
  } catch {
    return false;
  }
}

export async function connectWallet() {
  try {
    const { requestAccess } = freighterApi;
    const response = await requestAccess();
    // v6 returns { address: string } or { error: string }
    if (response?.error) throw new Error(response.error);
    return response?.address || response;
  } catch (e) {
    throw new Error('Failed to connect: ' + e.message);
  }
}

export async function fetchBalance(publicKey) {
  const account = await server.loadAccount(publicKey);
  const xlm = account.balances.find(b => b.asset_type === 'native');
  return xlm ? parseFloat(xlm.balance).toFixed(7) : '0.0000000';
}

export async function sendPayment(fromKey, toKey, amount) {
  const account = await server.loadAccount(fromKey);
  const fee = await server.fetchBaseFee();

  const transaction = new StellarSdk.TransactionBuilder(account, {
    fee,
    networkPassphrase: StellarSdk.Networks.TESTNET,
  })
    .addOperation(
      StellarSdk.Operation.payment({
        destination: toKey,
        asset: StellarSdk.Asset.native(),
        amount: amount.toString(),
      })
    )
    .setTimeout(30)
    .build();

  const xdr = transaction.toXDR();

  const { signTransaction } = freighterApi;
  const signResponse = await signTransaction(xdr, {
    networkPassphrase: StellarSdk.Networks.TESTNET,
  });

  if (signResponse?.error) throw new Error(signResponse.error);

  // v6 returns { signedTxXdr: string }
  const signedXdr = signResponse?.signedTxXdr || signResponse;

  const signedTx = StellarSdk.TransactionBuilder.fromXDR(
    signedXdr,
    StellarSdk.Networks.TESTNET
  );

  const result = await server.submitTransaction(signedTx);
  return result.hash;
}

export async function fundWithFriendbot(publicKey) {
  const res = await fetch(
    `https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`
  );
  if (!res.ok) throw new Error('Friendbot failed — account may already be funded');
  return await res.json();
}

export async function fetchPayments(publicKey) {
  const res = await fetch(
    `${HORIZON_URL}/accounts/${publicKey}/payments?order=desc&limit=8`
  );
  if (!res.ok) return [];
  const data = await res.json();
  return data._embedded?.records || [];
}