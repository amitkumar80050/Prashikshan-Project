const { spawn } = require('node:child_process');

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const tasks = [
  ['api', ['--prefix', 'prashikshan-server', 'run', 'dev']],
  ['web', ['--prefix', 'prashikshan-client', 'run', 'dev', '--', '--host', '127.0.0.1']],
];

const children = tasks.map(([name, args]) => {
  const child = spawn(npm, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`${name} process exited with code ${code}`);
      stopAll();
    }
  });
  return child;
});

function stopAll() {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
}

process.on('SIGINT', stopAll);
process.on('SIGTERM', stopAll);
