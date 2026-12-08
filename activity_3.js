// Activity 3: Node.js ATM Machine Simulation
const readline = require('readline');
const { loadAccounts, authenticate } = require('./account');
const { createTransactions, processingDelay, money } = require('./transaction');

function heading(title, print = console.log) {
  print(`\n${'='.repeat(60)}\n${title}\n${'='.repeat(60)}`);
}

// Queue input so both interactive typing and redirected input work during delays.
function createInput() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const lines = [];
  let waiting;
  let closed = false;
  rl.on('line', line => {
    if (waiting) {
      const resolve = waiting;
      waiting = undefined;
      resolve(line.trim());
    } else lines.push(line.trim());
  });
  rl.on('close', () => {
    closed = true;
    if (waiting) waiting(null);
  });
  return {
    async ask(prompt) {
      process.stdout.write(prompt);
      const answer = lines.length ? lines.shift() : closed ? null : await new Promise(resolve => { waiting = resolve; });
      if (answer === null) {
        const error = new Error('Input closed. ATM session terminated.');
        error.code = 'INPUT_CLOSED';
        throw error;
      }
      return answer;
    },
    close: () => rl.close()
  };
}

async function login(accounts, ask, print = console.log, delay = processingDelay) {
  heading('ATM LOGIN', print);
  const accountNumber = await ask('Account Number: ');
  for (let attempt = 1; attempt <= 3; attempt++) {
    const pin = await ask('PIN: ');
    await delay('Verifying credentials...', print);
    try {
      const account = authenticate(accounts, accountNumber, pin);
      print(`Login successful!\nWelcome, ${account.name}!`);
      return account;
    } catch (error) {
      print(error.message);
      print(`Attempts remaining: ${3 - attempt}`);
    }
  }
  print('Maximum login attempts reached.\nAccess denied.\nATM session terminated.');
  return null;
}

async function runATM({ ask, print = console.log, dataDirectory, delay = processingDelay }) {
  try {
    const accounts = await loadAccounts(dataDirectory);
    const account = await login(accounts, ask, print, delay);
    if (!account) return;
    const transactions = createTransactions(accounts, dataDirectory, delay, print);
    let running = true;
    while (running) {
      heading('ATM MENU', print);
      print('1. Balance Inquiry\n2. Withdraw Cash\n3. Deposit\n4. Transfer Money\n5. Mini Statement\n6. Exit');
      const choice = await ask('Enter your choice: ');
      try {
        switch (choice) {
          case '1': {
            heading('BALANCE INQUIRY', print);
            await transactions.perform(account.number, 'BALANCE INQUIRY');
            print(`Account Name: ${account.name}\nAccount Number: ${account.number}\nCurrent Balance: ${money(account.balance)}`);
            print('Balance inquiry completed.');
            break;
          }
          case '2':
          case '3':
          case '4': {
            const type = choice === '2' ? 'WITHDRAWAL' : choice === '3' ? 'DEPOSIT' : 'TRANSFER';
            heading(type, print);
            const destination = choice === '4' ? await ask('Destination Account: ') : undefined;
            const amount = await ask(`${type === 'TRANSFER' ? 'Transfer' : type === 'DEPOSIT' ? 'Deposit' : 'Withdrawal'} Amount: PhP `);
            const record = await transactions.perform(account.number, type, amount, destination);
            print(`${type === 'TRANSFER' ? 'Transfer' : type === 'DEPOSIT' ? 'Deposit' : 'Withdrawal'} successful!`);
            print(`Previous Balance: ${money(record.previousBalance)}\nTransaction Amount: ${money(record.amount)}\nNew Balance: ${money(record.newBalance)}`);
            break;
          }
          case '5': {
            heading('MINI STATEMENT', print);
            print(`Account: ${account.number}\nName: ${account.name}`);
            const records = await transactions.history(account.number);
            print(`${'Transaction'.padEnd(20)}${'Amount'.padStart(19)}${'Balance'.padStart(19)}`);
            for (const record of records) {
              print(`${record.type.padEnd(20)}${money(record.amount).padStart(19)}${money(record.newBalance).padStart(19)}`);
            }
            if (records.length === 0) print('No transactions yet.');
            break;
          }
          case '6':
            print('Thank you for using the ATM. Goodbye!');
            running = false;
            break;
          default:
            print('Invalid choice. Please enter 1 to 6.');
        }
      } catch (error) {
        if (error.code === 'INPUT_CLOSED' || error.code === 'STORAGE_FATAL') throw error;
        print(`Error: ${error.message}`);
      }
    }
  } catch (error) {
    print(`Error: ${error.message}`);
  }
}

if (require.main === module) {
  const input = createInput();
  runATM({ ask: input.ask }).finally(() => input.close());
}

module.exports = { runATM, login };
