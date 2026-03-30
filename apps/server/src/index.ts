import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { RPCHandler } from '@orpc/server/node';
import { connectDB } from './db';
import { getContext } from './context';
import { router } from './router';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

console.log('[System] Starting ExpenseMind AI Server...');

const start = async () => {
  try {
    await connectDB();
    
    const rpcHandler = new RPCHandler(router);
    
    app.use('/rpc', async (req: any, res: any) => {
      console.log(`[Network] Incoming ${req.method} request to ${req.url}`);
      const context = await getContext({ req });
      const { matched } = await rpcHandler.handle(req, res, { prefix: '/rpc', context });
      
      if (!matched) {
        console.warn(`[Network] No route matched for ${req.url}`);
        res.status(404).end();
      }
    });

    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
      console.log(`\n🚀 ExpenseMind AI Server running on http://localhost:${PORT}`);
      console.log(`[System] RPC Endpoints active at http://localhost:${PORT}/rpc\n`);
    });
  } catch (error) {
    console.error('[System] Failed to start server:', error);
    process.exit(1);
  }
};

start();
