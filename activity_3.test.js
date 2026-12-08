const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');
const { loadAccounts, parseMoney } = require('./account');
const { createTransactions, processingDelay } = require('./transaction');
const { login, runATM } = require('./activity_3');
const noDelay = async () => {};

async function fixture(t) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'activity-3-test-'));
  await fs.copyFile(path.join(__dirname, 'data/accounts.txt'), path.join(directory, 'accounts.txt'));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  return { directory, accounts: await loadAccounts(directory) };
}

for (const successAttempt of [1, 2, 3, null]) {
  test(`login: ${successAttempt ? `correct PIN on attempt ${successAttempt}` : 'three incorrect PINs, no fourth attempt'}`, async t => {
    const { accounts } = await fixture(t);
    const input = ['100001', ...Array.from({ length: successAttempt || 3 }, (_, i) => i + 1 === successAttempt ? '1234' : '0000')];
    const output = [];
    let prompts = 0;
    let delays = 0;
    const account = await login(accounts, async () => { prompts++; return input.shift(); }, message => output.push(message), async () => { delays++; });
    assert.equal(account?.number ?? null, successAttempt ? '100001' : null);
    assert.equal(prompts, 1 + (successAttempt || 3));
    assert.equal(delays, successAttempt || 3);
    assert.equal(output.some(line => line.includes('Access denied')), successAttempt === null);
  });
}

test('deposit, withdrawal, transfer, inquiry and history persist correctly', async t => {
  const { directory, accounts } = await fixture(t);
  const transactions = createTransactions(accounts, directory, noDelay);
  await transactions.perform('100001', 'DEPOSIT', '3000');
  await transactions.perform('100001', 'WITHDRAWAL', '5000');
  await transactions.perform('100001', 'TRANSFER', '2000', '100002');
  await transactions.perform('100001', 'BALANCE INQUIRY');
  const saved = await loadAccounts(directory);
  assert.equal(saved[0].balance, 2100000);
  assert.equal(saved[1].balance, 1700000);
  assert.equal(saved[2].balance, 3000000);
  const history = await transactions.history('100001');
  assert.deepEqual(history.map(record => record.type), ['DEPOSIT', 'WITHDRAWAL', 'TRANSFER', 'BALANCE INQUIRY']);
  assert.equal(history[3].amount, 0);
  assert.equal((await transactions.history('100002'))[0].type, 'TRANSFER RECEIVED');
  assert.equal((await transactions.history('100003')).length, 0);
  await transactions.perform('100001', 'DEPOSIT', '0.10');
  await transactions.perform('100001', 'DEPOSIT', '0.20');
  assert.equal(accounts[0].balance, 2100030);
});

test('invalid transactions do not alter balances or write success records', async t => {
  const { directory, accounts } = await fixture(t);
  const transactions = createTransactions(accounts, directory, noDelay);
  for (const amount of ['', '0', '-1', 'abc', 'Infinity', '1.234', '1e3', '0x10']) {
    await assert.rejects(transactions.perform('100001', 'DEPOSIT', amount), /Invalid amount/);
  }
  await assert.rejects(transactions.perform('100001', 'WITHDRAWAL', '25001'), /Insufficient/);
  await assert.rejects(transactions.perform('100001', 'TRANSFER', '1', '100001'), /Invalid transfer/);
  await assert.rejects(transactions.perform('100001', 'TRANSFER', '1', '999999'), /Invalid transfer/);
  await assert.rejects(transactions.perform('100001', 'TRANSFER', '30000', '100002'), /Insufficient/);
  await assert.rejects(transactions.perform('999999', 'WITHDRAWAL', '1'), /Invalid account/);
  assert.equal(accounts[0].balance, 2500000);
  assert.equal((await transactions.history('100001')).length, 0);
  assert.equal(parseMoney('12.34'), 1234);
});

test('missing accounts and storage errors have controlled outcomes', async t => {
  const { directory, accounts } = await fixture(t);
  await assert.rejects(loadAccounts(path.join(directory, 'missing')), /Missing accounts.txt/);
  await fs.mkdir(path.join(directory, 'transactions.txt'));
  const transactions = createTransactions(accounts, directory, noDelay);
  await assert.rejects(transactions.perform('100001', 'DEPOSIT', '100'));
  assert.equal((await loadAccounts(directory))[0].balance, 2500000);
  assert.equal(accounts[0].balance, 2500000);
});

test('menu recovers from invalid input and displays mini statement before exit', async t => {
  const { directory } = await fixture(t);
  const input = ['100001', '1234', '9', '3', '-1', '3', '100', '1', '5', '6'];
  const output = [];
  await runATM({ dataDirectory: directory, delay: noDelay, ask: async () => {
    assert.ok(input.length, 'unexpected additional prompt');
    return input.shift();
  }, print: message => output.push(message) });
  assert.equal(input.length, 0);
  assert.ok(output.some(line => line.includes('Invalid choice')));
  assert.ok(output.some(line => line.includes('Invalid amount')));
  assert.ok(output.some(line => line.includes('MINI STATEMENT')));
  assert.ok(output.some(line => line.includes('PhP 25,100.00')));
  assert.ok(output.some(line => line.includes('Goodbye')));
});

test('production processing delay waits five seconds without blocking the event loop', async () => {
  const start = Date.now();
  let timerRan = false;
  const timer = setTimeout(() => { timerRan = true; }, 20);
  await processingDelay('Processing request...', () => {});
  clearTimeout(timer);
  assert.ok(timerRan);
  assert.ok(Date.now() - start >= 4900);
});
