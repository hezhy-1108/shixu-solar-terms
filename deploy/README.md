# 《时序》服务器发布

以下示例使用一台 Ubuntu 服务器、一个自有域名、Node.js LTS 和 Caddy。项目只运行一个 Node.js 进程，记录保存在本机 JSON 文件。若选中国大陆服务器，请通过服务器服务商完成网站 ICP 备案后再公开开放。

1. 通过 SSH 上传完整项目，在服务器上解压，确保入口位于 /opt/shixu/server.js。安装 Node.js LTS 和 Caddy。项目没有需要安装的 npm 依赖。
2. 在域名 DNS 控制台添加指向服务器公网地址的 A 记录；若服务器实际配置公网 IPv6，也可添加 AAAA。服务器安全组和系统防火墙允许外网访问 TCP 80/443。Node 继续只监听 127.0.0.1:3000。
3. 创建专用运行用户，为它赋予项目目录的写权限。将环境变量示例复制到 /etc/shixu.env，把 PUBLIC_ORIGIN 改为实际 HTTPS 根地址。将该文件权限设为 600 后编辑。短信需要腾讯云短信应用、审核通过的签名和验证码模板。模板的两个变量依次为验证码、有效分钟数。OPENAI_API_KEY 用于视觉 AI 和生成式联网答案，按需配置。
4. 安装 systemd 服务与 Caddy 配置。服务示例假定 Node 位于 /usr/bin/node，若 command -v node 返回其他路径，请调整 ExecStart。Caddy 示例域名必须和 PUBLIC_ORIGIN 相同。服务器已有其他站点时把这一站的配置加入现有文件。

在项目目录下执行：

```bash
getent passwd shixu >/dev/null || sudo useradd --system --user-group --home-dir /opt/shixu --shell /usr/sbin/nologin shixu
sudo chown -R shixu:shixu /opt/shixu
sudo install -m 600 deploy/shixu.env.example /etc/shixu.env
sudoedit /etc/shixu.env
sudo install -m 644 deploy/shixu.service /etc/systemd/system/shixu.service
sudo systemctl daemon-reload
sudo systemctl enable --now shixu
sudo systemctl status shixu
```

新服务器且 Caddy 未配置其他站点时，可复制本项目的 Caddy 示例：

```bash
sudo install -m 644 deploy/Caddyfile.example /etc/caddy/Caddyfile
sudoedit /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

5. 通过 HTTPS 用手机流量访问正式域名。用教师和学生账号分别走一遍注册、建班与加入、提交报告，另测试照片上传、定位和视频。短信默认停用。需要启用时，配好腾讯云短信，设置 `SMS_VERIFICATION_ENABLED=true` 并重启服务，再实际测试短信注册和补绑。
6. 把 accounts.json、observations.json、workspaces.json 作为一组备份。迁移旧数据或替换应用文件时，先停止 shixu，仅复制需替换的程序文件或需迁移的数据文件，修正运行用户的访问权限，再启动。保留异机备份。项目 ZIP 默认不包含旧账号或记录。
7. 若供学校正式使用，先确定教师身份由谁核验，以及由谁处理用户通知、数据删除和账号管理。当前教师角色由注册者自选，适合演示。

诊断服务状态可运行 `sudo journalctl -u shixu -n 50`。云端短信或模型服务密钥仅写入服务器环境文件。

