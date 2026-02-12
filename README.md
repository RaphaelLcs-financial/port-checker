# @raphaellcs/port-checker
[![npm](https://img.shields.io/npm/v/@raphaellcs/port-checker)](https://www.npmjs.org/package/@raphaellcs/port-checker)
[![downloads](https://img.shields.io/npm/dm/@raphaellcs/port-checker)](https://www.npmjs.org/package/@raphaellcs/port-checker)
[![license](https://img.shields.io/npm/l/@raphaellcs/port-checker)](https://www.npmjs.org/package/@raphaellcs/port-checker)
[![GitHub stars](https://img.shields.io/github/stars/RaphaelLcs-financial/port-checker?style=social)](https://github.com/RaphaelLcs-financial/port-checker/stargazers)
[![GitHub issues](https://img.shields.io/github/issues/RaphaelLcs-financial/port-checker)](https://github.com/RaphaelLcs-financial/port-checker/issues)

> 端口占用检查工具 - 快速查看端口占用情况

## ⭐ 赞助

如果这个工具对你有帮助，请给个 Star ⭐️ 或者考虑[赞助我](https://github.com/sponsors/RaphaelLcs-financial)！

## 🚀 功能

- **检查端口**：查看单个端口是否被占用
- **批量检查**：检查多个端口
- **常用端口**：一键检查常用开发端口（dev/db/web/all）
- **列出占用**：列出所有占用的端口
- **终止进程**：杀掉占用端口的进程
- **详细信息**：显示进程名称、PID、用户等

## 📦 安装

```bash
npx @claw-dev/port-checker
```

## 📖 快速开始

### 1. 检查单个端口

```bash
port-checker check 3000
```

输出：

```
📋 端口占用情况

✓ 端口 3000 可用
```

如果被占用：

```
📋 端口占用情况

✗ 端口 3000 被占用
  进程: node
  PID: 12345
  命令: node /path/to/app.js
  用户: yourname
```

### 2. 检查常用端口

```bash
# 检查所有常用端口
port-checker common

# 只检查开发端口
port-checker common dev

# 只检查数据库端口
port-checker common db

# 只检查 Web 端口
port-checker common web
```

**端口分类：**
- `dev`: 开发服务器（3000, 3001, 4000, 5000, 8000, 8080, 9000）
- `db`: 数据库（3306, 5432, 27017, 6379, 5672, 11211）
- `web`: Web 服务（80, 443, 8080, 8443）
- `all`: 所有常用端口（默认）

### 3. 检查多个端口

```bash
port-checker check-all 3000 8000 8080
```

检查多个端口是否被占用。

### 4. 列出所有占用的端口

```bash
port-checker list
```

输出所有被占用的端口和对应进程。

### 5. 杀掉占用端口的进程

```bash
port-checker kill 3000
```

终止占用端口 3000 的进程。

## 📋 命令

### common

检查常用端口。

```bash
port-checker common [category]
```

**参数：**
- `[category]` - 端口分类：dev|db|web|all（默认：all）

**退出码：**
- 0 - 所有端口可用
- 1 - 有端口被占用

### check

检查单个端口是否被占用。

```bash
port-checker check <port>
```

**参数：**
- `<port>` - 端口号

**退出码：**
- 0 - 端口可用
- 1 - 端口被占用

### list

列出所有占用的端口。

```bash
port-checker list
```

**选项：**
- `-p, --port <number>` - 只显示指定端口

### kill

杀掉占用指定端口的进程。

```bash
port-checker kill <port>
```

**参数：**
- `<port>` - 端口号

**警告：** 此命令会终止进程，请谨慎使用。

## 🎯 使用场景

### 1. 启动服务前检查

```bash
# 检查端口是否可用
port-checker check 3000

# 如果可用，启动服务
if [ $? -eq 0 ]; then
    npm start
fi
```

### 2. 快速查看占用

```bash
# 查看端口 3000 被谁占用
port-checker list -p 3000

# 查看所有占用
port-checker list
```

### 3. 释放端口

```bash
# 终止占用端口的进程
port-checker kill 3000
```

### 4. 批量检查常用端口

```bash
# 检查常用的开发端口
port-checker check-all 3000 8000 8080 5432 27017
```

### 5. 脚本中使用

```bash
#!/bin/bash

# 启动服务前检查端口
PORT=3000

if port-checker check $PORT; then
    echo "端口 $PORT 可用，启动服务..."
    npm start
else
    echo "端口 $PORT 被占用"
    exit 1
fi
```

## 💡 提示

### 1. 常用端口

| 端口 | 用途 |
|------|------|
| 3000 | 开发服务器（Node.js/Express）|
| 8080 | 备用开发服务器 |
| 5432 | PostgreSQL |
| 27017 | MongoDB |
| 6379 | Redis |
| 3306 | MySQL |

### 2. 安全提示

使用 `kill` 命令前，请确认：
- 你知道这个进程是什么
- 终止它不会影响其他服务
- 你有权限终止这个进程

### 3. 跨平台

这个工具支持：
- Linux
- macOS
- Windows（部分功能）

## 🔧 故障排查

### 1. 权限问题

查看其他用户的进程可能需要 sudo：

```bash
sudo port-checker list
```

### 2. lsof 未安装

Linux/macOS 需要 `lsof` 命令：

```bash
# macOS
brew install lsof

# Ubuntu/Debian
sudo apt-get install lsof

# CentOS/RHEL
sudo yum install lsof
```

### 3. 检查失败

如果检查失败，确保：
- 端口号在有效范围内（1-65535）
- 你有权限访问端口信息
- `lsof` 或 `netstat` 可用

## 🚧 待实现

- [ ] 按进程名过滤
- [ ] 按用户过滤
- [ ] 显示监听地址
- [ ] 显示连接数
- [ ] 历史记录

## 🤝 贡献

欢迎提交 Issue 和 PR！

## 📄 许可证

MIT © 梦心

---

Made with 🌙 by 梦心
