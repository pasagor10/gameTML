import {TopupStore,topupRoutes,topupAdminCheck} from './topup.mjs';
import {FeedbackStore,feedbackRoutes,feedbackPath} from './feedback.mjs';
import {MarketStore,marketRoutes} from './market.mjs';
const topups=new TopupStore(process.env.TOPUP_DB_PATH||'data/topup.sqlite');const payments=topupRoutes(topups);const feedback=feedbackRoutes(new FeedbackStore(feedbackPath()),{isAdmin:topupAdminCheck(topups)});
// Player market and vaults share the top-up database (and its backups).
const market=marketRoutes(new MarketStore(topups.db),topups,{isAdmin:topupAdminCheck(topups)});
// Standalone party relay for production: nginx proxies wss://<host>/ws to this process.
import http from 'node:http';
import {attachParty} from './party.mjs';
import {Metrics,metricsRoutes} from './metrics.mjs';
import {RestoreStore,restoreRoutes,restorePath} from './restore.mjs';
const restores=restoreRoutes(new RestoreStore(restorePath()));
const metrics=new Metrics(process.env.METRICS_PATH||'data/metrics.json');let hub;const routes=metricsRoutes(metrics,()=>hub);

const port = Number(process.env.PARTY_PORT || 5191);
const server = http.createServer(async(req, res) => {if(await market(req,res)||await feedback(req,res)||await payments(req,res)||await routes(req,res)||await restores(req,res))return;res.writeHead(200, {'Content-Type': 'text/plain'});res.end('tilmo party ok');});
hub = attachParty(server);
setInterval(()=>metrics.flush(),10000).unref();
for(const sig of ['SIGTERM','SIGINT'])process.on(sig,()=>{metrics.flush();topups.close();process.exit(0);});
server.listen(port, '127.0.0.1', () => console.log(`TILMO party relay on 127.0.0.1:${port} (/ws)`));
setInterval(() => console.log(`parties=${hub.parties.size}`), 600000).unref();
