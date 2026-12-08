const fs = require('fs/promises');
const path = require('path');

const DATA_DIRECTORY = path.join(__dirname, 'data');

// Store money as integer centavos to avoid floating-point rounding errors.
function parseMoney(value, allowZero = false) {
  const input = String(value).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(input)) {
    throw new Error('Invalid amount. Enter a number with at most two decimal places.');
  }
  const [pesos, centavos = ''] = input.split('.');
  const amount = Number(pesos) * 100 + Number(centavos.padEnd(2, '0'));
  if (!Number.isSafeInteger(amount) || amount < 0 || (!allowZero && amount === 0)) {
    throw new Error('Invalid amount. Amount must be greater than zero and within the supported range.');
  }
  return amount;
}

function decimal(amount) {
  return `${Math.floor(amount / 100)}.${String(amount % 100).padStart(2, '0')}`;
}

async function loadAccounts(directory = DATA_DIRECTORY) {
  let text;
  try {
    text = await fs.readFile(path.join(directory, 'accounts.txt'), 'utf8');
  } catch (error) {
    throw new Error(error.code === 'ENOENT' ? 'Missing accounts.txt. Add the account data file before starting.' : `Cannot read accounts.txt: ${error.message}`);
  }
  const numbers = new Set();
  const accounts = text.split(/\r?\n/).filter(line => line.trim()).map((line, index) => {
    const fields = line.split('|').map(field => field.trim());
    const [number, name, pin, balance] = fields;
    if (fields.length !== 4 || !/^\d+$/.test(number) || !name || !/^\d{4}$/.test(pin) || numbers.has(number)) {
      throw new Error(`Invalid or duplicate account record on line ${index + 1}.`);
    }
    numbers.add(number);
    return { number, name, pin, balance: parseMoney(balance, true) };
  });
  if (accounts.length < 3) throw new Error('accounts.txt must contain at least three accounts.');
  return accounts;
}

function authenticate(accounts, number, pin) {
  const account = accounts.find(item => item.number === number);
  if (!account) throw new Error('Invalid account number.');
  if (account.pin !== pin) throw new Error('Incorrect PIN!');
  return account;
}

async function saveAccounts(accounts, directory = DATA_DIRECTORY) {
  const file = path.join(directory, 'accounts.txt');
  const temporary = `${file}.tmp`;
  const contents = accounts.map(account => `${account.number}|${account.name}|${account.pin}|${decimal(account.balance)}`).join('\n');
  try {
    await fs.writeFile(temporary, `${contents}\n`, 'utf8');
    await fs.rename(temporary, file);
  } finally {
    await fs.rm(temporary, { force: true }).catch(() => {});
  }
}

module.exports = { DATA_DIRECTORY, loadAccounts, authenticate, saveAccounts, parseMoney, decimal };
