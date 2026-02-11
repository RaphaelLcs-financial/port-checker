#!/usr/bin/env node

const { exec } = require('child_process');
const { promisify } = require('util');
const { program } = require('commander');
const chalk = require('chalk');

const execAsync = promisify(exec);

// 常用端口列表
const COMMON_PORTS = {
  'dev': [3000, 3001, 4000, 5000, 8000, 8080, 9000],
  'db': [3306, 5432, 27017, 6379, 5672, 11211],
  'web': [80, 443, 8080, 8443],
  'all': [22, 80, 443, 3000, 3001, 3306, 5432, 27017, 6379, 8000, 8080, 9000]
};

// 获取常用端口
function getCommonPorts(category = 'all') {
  return COMMON_PORTS[category] || COMMON_PORTS['all'];
}

// 检查端口占用
async function checkPort(port) {
  try {
    // Linux/Mac: 使用 lsof
    const result = await execAsync(`lsof -i:${port} 2>/dev/null || echo ''`);
    
    if (!result.stdout.trim()) {
      return { port, inUse: false, process: null };
    }
    
    // 解析输出
    const lines = result.stdout.trim().split('\n');
    if (lines.length < 2) {
      return { port, inUse: false, process: null };
    }
    
    // 跳过标题行
    const data = lines[1].split(/\s+/);
    const command = data[0];
    const pid = data[1];
    const user = data[2];
    const name = data[3];
    
    return {
      port,
      inUse: true,
      process: {
        command,
        pid,
        user,
        name
      }
    };
  } catch (error) {
    // 可能是 Windows，使用 netstat
    try {
      const result = await execAsync(`netstat -ano | findstr :${port} || echo ''`);
      
      if (!result.stdout.trim()) {
        return { port, inUse: false, process: null };
      }
      
      const lines = result.stdout.trim().split('\n');
      const data = lines[0].split(/\s+/);
      const pid = data[data.length - 1];
      
      return {
        port,
        inUse: true,
        process: {
          command: 'unknown',
          pid,
          user: 'unknown',
          name: 'unknown'
        }
      };
    } catch {
      return { port, inUse: false, process: null };
    }
  }
}

// 检查多个端口
async function checkPorts(ports) {
  const results = [];
  
  for (const port of ports) {
    const result = await checkPort(port);
    results.push(result);
  }
  
  return results;
}

// 获取所有占用的端口
async function getAllUsedPorts() {
  try {
    const result = await execAsync('lsof -iTCP -sTCP:LISTEN -P -n 2>/dev/null || echo \'\'');
    
    if (!result.stdout.trim()) {
      return [];
    }
    
    const lines = result.stdout.trim().split('\n');
    const ports = [];
    
    for (let i = 1; i < lines.length; i++) {
      const data = lines[i].split(/\s+/);
      if (data.length >= 9) {
        const localAddress = data[8];
        const portMatch = localAddress.match(/:(\d+)$/);
        if (portMatch) {
          const port = parseInt(portMatch[1]);
          const command = data[0];
          const pid = data[1];
          const user = data[2];
          const name = data[3];
          
          if (!ports.find(p => p.port === port)) {
            ports.push({
              port,
              process: {
                command,
                pid,
                user,
                name
              }
            });
          }
        }
      }
    }
    
    return ports;
  } catch (error) {
    return [];
  }
}

// 打印检查结果
function printResults(results) {
  console.log(chalk.cyan('\n📋 端口占用情况\n'));
  
  let hasUsed = false;
  
  for (const result of results) {
    if (result.inUse) {
      hasUsed = true;
      console.log(chalk.red(`✗ 端口 ${result.port} 被占用`));
      console.log(chalk.gray(`  进程: ${result.process.name}`));
      console.log(chalk.gray(`  PID: ${result.process.pid}`));
      console.log(chalk.gray(`  命令: ${result.process.command}`));
      console.log(chalk.gray(`  用户: ${result.process.user}\n`));
    } else {
      console.log(chalk.green(`✓ 端口 ${result.port} 可用\n`));
    }
  }
  
  if (!hasUsed) {
    console.log(chalk.green('✓ 所有端口都可用\n'));
  }
}

