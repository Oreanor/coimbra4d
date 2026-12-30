from coimbra_remote import ssh_target
import subprocess,base64,time,webbrowser,urllib.request
config="""{
 admin off
 auto_https off
}
http://127.0.0.1:18765 {
 bind 127.0.0.1
 root * .
 @allowed path /library/* /sites/catalog/*
 handle @allowed {
  file_server
 }
 respond 404
}
"""
data=base64.b64encode(config.encode()).decode()
cmd=f"cd ~/coimbra && (curl -fsI http://127.0.0.1:18765/sites/catalog/index.html >/dev/null 2>&1 || echo {data} | base64 -d > private.Caddyfile && caddy start --config private.Caddyfile --adapter caddyfile </dev/null >private.log 2>&1) && cat >/dev/null"
with subprocess.Popen(['ssh','-T','-o','BatchMode=yes','-o','ExitOnForwardFailure=yes','-L','127.0.0.1:18765:127.0.0.1:18765',ssh_target(),cmd],stdin=subprocess.PIPE) as tunnel:
 url='http://127.0.0.1:18765/sites/catalog/'
 for i in range(25):
  if tunnel.poll() is not None:raise SystemExit(1)
  try:
   with urllib.request.urlopen(url,timeout=3) as response:
    assert 'Коимбра' in response.read().decode()
   break
  except OSError:time.sleep(1)
 else:raise RuntimeError('Catalog unavailable')
 if '--check' in __import__('sys').argv:
  print('OK',flush=True)
  tunnel.terminate()
 else:
  webbrowser.open(url)
 tunnel.wait()



