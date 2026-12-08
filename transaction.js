const fs = require('fs/promises');
const path = require('path');
const { DATA_DIRECTORY, saveAccounts, parseMoney, decimal } = require('./account');

function processingDelay(message = 'Processing request...', print = console.log) {
  print(`${message}\nPlease wait 5 seconds...`);
  return new Promise(resolve => setTimeout(resolve, 5000));
}

function money(amount) {
  return `PhP ${(amount / 100).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function createTransactions(accounts, directory = DATA_DIRECTORY, delay = processingDelay, print = console.log) {
  const file = path.join(directory, 'transactions.txt');

  async function perform(number, type, input = '0', destinationNumber) {
    const source = accounts.find(account => account.number === number);
    if (!source) throw new Error('Invalid account number.');
    if (!['BALANCE INQUIRY', 'WITHDRAWAL', 'DEPOSIT', 'TRANSFER'].includes(type)) throw new Error('Invalid transaction type.');
    const amount = type === 'BALANCE INQUIRY' ? 0 : parseMoney(input);
    const destination = accounts.find(account => account.number === destinationNumber);
    if (type === 'TRANSFER' && (!destination || destination.number === source.number)) {
      throw new Error('Invalid transfer account. Choose an existing account different from your own.');
    }
    if (type === 'WITHDRAWAL' || type === 'TRANSFER') {
      if (amount > source.balance) throw new Error('Insufficient balance.');
    }
    const previousBalance = source.balance;
    const newBalance = type === 'DEPOSIT' ? previousBalance + amount : previousBalance - amount;
    if (!Number.isSafeInteger(newBalance) || (destination && !Number.isSafeInteger(destination.balance + amount))) {
      throw new Error('The resulting balance exceeds the supported range.');
    }
    await delay('Processing request...', print);
    const record = { number, type, amount, previousBalance, newBalance, status: 'SUCCESS' };
    const records = [record];
    if (type === 'TRANSFER') {
      records.push({ number: destination.number, type: 'TRANSFER RECEIVED', amount, previousBalance: destination.balance, newBalance: destination.balance + amount, status: 'SUCCESS' });
    }
    const updated = accounts.map(account => {
      const change = records.find(item => item.number === account.number);
      return change ? { ...account, balance: change.newBalance } : { ...account };
    });
    // Open the log before saving balances; ordinary write failures are rolled back.
    const log = await fs.open(file, 'a+');
    let originalSize;
    let balancesSaved = false;
    try {
      const information = await log.stat();
      if (!information.isFile()) throw new Error('transactions.txt must be a regular file.');
      originalSize = information.size;
      if (type !== 'BALANCE INQUIRY') {
        await saveAccounts(updated, directory);
        balancesSaved = true;
      }
      const lines = records.map(item => `${item.number}|${item.type}|${decimal(item.amount)}|${decimal(item.previousBalance)}|${decimal(item.newBalance)}|${item.status}`).join('\n');
      await log.appendFile(`${lines}\n`, 'utf8');
    } catch (error) {
      try {
        if (balancesSaved) await saveAccounts(accounts, directory);
        if (originalSize !== undefined) await log.truncate(originalSize);
      } catch (rollbackError) {
        const fatal = new Error(`Storage recovery failed. ATM session terminated. ${rollbackError.message}`);
        fatal.code = 'STORAGE_FATAL';
        throw fatal;
      }
      throw new Error(`Unable to save transaction: ${error.message}`);
    } finally {
      await log.close();
    }
    for (const updatedAccount of updated) {
      accounts.find(account => account.number === updatedAccount.number).balance = updatedAccount.balance;
    }
    return record;
  }

  async function history(number) {
    let contents;
    try {
      contents = await fs.readFile(file, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw new Error(`Cannot read transaction history: ${error.message}`);
    }
    return contents.split(/\r?\n/).filter(line => line.trim()).map(line => {
      const [accountNumber, type, amount, previousBalance, newBalance, status] = line.split('|');
      return { number: accountNumber, type, amount: parseMoney(amount, true), previousBalance: parseMoney(previousBalance, true), newBalance: parseMoney(newBalance, true), status };
    }).filter(record => record.number === number && record.status === 'SUCCESS');
  }

  return { perform, history };
}

module.exports = { createTransactions, processingDelay, money };
