const WebSocket = require('ws');
const http = require('http');
const server = http.createServer((req,res)=>{
  res.writeHead(200, {'Content-Type':'text/plain; charset=utf-8'});
  res.end('Primal World multiplayer server is running.');
});
const wss = new WebSocket.Server({server});
const players = new Map();
let nextId = 1;
wss.on('connection', ws=>{
  ws.id = String(nextId++);
  players.set(ws.id, {id:ws.id,x:0,z:0,yaw:0});
ws.send(JSON.stringify({type:'welcome',id:ws.id}));
  ws.on('message', raw=>{
    let msg; try { msg=JSON.parse(raw.toString()); } catch { return; }
    if(msg.type==='move'){
      const p=players.get(ws.id); if(!p) return;
      p.x=Number(msg.x)||0; p.z=Number(msg.z)||0; p.yaw=Number(msg.yaw)||0;
    }
  });
  ws.on('close',()=>players.delete(ws.id));
});
setInterval(()=>{
  const packet=JSON.stringify({type:'state',players:[...players.values()]});
  for(const client of wss.clients) if(client.readyState===WebSocket.OPEN) client.send(packet);
},100);
const PORT=Number(process.env.PORT)||2567;
server.listen(PORT,'0.0.0.0',()=>console.log(`Primal World server: http://localhost:${PORT}`));
