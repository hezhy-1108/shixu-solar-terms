Import-Module (Join-Path $PSHOME Modules/Microsoft.PowerShell.Security) -ErrorAction Stop
Add-Type -AssemblyName System.Windows.Forms
$ErrorActionPreference='Stop'
$form=New-Object Windows.Forms.Form
$form.Text='时序 · 千问密钥设置（新版）'
$form.Width=510
$form.Height=210
$form.StartPosition='CenterScreen'
$form.TopMost=$true
$label=New-Object Windows.Forms.Label
$label.SetBounds(18,14,465,44)
$label.Text='请粘贴北京地域的百炼 API Key。密钥经 Windows 加密后保存在本机当前用户目录，保存后可直接测试。'
$inputBox=New-Object Windows.Forms.TextBox
$inputBox.SetBounds(18,64,452,28)
$inputBox.UseSystemPasswordChar=$true
$saveButton=New-Object Windows.Forms.Button
$saveButton.SetBounds(290,109,180,34)
$saveButton.Text='加密保存并打开问答'
$saveButton.Add_Click({
 $secretText=$inputBox.Text.Trim()
 if($secretText -notmatch '^sk-[A-Za-z0-9._-]{20,}$'){ $label.Text='请只粘贴完整的百炼 API Key。';return }
 $stage='打开配置目录'
 $temporary=$null
 try {
  $dirPath=[IO.Path]::Combine([Environment]::GetFolderPath('LocalApplicationData'),'Shixu')
  [void][IO.Directory]::CreateDirectory($dirPath)
  $target=[IO.Path]::Combine($dirPath,'qwen.dpapi')
  $temporary=[IO.Path]::Combine($dirPath,[IO.Path]::GetRandomFileName())
  $stage='Windows 加密'
  $protected=ConvertFrom-SecureString -SecureString (ConvertTo-SecureString -String $secretText -AsPlainText -Force)
  $stage='写入加密文件'
  [IO.File]::WriteAllText($temporary,$protected,[Text.Encoding]::ASCII)
  $stage='解密校验'
  $saved=ConvertTo-SecureString -String ([IO.File]::ReadAllText($temporary))
  if([Net.NetworkCredential]::new('',$saved).Password -cne $secretText){throw 'Mismatch'}
  $stage='保存配置'
  if([IO.File]::Exists($target)){[IO.File]::Replace($temporary,$target,($temporary+".bak"));[IO.File]::Delete(($temporary+".bak"))}
  else{[IO.File]::Move($temporary,$target)}
 } catch {
  $label.Text=$stage+'失败（'+$_.Exception.GetBaseException().GetType().Name+'）。请保留这个提示。'
  return
 } finally {
  if($temporary -and [IO.File]::Exists($temporary)){[IO.File]::Delete($temporary)}
 }
 $inputBox.Clear()
 $form.Close()
 $port=if($env:PORT){$env:PORT}else{'3000'}
 foreach($candidate in @($port,'3001') | Select-Object -Unique){
  try{
   $page=Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$candidate/guide.js" -TimeoutSec 2
   if($page.Content -match 'qwen'){ $port=$candidate;break }
  }catch{}
 }
 Start-Process "http://127.0.0.1:$port/assistant"
})
$form.Controls.AddRange(@($label,$inputBox,$saveButton))
$form.AcceptButton=$saveButton
$form.Add_Shown({$form.Activate();[void]$inputBox.Focus()})
[void]$form.ShowDialog()




