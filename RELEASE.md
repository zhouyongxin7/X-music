# X music 发布流程

- 版本：`26.12.10`
- 安装包：`XMusic-26.12.10-Setup.exe`
- 仅从当前源码完整构建（`npm run build:win`），不复用旧安装包或旧 `dist/`。

## 发布前检查

- 运行回归检查与 Electron 启动检查。
- 构建并检查 `win-unpacked/resources/app` 内容，核对版本与资源完整性。
- 验证安装包启动、退出、重启和用户数据恢复。
- 确认仓库与安装包不包含 Cookie、Token、凭据、缓存或本机日志。
