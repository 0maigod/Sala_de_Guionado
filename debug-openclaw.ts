import { execFile } from 'child_process';
import util from 'util';
import fs from 'fs';

const execFileAsync = util.promisify(execFile);

async function run() {
  const message = "A".repeat(10000); // Create a 10K character message to simulate payload size

  const args = [
    'agent',
    '--agent', 'BARTIS',
    '--session-key', 'debug-session',
    '--message', message,
    '--json'
  ];

  const env = {
    ...process.env,
    OPENCLAW_REQUIRE_GATEWAY: 'true'
  };

  const startTime = Date.now();
  console.log('Running openclaw...');
  
  try {
    const { stdout, stderr } = await execFileAsync('/opt/homebrew/bin/openclaw', args, {
      env,
      timeout: 300000,
      maxBuffer: 10 * 1024 * 1024
    });

    const duration = Date.now() - startTime;
    console.log(`Execution completed in ${duration}ms`);
    console.log(`STDOUT length: ${stdout.length}`);
    console.log(`STDERR length: ${stderr.length}`);
    
    fs.writeFileSync('debug-stdout.log', stdout);
    fs.writeFileSync('debug-stderr.log', stderr);

    try {
      JSON.parse(stdout.trim());
      console.log('JSON Parse: SUCCESS');
    } catch (e: any) {
      console.log('JSON Parse: FAILED - ' + e.message);
      console.log('Last 100 chars of stdout:', stdout.trim().slice(-100));
    }

  } catch (error: any) {
    const duration = Date.now() - startTime;
    console.log(`Execution FAILED in ${duration}ms`);
    console.log('Error Code:', error.code);
    console.log('Signal:', error.signal);
    console.log('Error Message:', error.message);
    
    if (error.stdout) {
      fs.writeFileSync('debug-stdout.log', error.stdout);
      console.log(`STDOUT length: ${error.stdout.length}`);
      console.log('Last 100 chars of stdout:', error.stdout.trim().slice(-100));
    }
    if (error.stderr) {
      fs.writeFileSync('debug-stderr.log', error.stderr);
      console.log(`STDERR length: ${error.stderr.length}`);
    }
  }
}

run();