// 打印所有占用端口
function printAllUsedPorts(ports) {
  console.log(chalk.cyan('\n📋 所有占用的端口\n'));
  
  if (ports.length === 0) {
    console.log(chalk.green('✓ 没有占用的端口\n'));
    return;
  }
  
  console.log(chalk.gray(`共 ${ports.length} 个端口被占用:\n`));
  
  for (const item of ports) {
    console.log(chalk.red(`端口 ${item.port}`));
    console.log(chalk.gray(`  进程: ${item.process.name}`));
    console.log(chalk.gray(`  PID: ${item.process.pid}`));
    console.log(chalk.gray(`  命令: ${item.process.command}`));
    console.log(chalk.gray(`  用户: ${item.process.user}\n`));
  }
}

// 杀掉占用端口的进程
async function killProcess(pid) {
  try {
    await execAsync(`kill ${pid} 2>/dev/null || taskkill /F /PID ${pid}`);
    console.log(chalk.green(`✓ 已终止进程 ${pid}`));
    return true;
  } catch (error) {
    console.log(chalk.red(`✗ 终止进程失败: ${error.message}`));
    return false;
  }
}

// CLI 配置
program
  .name('port-checker')
  .description('端口占用检查工具 - 快速查看端口占用情况')
  .version('1.0.0');

program
  .command('check <port>')
  .description('检查单个端口')
  .action(async (port) => {
    const portNum = parseInt(port);
    
    if (isNaN(portNum)) {
      console.log(chalk.red(`无效的端口号: ${port}`));
      process.exit(1);
    }
    
    const result = await checkPort(portNum);
    printResults([result]);
    
    process.exit(result.inUse ? 1 : 0);
  });

program
  .command('common [category]')
  .description('检查常用端口 (dev|db|web|all)')
  .action(async (category = 'all') => {
    const ports = getCommonPorts(category);
    console.log(chalk.cyan(`\n📋 检查常用端口 (${category}): ${ports.join(', ')}\n`));
    
    const results = await checkPorts(ports);
    printResults(results);
    
    const hasUsed = results.some(r => r.inUse);
    process.exit(hasUsed ? 1 : 0);
  });

program
  .command('check-all <ports...>')
  .description('检查多个端口')
  .action(async (ports) => {
    const portNums = ports.map(p => parseInt(p));
    
    if (portNums.some(isNaN)) {
      console.log(chalk.red('无效的端口号'));
      process.exit(1);
    }
    
    const results = await checkPorts(portNums);
    printResults(results);
    
    const hasUsed = results.some(r => r.inUse);
    process.exit(hasUsed ? 1 : 0);
  });

program
  .command('list')
  .option('-p, --port <number>', '只显示指定端口', parseInt)
  .description('列出所有占用的端口')
  .action(async (options) => {
    const ports = await getAllUsedPorts();
    
    if (options.port) {
      const filtered = ports.filter(p => p.port === options.port);
      if (filtered.length === 0) {
        console.log(chalk.green(`✓ 端口 ${options.port} 未被占用\n`));
      } else {
        printAllUsedPorts(filtered);
      }
    } else {
      printAllUsedPorts(ports);
    }
  });

program
  .command('kill <port>')
  .description('杀掉占用指定端口的进程')
  .action(async (port) => {
    const portNum = parseInt(port);
    
    if (isNaN(portNum)) {
      console.log(chalk.red(`无效的端口号: ${port}`));
      process.exit(1);
    }
    
    const result = await checkPort(portNum);
    
    if (!result.inUse) {
      console.log(chalk.yellow(`端口 ${port} 未被占用`));
      process.exit(0);
    }
    
    console.log(chalk.cyan(`\n端口 ${port} 被占用:\n`));
    console.log(chalk.gray(`进程: ${result.process.name}`));
    console.log(chalk.gray(`PID: ${result.process.pid}`));
    console.log(chalk.gray(`命令: ${result.process.command}\n`));
    
    console.log(chalk.yellow('确定要终止这个进程吗?'));
    console.log(chalk.gray('按 Ctrl+C 取消\n'));
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const killed = await killProcess(result.process.pid);
    
    if (killed) {
      console.log(chalk.green(`\n✓ 端口 ${port} 已释放`));
    }
  });

program.parse();
