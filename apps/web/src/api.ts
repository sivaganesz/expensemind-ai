import { createORPCClient } from '@orpc/client';
import { RPCLink } from '@orpc/client/fetch';
import { createTanstackQueryUtils } from '@orpc/tanstack-query';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000/rpc';

export const orpcClient = createORPCClient<any>(
  new RPCLink({
    url: baseURL,
    headers: () => {
      const token = localStorage.getItem('token');
      return token ? { authorization: `Bearer ${token}` } : {};
    },
  })
);

export const orpc = createTanstackQueryUtils(orpcClient) as any;
